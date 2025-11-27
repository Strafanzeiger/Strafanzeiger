// Screenshot functionality based on Peter Coles - http://mrcoles.com/ - from https://github.com/chemtrails/FullCap

const MAX_PRIMARY_DIMENSION = 15000 * 2
const MAX_SECONDARY_DIMENSION = 4000 * 2
const MAX_AREA = MAX_PRIMARY_DIMENSION * MAX_SECONDARY_DIMENSION
const matches = ["http://*/*", "https://*/*", "ftp://*/*", "file://*/*"]
const noMatches = [/^https?:\/\/chrome.google.com\/.*$/]

let captureQueue = []
let isCapturing = false
let currentPort = null
let currentMessageListener = null
const CAPTURE_DELAY = 1000
let screenshots = []
let loaded = false
let timedOut = false
const timeout = 3000
const noop = function () {}

/**
 * Ensures each capture run starts from a clean state.
 * @returns {Promise<void>} Resolves once state is reset.
 */
export async function cleanupGlobalState() {
  return await new Promise((resolve) => {
    captureQueue = []
    screenshots = []
    isCapturing = false
    loaded = false
    timedOut = false

    if (currentPort) {
      try {
        currentPort.disconnect()
      } catch (error) {
        console.error("Error disconnecting capture port:", error)
      }
      currentPort = null
    }

    if (currentMessageListener) {
      chrome.runtime.onMessage.removeListener(currentMessageListener)
      currentMessageListener = null
    }

    resolve()
  })
}

/**
 * Validates whether a URL is allowed for capture.
 * @param {string} url - Candidate URL.
 * @returns {boolean} True when the URL may be processed.
 */
function isValidUrl(url) {
  if (!url || typeof url !== "string") {
    console.error(`Invalid URL type or empty: ${typeof url}`)
    return false
  }

  for (let i = noMatches.length - 1; i >= 0; i--) {
    if (noMatches[i].test(url)) {
      return false
    }
  }
  for (let i = matches.length - 1; i >= 0; i--) {
    const r = new RegExp("^" + matches[i].replace(/\*/g, ".*") + "$")
    if (r.test(url)) {
      return true
    }
  }

  return false
}

/**
 * Starts the scrolling capture workflow on a tab.
 * @param {chrome.tabs.Tab} tab - Target browser tab.
 * @param {() => void} callback - Runs when scrolling completes.
 */
function initiateCapture(tab, callback) {
  currentPort = chrome.tabs.connect(tab.id)
  currentPort.postMessage({ msg: "scrollPage" })

  currentPort.onMessage.addListener((response) => {
    if (response.msg === "scrollComplete") {
      callback()
      currentPort = null
    }
  })
}

/**
 * Queues a capture request so calls execute sequentially.
 * @param {object} data - Capture metadata emitted from the content script.
 * @param {Array<object>} screenshots - Collection of canvas segments.
 * @param {(response: object) => void} sendResponse - Callback into the runtime.
 * @param {() => void} splitnotifier - Notifies when capture splits into multiple tiles.
 */
function capture(data, screenshots, sendResponse, splitnotifier) {
  captureQueue.push(() =>
    _captureScreenshot(data, screenshots, sendResponse, splitnotifier)
  )
  processQueue()
}

/**
 * Processes the capture queue one task at a time.
 */
function processQueue() {
  if (isCapturing || captureQueue.length === 0) return

  const nextCapture = captureQueue.shift()

  setTimeout(() => {
    nextCapture()
    setTimeout(() => {
      isCapturing = false
      processQueue()
    }, CAPTURE_DELAY)
  }, 100) // Small delay before starting next capture
}

/**
 * Captures a visible section of the page and composites it onto canvases.
 * @param {object} data - Capture metadata from the scroll routine.
 * @param {Array<object>} screenshots - Screenshots produced so far.
 * @param {(payload: object) => void} sendResponse - Response channel back to capture.js.
 * @param {() => void} splitnotifier - Optional notifier when images span multiple canvases.
 */
function _captureScreenshot(data, screenshots, sendResponse, splitnotifier) {
  if (isCapturing) {
    return
  }

  isCapturing = true

  chrome.tabs.captureVisibleTab(null, { format: "png" }, function (dataURI) {
    if (!dataURI) {
      isCapturing = false
      return
    }
    const image = new Image()

    image.onload = function () {
      data.image = { width: image.width, height: image.height }

      if (data.windowWidth !== image.width) {
        const scale = image.width / data.windowWidth
        data.x *= scale
        data.y *= scale
        data.totalWidth *= scale
        data.totalHeight *= scale
      }

      if (!screenshots.length) {
        Array.prototype.push.apply(
          screenshots,
          _initScreenshots(data.totalWidth, data.totalHeight)
        )
        if (screenshots.length > 1 && splitnotifier) {
          splitnotifier()
        }
      }

      _filterScreenshots(
        data.x,
        data.y,
        image.width,
        image.height,
        screenshots
      ).forEach(function (screenshot) {
        screenshot.ctx.drawImage(
          image,
          data.x - screenshot.left,
          data.y - screenshot.top
        )
      })

      // Inform capture.js that this tile has been rendered so it can continue scrolling.
      try {
        sendResponse({
          status: "Captured",
          step: data.step ?? null,
          coords: { x: data.x, y: data.y }
        })
      } catch (error) {
        console.error("Failed to acknowledge captured tile:", error)
      }
      isCapturing = false
    }

    image.onerror = function (error) {
      console.error("Failed to load captured image data:", error)
      try {
        sendResponse({
          status: "Error",
          message: error?.message || "captureVisibleTab image load failed"
        })
      } catch (sendError) {
        console.error("Failed to deliver capture error response:", sendError)
      }
      isCapturing = false
    }

    image.src = dataURI
  })
}

