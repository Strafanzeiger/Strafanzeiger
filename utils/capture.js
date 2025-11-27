// Screenshot functionality based on Peter Coles - http://mrcoles.com/ - from https://github.com/chemtrails/FullCap
// This script is dynamically injected for each capture run so it starts with a clean slate.

const CAPTURE_DELAY = 700

/**
 * Handles communication events on the capture port.
 * @param {chrome.runtime.Port} port - Active runtime port used for capture messaging.
 */
function onPortMessage(port) {
  port.onMessage.addListener((data) => {
    if (data.msg === "scrollPage") {
      getPositions(() => {
        port.postMessage({ msg: "scrollComplete" })
      })
    } else if (data.msg === "logMessage") {
      port.postMessage({ msg: "logComplete" })
    } else {
      port.postMessage({ msg: "unknownMessageHandled" })
    }
  })
}

if (!window.hasScreenCapturePage) {
  window.hasScreenCapturePage = true
  chrome.runtime.onConnect.addListener(onPortMessage)
}

/**
 * Returns the maximum number ignoring falsy entries.
 * @param {Array<number>} nums - Source values.
 * @returns {number} Highest numeric value.
 */
function max(nums) {
  return Math.max(...nums.filter(Boolean))
}

/**
 * Scans the page to discover scroll positions and triggers capture callbacks.
 * @param {() => void} callback - Invoked once all slices are captured.
 */
function getPositions(callback) {
  const body = document.body,
    originalBodyOverflowYStyle = body ? body.style.overflowY : "",
    originalX = window.scrollX,
    originalY = window.scrollY,
    originalOverflowStyle = document.documentElement.style.overflow

  if (body) body.style.overflowY = "visible"

  const widths = [
      document.documentElement.clientWidth,
      body ? body.scrollWidth : 0,
      document.documentElement.scrollWidth,
      body ? body.offsetWidth : 0,
      document.documentElement.offsetWidth
    ],
    heights = [
      document.documentElement.clientHeight,
      body ? body.scrollHeight : 0,
      document.documentElement.scrollHeight,
      body ? body.offsetHeight : 0,
      document.documentElement.offsetHeight
    ]

  let fullWidth = max(widths)
  const fullHeight = max(heights)
  const windowWidth = window.innerWidth
  const windowHeight = window.innerHeight
  const arrangements = []
  const scrollPad = 200
  const yDelta = windowHeight - (windowHeight > scrollPad ? scrollPad : 0)
  const xDelta = windowWidth
  let yPos = fullHeight - windowHeight
  let xPos

  if (fullWidth <= xDelta + 1) fullWidth = xDelta

  document.documentElement.style.overflow = "hidden"

  while (yPos > -yDelta) {
    xPos = 0
    while (xPos < fullWidth) {
      arrangements.push([xPos, yPos])
      xPos += xDelta
    }
    yPos -= yDelta
  }

  const numArrangements = arrangements.length

  /**
   * Restores original scroll position and overflow settings.
   */
  function cleanUp() {
    document.documentElement.style.overflow = originalOverflowStyle
    if (body) body.style.overflowY = originalBodyOverflowYStyle
    window.scrollTo(originalX, originalY)
  }

  ;(function processArrangements(step = 0) {
    if (!arrangements.length) {
      cleanUp()
      if (callback) callback()
      return
    }

    const [x, y] = arrangements.shift()
    window.scrollTo(x, y)

    const data = {
      msg: "capture",
      x: window.scrollX,
      y: window.scrollY,
      complete: (numArrangements - arrangements.length) / numArrangements,
      windowWidth,
      totalWidth: fullWidth,
      totalHeight: fullHeight,
      devicePixelRatio: window.devicePixelRatio,
      step,
      remaining: arrangements.length
    }

    setTimeout(() => {
      const cleanUpTimeout = setTimeout(cleanUp, 1250)

      // The background handler acknowledges each tile with { status: "Captured" } once drawn.
      chrome.runtime.sendMessage(data, (captured) => {
        clearTimeout(cleanUpTimeout)
        const acknowledged = captured && captured.status === "Captured"
        if (acknowledged) {
          processArrangements(step + 1)
          return
        }

        if (captured && captured.status === "Error") {
          console.error(
            "Full-page capture error:",
            captured.message || "unknown issue",
            captured
          )
        } else {
          console.error(
            "Full-page capture missing acknowledgement for step",
            step,
            captured
          )
        }
        cleanUp()
      })
    }, CAPTURE_DELAY)
  })()
}
