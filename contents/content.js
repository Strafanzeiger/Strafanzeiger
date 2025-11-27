import { MSG } from "../constants/messages.js"
import { getSecureItem, setSecureItem } from "../utils/secure-storage.js"

export const config = {
  matches: ["https://x.com/*"],
  all_frames: true
}

console.log("Strafanzeiger content script loaded", new Date().toISOString())

let twitterPageReader = null
let initializationAttempts = 0
const MAX_INITIALIZATION_ATTEMPTS = 5

/**
 *
 */
function initializeTwitterPageReader() {
  console.log("Attempting to initialize TwitterPageReader")
  if (typeof window.TwitterPageReader !== "undefined") {
    twitterPageReader = new window.TwitterPageReader()
    console.log("TwitterPageReader initialized successfully")
  } else {
    console.log("TwitterPageReader not available, waiting for it to be ready")
    window.addEventListener(
      "TwitterPageReaderReady",
      () => {
        twitterPageReader = new window.TwitterPageReader()
        console.log(
          "TwitterPageReader initialized after waiting for ready event"
        )
      },
      { once: true }
    )
  }
}

/**
 *
 */
async function ensureTwitterPageReaderInitialized() {
  return await new Promise((resolve, reject) => {
    if (twitterPageReader) {
      resolve(twitterPageReader)
    } else {
      const checkInterval = setInterval(() => {
        if (twitterPageReader) {
          clearInterval(checkInterval)
          resolve(twitterPageReader)
        } else if (initializationAttempts >= MAX_INITIALIZATION_ATTEMPTS) {
          clearInterval(checkInterval)
          reject(
            new Error(
              "Failed to initialize TwitterPageReader after multiple attempts"
            )
          )
        } else {
          console.log("Attempting to initialize TwitterPageReader")
          initializeTwitterPageReader()
          initializationAttempts++
        }
      }, 1000)
    }
  })
}

/**
 *
 */
function isTwitterOrX() {
  return (
    window.location.hostname.includes("twitter.com") ||
    window.location.hostname.includes("x.com")
  )
}

/**
 * Reads posts on the current page, optionally focusing on a single URL.
 * @param {string|null} analysisId - Identifier for the running analysis.
 * @param {string|null} targetUrl - Specific tweet URL to read; null to scan timeline.
 * @param {boolean} isSecondaryParse - Indicates a retry for truncated posts.
 * @returns {Promise<Array<object>>} Collected tweet data.
 */
async function readContent(
  analysisId = null,
  targetUrl = null,
  isSecondaryParse = false
) {
  console.log(
    `Reading content for analysisId: ${analysisId}, targetUrl: ${targetUrl}`
  )
  console.log("isSecondaryParse>>>>", isSecondaryParse)

  if (!isTwitterOrX()) {
    console.log("Non-Twitter page detected")
    return await universalRead()
  }

  console.log("Twitter/X page detected")
  try {
    const pageReader = await ensureTwitterPageReaderInitialized()
    console.log("TwitterPageReader initialized, getting tweets")

    // Function to wait for page load
    const waitForPageLoad = () => {
      return new Promise((resolve) => {
        if (document.readyState === "complete") {
          resolve()
        } else {
          window.addEventListener("load", () => resolve(), { once: true })
        }
      })
    }

    // Function to perform the actual reading
    const performReading = async () => {
      if (targetUrl) {
        // If targetUrl is provided, we're reading a single tweet
        console.log(`Reading single tweet: ${targetUrl}`)
        await new Promise((resolve) => setTimeout(resolve, 2000)) // Wait for dynamic content
        const tweets = await pageReader.parseTweets(
          analysisId,
          targetUrl,
          isSecondaryParse
        )
        console.log("fullPostTweet>>>>>>>>>", tweets)
        return tweets
      } else {
        // Otherwise, read all tweets on the page
        const tweets = await pageReader.getTweets(analysisId)
        return tweets
      }
    }

    // Main execution flow
    await waitForPageLoad()
    const result = await performReading()
    return result
  } catch (error) {
    console.error("Error in TwitterPageReader:", error)
    throw error
  }
}

// Placeholder for universal read function
/**
 * Fallback reader used when the current page is not a supported domain.
 * @returns {Promise<Array<any>>} Placeholder promise until a domain-agnostic reader exists.
 */
async function universalRead() {
  console.log("Universal read not implemented yet")
  return []
}