/**
 * Creates canvas tiles sized for the total captured dimensions.
 * @param {number} totalWidth - Expected full capture width.
 * @param {number} totalHeight - Expected full capture height.
 * @returns {Array<object>} Canvas descriptors for each tile.
 */
function _initScreenshots(totalWidth, totalHeight) {
  const badSize =
    totalHeight > MAX_PRIMARY_DIMENSION ||
    totalWidth > MAX_PRIMARY_DIMENSION ||
    totalHeight * totalWidth > MAX_AREA

  const biggerWidth = totalWidth > totalHeight
  const maxWidth = !badSize
    ? totalWidth
    : biggerWidth
      ? MAX_PRIMARY_DIMENSION
      : MAX_SECONDARY_DIMENSION
  const maxHeight = !badSize
    ? totalHeight
    : biggerWidth
      ? MAX_SECONDARY_DIMENSION
      : MAX_PRIMARY_DIMENSION

  const numCols = Math.ceil(totalWidth / maxWidth)
  const numRows = Math.ceil(totalHeight / maxHeight)
  const result = []

  for (let row = 0; row < numRows; row++) {
    for (let col = 0; col < numCols; col++) {
      const canvas = document.createElement("canvas")

      // Mark canvas for cleanup
      canvas.setAttribute("data-screenshot", "true")

      canvas.width =
        col === numCols - 1 ? totalWidth % maxWidth || maxWidth : maxWidth
      canvas.height =
        row === numRows - 1 ? totalHeight % maxHeight || maxHeight : maxHeight

      const left = col * maxWidth
      const top = row * maxHeight

      result.push({
        canvas: canvas,
        ctx: canvas.getContext("2d"),
        index: row * numCols + col,
        left: left,
        right: left + canvas.width,
        top: top,
        bottom: top + canvas.height
      })
    }
  }

  return result
}

/**
 * Filters screenshots that overlap the provided image bounds.
 * @param {number} imgLeft - Image left edge.
 * @param {number} imgTop - Image top edge.
 * @param {number} imgWidth - Image width.
 * @param {number} imgHeight - Image height.
 * @param {Array<object>} screenshots - Available canvas tiles.
 * @returns {Array<object>} Matching screenshots.
 */
function _filterScreenshots(imgLeft, imgTop, imgWidth, imgHeight, screenshots) {
  // Filter down the screenshots to ones that match the location
  // of the given image.
  //
  const imgRight = imgLeft + imgWidth
  const imgBottom = imgTop + imgHeight

  return screenshots.filter(function (screenshot) {
    return (
      imgLeft < screenshot.right &&
      imgRight > screenshot.left &&
      imgTop < screenshot.bottom &&
      imgBottom > screenshot.top
    )
  })
}

/**
 * Turns rendered canvases into Blob objects.
 * @param {Array<object>} screenshots - Canvas tiles containing drawn pixels.
 * @returns {Array<Blob>} PNG blobs.
 */
function getBlobs(screenshots) {
  return screenshots.map(function (screenshot) {
    const dataURI = screenshot.canvas.toDataURL()

    // convert base64 to raw binary data held in a string
    // doesn't handle URLEncoded DataURIs
    const byteString = atob(dataURI.split(",")[1])

    // separate out the mime component
    const mimeString = dataURI.split(",")[0].split(":")[1].split(";")[0]

    // write the bytes of the string to an ArrayBuffer
    const ab = new ArrayBuffer(byteString.length)
    const ia = new Uint8Array(ab)

    for (let i = 0; i < byteString.length; i++) {
      ia[i] = byteString.charCodeAt(i)
    }

    // create a blob for writing to a file
    return new Blob([ab], { type: mimeString })
  })
}

/**
 * Persists a blob in the extension's temporary file system.
 * @param {Blob} blob - Data to save.
 * @param {string} filename - Base filename.
 * @param {number} index - Tile index for suffixing.
 * @param {(path: string) => void} callback - Success handler returning saved path.
 * @param {(error: Error) => void} errback - Error handler.
 */
function saveBlob(blob, filename, index, callback, errback) {
  if (!blob) {
    const errorMsg = `Blob is undefined for filename ${filename} at index ${index}`
    console.error(errorMsg)
    errback(new Error(errorMsg))
    return
  }
  filename = _addFilenameSuffix(filename, index)

  /**
   * Resolves the saved file path once the blob write completes.
   */
  function onwriteend() {
    callback(
      "filesystem:chrome-extension://" +
        chrome.i18n.getMessage("@@extension_id") +
        "/temporary/" +
        filename
    )
  }

  const size = blob.size + 1024 / 2

  const reqFileSystem =
    window.requestFileSystem || window.webkitRequestFileSystem

  reqFileSystem(
    window.TEMPORARY,
    size,
    function (fs) {
      fs.root.getFile(
        filename,
        { create: true },
        function (fileEntry) {
          fileEntry.createWriter(
            function (fileWriter) {
              fileWriter.onwriteend = onwriteend
              fileWriter.write(blob)
            },
            function (error) {
              console.error(`Error creating writer for ${filename}:`, error)
              errback(error)
            }
          )
        },
        function (error) {
          console.error(`Error getting file ${filename}:`, error)
          errback(error)
        }
      )
    },
    function (error) {
      console.error("Error requesting file system:", error)
      errback(error)
    }
  )
}

/**
 * Adds an incrementing suffix to filenames for multi-tile captures.
 * @param {string} filename - Original filename.
 * @param {number} index - Tile index.
 * @returns {string} Suffixed filename.
 */
function _addFilenameSuffix(filename, index) {
  if (!index) return filename
  const sp = filename.split(".")
  const ext = sp.pop()
  return sp.join(".") + "-" + (index + 1) + "." + ext
}

/**
 * Captures an entire page into a set of blobs.
 * @param {chrome.tabs.Tab} tab - Target tab.
 * @param {(blobs: Array<Blob>) => void} callback - Receives blob results.
 * @param {(error: Error|string) => void} errback - Invoked on failure.
 * @param {(progress: number) => void} progress - Reports overall progress [0,1].
 * @param {() => void} splitnotifier - Optional notifier when extra canvases are created.
 */
function captureToBlobs(tab, callback, errback, progress, splitnotifier) {
  // Add a cleanup function to reset global state

  callback = callback || noop
  errback = errback || noop
  progress = progress || noop

  if (!isValidUrl(tab.url)) {
    errback(`invalid url ${tab.url}`) // TODO errors
  }

  currentMessageListener = function (request, sender, sendResponse) {
    if (request.msg === "capture") {
      progress(request.complete)
      capture(request, screenshots, sendResponse, splitnotifier)
      return true
    } else {
      return false
    }
  }

  chrome.runtime.onMessage.addListener(currentMessageListener)

  if (chrome.scripting) {
    chrome.scripting.executeScript(
      { target: { tabId: tab.id }, files: ["utils/capture.js"] },
      function () {
        if (timedOut) {
          console.error(
            "Timed out while waiting for chrome.tabs.executeScript. Consider increasing the timeout."
          )
        } else if (chrome.runtime.lastError) {
          console.error(
            "Failed to inject capture.js:",
            chrome.runtime.lastError
          )
          errback(chrome.runtime.lastError.message)
        } else {
          loaded = true
          progress(0)
          initiateCapture(tab, function () {
            callback(getBlobs(screenshots))
          })
        }
      }
    )
  } else {
    console.error("Scripting API is unavailable in this context.")
    errback("Scripting API unavailable")
  }

  window.setTimeout(function () {
    if (!loaded) {
      timedOut = true
      cleanupGlobalState()
      errback("execute timeout")
    }
  }, timeout)
}

/**
 * Captures an entire page and stores each tile as a file.
 * @param {chrome.tabs.Tab} tab - Target tab.
 * @param {string} filename - Basename used for saved files.
 * @param {(paths: Array<string>) => void} callback - Receives saved paths.
 * @param {(error: Error|string) => void} errback - Invoked on failure.
 * @param {(progress: number) => void} progress - Reports capture progress.
 * @param {() => void} splitnotifier - Optional notifier when extra canvases are created.
 */
export function captureToFiles(
  tab,
  filename,
  callback,
  errback,
  progress,
  splitnotifier
) {
  if (typeof filename !== "string") {
    console.error("Invalid filename:", filename)
    errback(new Error("Invalid filename provided"))
    return
  }

  const call_back = function (blobs) {
    let i = 0
    const filenames = []

    ;(function doNext() {
      saveBlob(
        blobs[i],
        filename,
        i,
        function (savedFilename) {
          filenames.push(savedFilename)
          i++
          if (i >= blobs.length) {
            callback(filenames)
          } else {
            doNext()
          }
        },
        function (error) {
          console.error(`Error saving blob ${i + 1}:`, error)
          errback(error)
        }
      )
    })()
    // captureLocks.delete(tab.id)
    callback(filenames)
  }

  captureToBlobs(
    tab,
    call_back,
    function (error) {
      // captureLocks.delete(tab.id)
      console.error("Error in captureToBlobs:", error)
      errback(error)
    },
    progress,
    splitnotifier
  )
}