chrome.runtime.onMessage.addListener(function (request, sender, sendResponse) {
  console.log("Message received in content script:", request)

  // Handle the disableTwitterHeader and enableTwitterHeader actions
  const headerElement = document.querySelector('header[role="banner"]')
  if (!headerElement) {
    console.log("Header element not found")
    sendResponse({ status: "Header element not found" })
    return
  }

  // Safely get the profile element and its child element
  let element = null
  try {
    const profileelem = document.querySelector(
      'div[data-testid="inline_reply_offscreen"]'
    )
    console.log("profilelem>>>>>>>", profileelem)

    // Only try to query the child element if profileelem exists
    if (profileelem) {
      element = profileelem.querySelector(
        'div[data-testid^="UserAvatar-Container-"]'
      )
      console.log("elem>>>>>>>", element)
    } else {
      console.log("Profile element not found in DOM")
    }
  } catch (error) {
    console.log("Error while finding elements:", error)
  }

  if (request.action === "disableTwitterHeader") {
    // Always handle the header element
    headerElement.style.display = "none"
    console.log("Twitter header disabled")
    setSecureItem("disableTwitterHeader", true)

    // Only handle the profile element if it exists
    if (element) {
      element.style.display = "none"
      console.log("Profile element disabled")
    }

    sendResponse({
      status: "Twitter header disabled",
      profileElementFound: Boolean(element)
    })
  } else if (request.action === "enableTwitterHeader") {
    // Always handle the header element
    headerElement.style.display = ""
    console.log("Twitter header enabled")
    setSecureItem("disableTwitterHeader", false)

    // Only handle the profile element if it exists
    if (element) {
      element.style.display = ""
      console.log("Profile element enabled")
    }

    sendResponse({
      status: "Twitter header enabled",
      profileElementFound: Boolean(element)
    })
  }
})

/**
 *
 */
function checkTwitterHeaderVisibility() {
  // Global state für Debouncing und Parallelitäts-Kontrolle
  let observerTimeout = null
  let isSearchingForProfile = false
  const DEBOUNCE_DELAY = 500 // Nach 500ms "Ruhe" auf X.com erst reagieren

  // Function to find profile element with retries
  /**
   * Attempts to locate the inline profile element by polling the DOM.
   * @param {number} [maxAttempts] - Maximum number of polling attempts.
   * @param {number} [intervalMs] - Delay in milliseconds between attempts.
   * @returns {Promise<Element|null>} Located profile element or null.
   */
  async function findProfileElement(maxAttempts = 10, intervalMs = 1000) {
    // Verhindere parallele Suchen
    if (isSearchingForProfile) {
      return null
    }

    isSearchingForProfile = true

    try {
      for (let attempt = 1; attempt <= maxAttempts; attempt++) {
        const profileelem = document.querySelector(
          'div[data-testid="inline_reply_offscreen"]'
        )
        if (profileelem) {
          // Nur beim ersten Erfolg loggen
          if (attempt === 1) {
            console.log(`Profile element found immediately`)
          } else {
            console.log(`Profile element found on attempt ${attempt}`)
          }
          return profileelem
        }

        // Warte nur zwischen Versuchen, nicht beim letzten
        if (attempt < maxAttempts) {
          await new Promise((resolve) => setTimeout(resolve, intervalMs))
        }
      }

      // Nur einmal am Ende warnen, wenn nichts gefunden
      console.log(`Profile element not found after ${maxAttempts} attempts`)
      return null
    } finally {
      isSearchingForProfile = false
    }
  }

  /**
   * Toggles element visibility based on the persisted header preference.
   * @param {Element|null} element - DOM element to show or hide.
   * @param {boolean} shouldHide - Whether the element should be hidden.
   * @returns {void}
   */
  function updateElementVisibility(element, shouldHide) {
    if (element) {
      if (shouldHide) {
        element.style.display = "none"
        // Optional: Remove the element completely
        // element.remove();
      } else {
        element.style.display = ""
      }
    }
  }

  // Create a MutationObserver to watch for DOM changes
  // WICHTIG: X.com lädt dynamisch nach - Observer muss laufen bleiben!
  const observer = new MutationObserver(async () => {
    // Debounce: Warte bis X.com mit Nachladen "fertig" ist
    if (observerTimeout) {
      clearTimeout(observerTimeout)
    }

    observerTimeout = setTimeout(async () => {
      if (!chrome?.runtime?.id) {
        return
      }
      const disableTwitterHeader =
        (await getSecureItem("disableTwitterHeader")) || false
      if (!disableTwitterHeader) return

      const headerElement = document.querySelector('header[role="banner"]')
      const profileelem = await findProfileElement(3, 500) // Reduced retries for observer

      updateElementVisibility(headerElement, disableTwitterHeader)

      if (profileelem) {
        const avatarContainer = profileelem.querySelector(
          'div[data-testid^="UserAvatar-Container-"]'
        )
        updateElementVisibility(avatarContainer, disableTwitterHeader)
      }
    }, DEBOUNCE_DELAY)
  })

  // Start observing the document with the configured parameters
  observer.observe(document.body, {
    childList: true,
    subtree: true,
    attributes: false,
    characterData: false
  })

  // Function to handle header visibility
  /**
   * Applies the stored header preference to the supplied element.
   * @param {Element} headerElement - Header element to toggle.
   * @param {boolean} disableTwitterHeader - Whether the header should be hidden.
   * @returns {void}
   */
  function updateHeaderVisibility(headerElement, disableTwitterHeader) {
    if (disableTwitterHeader) {
      headerElement.style.display = "none"
      console.log("Twitter header is hidden (based on chrome.storage)")
    } else {
      headerElement.style.display = ""
      console.log("Twitter header is visible (based on chrome.storage)")
    }
  }

  // Function to recursively wait for the header element to load
  /**
   * Waits for the header element and re-applies user preferences.
   * @returns {Promise<void>}
   */
  async function waitForHeader() {
    const headerElement = document.querySelector('header[role="banner"]')

    if (headerElement) {
      if (!chrome?.runtime?.id) {
        return
      }
      const disableTwitterHeader =
        (await getSecureItem("disableTwitterHeader")) || false
      console.log("Inside the header visibility function")

      // Try to find the profile element with retries
      const profileelem = await findProfileElement()

      // Handle the case where only header exists (no profile element)
      if (!profileelem) {
        console.log("Profile element not found - page only contains header")
        updateHeaderVisibility(headerElement, disableTwitterHeader)
        return
      }

      // If profile element exists, try to find the avatar container
      const element = profileelem.querySelector(
        'div[data-testid^="UserAvatar-Container-"]'
      )

      if (!element) {
        console.log("UserAvatar container not found - updating header only")
        updateHeaderVisibility(headerElement, disableTwitterHeader)
        return
      }

      console.log("disableTwitterHeader:", disableTwitterHeader)
      console.log("headerElement and profile element found:", headerElement)

      // Update both header and profile element visibility
      if (disableTwitterHeader) {
        headerElement.style.display = "none"
        element.style.display = "none"
        console.log("Twitter header and profile element are hidden")
      } else {
        headerElement.style.display = ""
        element.style.display = ""
        console.log("Twitter header and profile element are visible")
      }
    } else {
      // If headerElement is not found, wait a little and try again
      console.log("Waiting for headerElement to be available...")
      setTimeout(waitForHeader, 100) // Check every 100 milliseconds
    }
  }

  // Run the wait function on page load or reload
  waitForHeader()
}

// Use addEventListener instead of direct assignment for better practice
window.addEventListener("load", () => checkTwitterHeaderVisibility())

chrome.runtime.onConnect.addListener(function (port) {
  if (port.name === "readingChannel") {
    console.log("Connection established in content script:", port)

    port.onMessage.addListener(async function (request) {
      console.log("Message received in content script:", request)

      if (request.action === MSG.READ_CONTENT) {
        console.log(
          `Reading content with analysisId: ${request.analysisId}, targetUrl: ${request.tabUrl}`
        )

        try {
          const content = await readContent(
            request.analysisId,
            request.tabUrl ?? null,
            request.isSecondaryParse ?? false
          )
          console.log(`Content extracted: ${content}`)

          // Send the response back to the background script
          port.postMessage({ status: "Content extracted", content: content })
        } catch (error) {
          console.error(`Error reading content: ${error.message}`)
          port.postMessage({ status: "Error", message: error.message })
        }
      }
    })

    // Clean up the connection if needed
    port.onDisconnect.addListener(() => {
      console.log("Port disconnected in content script")
    })
  } else if (port.name === MSG.READ_CONTENT) {
    console.log("Connection established in content script:", port)

    port.onMessage.addListener(async function (request) {
      console.log("Message received in content script:", request)

      if (request.action === MSG.READ_CONTENT) {
        console.log(
          `Reading content with analysisId: ${request.analysisId}, targetUrl: ${request.tabUrl}`
        )
        console.log("isSecondaryParse>>>>", request.isSecondaryParse)
        try {
          const content = await readContent(
            request.analysisId,
            request.targetUrl,
            request.isSecondaryParse
          )
          console.log(`Content extracted of truncated tweets: ${content}`)

          // Send the response back to the background script
          port.postMessage({ status: "Content extracted", content: content })
        } catch (error) {
          console.error(`Error reading content: ${error.message}`)
          port.postMessage({ status: "Error", message: error.message })
        }
      }
    })

    // Clean up the connection if needed
    port.onDisconnect.addListener(() => {
      console.log("Port disconnected in content script")
    })
  }
})

// Initialize TwitterPageReader when the content script loads
initializeTwitterPageReader()
