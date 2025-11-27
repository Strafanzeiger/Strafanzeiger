import { MSG } from "./constants/messages.js"
import { profileRead } from "./contents/profile-reader.js"
import {
  evaluatorSystemPrompt,
  generatePerplexityPrompt
} from "./prompts/prompts.js"
import jsonSchema from "./prompts/response.schema.json"
import { getSecureItem, setSecureItem } from "./utils/secure-storage.js"
import {
  callPerplexity,
  createFinalReport,
  downloadpostreport,
  downloadprofilereport,
  downloadZip,
  fetchEvaluation,
  generateUserInfoContent,
  getHandleFromProfileUrl,
  isPerplexityEnabled,
  parseTwitterProfileFromText
} from "./utils/utility.js"

// ## Global variables
let currentAnalysisId = null
const activeAnalyses = new Map()

// Wait durations stay centralized to highlight intentional pauses.
const WAIT_MS = {
  afterNavigationBuffer: 5000,
  beforeProfileRead: 3000
}

// ## UID generation and management
/**
 * Creates a UUID v4 string for correlating analysis runs.
 * @returns {string} UUID token used to track an analysis run.
 */
function generateUniqueId() {
  return crypto.randomUUID()
}

/**
 * Records a new analysis lifecycle so later steps can update status/logs.
 * @returns {string} UUID of the newly tracked analysis
 */
function startNewAnalysis() {
  const newUID = generateUniqueId()
  currentAnalysisId = newUID
  activeAnalyses.set(newUID, { status: "started", timestamp: Date.now() })
  return newUID
}

/**
 * Returns the current analysis identifier, bootstrapping a new run if needed.
 * @returns {string} Active analysis identifier.
 */
function getActiveAnalysisId() {
  if (!currentAnalysisId) {
    return startNewAnalysis()
  }
  return currentAnalysisId
}

/**
 * Persists the latest status for an analysis so UI updates stay in sync.
 * @param {string} uid - Analysis identifier.
 * @param {string} status - Lifecycle status to store.
 */
function updateAnalysisStatus(uid, status) {
  if (activeAnalyses.has(uid)) {
    console.log(`Updating analysis ${uid} to status: ${status}`)
    activeAnalyses.get(uid).status = status
  } else {
    console.warn(`Attempted to update status for unknown analysis ID: ${uid}`)
  }
}

/**
 * Resolves with the active tab id in the current window.
 * @returns {Promise<number|undefined>} Tab id if available.
 */
async function getCurrentTabId() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
  return tabs[0]?.id
}

/**
 * Resolves with the active tab URL in the current window.
 * @returns {Promise<string|undefined>} Tab URL if available.
 */
async function getCurrentTabUrl() {
  const tabs = await chrome.tabs.query({ active: true, currentWindow: true })
  return tabs[0]?.url
}

// ## Utility functions
/**
 * Lightweight sleep helper used to throttle scrolling/loading phases.
 * @param {number} ms - Delay duration in milliseconds.
 * @returns {Promise<void>} Resolves after the specified delay.
 */
function delay(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms))
}

/**
 * Races a promise against a timeout to prevent indefinite waits.
 * Currently unused but available for future async helpers.
 * @template T
 * @param {Promise<T>} promise - Promise to be guarded by a timeout.
 * @param {number} [ms] - Timeout duration in milliseconds.
 * @returns {Promise<T>} Resolved promise or timeout rejection.
 */
// eslint-disable-next-line no-unused-vars
function withTimeout(promise, ms = 30000) {
  let timeoutId
  const timeoutPromise = new Promise((_resolve, reject) => {
    timeoutId = setTimeout(
      () => reject(new Error(`Operation timed out after ${ms}ms`)),
      ms
    )
  })

  return Promise.race([
    Promise.resolve(promise).finally(() => clearTimeout(timeoutId)),
    timeoutPromise
  ])
}

// The listener waits until Chrome reports the tab load as complete.
/**
 * Waits until Chrome reports the given tab as fully loaded.
 * @param {number} tabId - Target tab identifier.
 * @returns {Promise<void>} Resolves when load status is complete.
 */
function waitForTabToLoad(tabId) {
  return new Promise((resolve) => {
    /**
     * @param {number} updatedTabId - Tab id reported by Chrome.
     * @param {chrome.tabs.TabChangeInfo} info - Tab change details.
     * @returns {void}
     */
    function listener(updatedTabId, info) {
      if (updatedTabId === tabId && info.status === "complete") {
        chrome.tabs.onUpdated.removeListener(listener)
        resolve()
      }
    }
    chrome.tabs.onUpdated.addListener(listener)
  })
}

/**
 * Fetches the current Berlin time with a local fallback when the API fails.
 * @returns {Promise<string>} ISO timestamp string for the current time.
 */
async function getCurrentTime() {
  const url =
    "https://www.timeapi.io/api/time/current/zone?timezone=Europe/Berlin"
  try {
    const response = await fetch(url)
    if (!response.ok) {
      throw new Error(`HTTP error! status: ${response.status}`)
    }
    const data = await response.json()
    return data.dateTime
  } catch (error) {
    console.error("Error fetching time:", error)
    return new Date().toISOString() // Fallback to local system time
  }
}

/**
 * Extracts the X/Twitter username from a profile URL.
 * @param {string} profileUrl - Full profile URL.
 * @returns {string|null} Username (without @) when available.
 */
function getUsername(profileUrl) {
  const handle = getHandleFromProfileUrl(profileUrl)
  if (!handle) {
    console.log("Profile URL does not match the expected format.")
    return null
  }
  const username = handle.slice(1)
  console.log("Extracted Username:", username)
  return username
}

// function generateScreenshotFilename(analysisId, index, total) {
//   return `screenshot_${analysisId}_${index + 1}_of_${total}.png`
// }

/**
 * Filters the read tweets for the victim’s posts and concatenates their data.
 * @param {string} victimUsername - The victim's username (extracted from the profile URL).
 * @param {Array} hasReadContent - The array of read tweet objects.
 * @returns {string} A concatenated string of all matching tweet details.
 */
function filterVictimPosts(victimUsername, hasReadContent) {
  if (!victimUsername || !Array.isArray(hasReadContent)) return ""

  // Ensure victimUsername has an "@" prefix.
  if (victimUsername.charAt(0) !== "@") {
    victimUsername = "@" + victimUsername
  }

  // Filter tweets where the Username matches exactly.
  const victimTweets = hasReadContent.filter(
    (tweet) => tweet.Username === victimUsername
  )

  // Return a concatenated string with each tweet's details.
  return victimTweets
    .map((tweet) => {
      return `Screenname: ${tweet.Screenname}\nUsername: ${tweet.Username}\nTime: ${tweet.time}\nText: ${tweet.text}\n`
    })
    .join("\n\n")
}

/**
 * Requests timeline content via the content script.
 * @param {string} analysisId - Identifier for the current analysis.
 * @param {number} tabId - Tab that hosts the content script.
 * @returns {Promise<any>} Resolves with the collected content payload.
 */
async function readContent(analysisId, tabId) {
  return new Promise((resolve, reject) => {
    const port = chrome.tabs.connect(tabId, { name: "readingChannel" })

    // Send the read request via the persistent connection
    port.postMessage({
      action: MSG.READ_CONTENT,
      analysisId: analysisId
    })

    // Listen for messages from the content script
    port.onMessage.addListener((response) => {
      if (response.status === "Content extracted") {
        console.log(
          "Content extracted successfully in background:",
          response.content
        )
        resolve(response.content)
        port.disconnect() // Close the port after receiving the response
      } else if (response.status === "Error") {
        console.error("Error in content script:", response.message)
        reject(new Error(response.message))
        port.disconnect() // Close the port on error
      }
    })

    // Handle errors if the connection fails
    port.onDisconnect.addListener(() => {
      if (chrome.runtime.lastError) {
        reject(new Error(chrome.runtime.lastError.message))
      }
    })
  })
}

/**
 * Handles asynchronous read requests arriving via message passing.
 * @param {object} request - Request payload from the content script.
 * @param {function(any):void} sendResponse - Chrome message responder.
 * @returns {Promise<void>} Resolves after response is sent.
 */
async function handleAsyncRead(request, sendResponse) {
  try {
    const analysisId = getActiveAnalysisId()
    const readPost = await handlePostURLRead(
      analysisId,
      request.url,
      request.isSecondaryParse
    )
    console.log("readPost>>>>>>>", readPost)
    sendResponse(readPost)
  } catch (error) {
    console.error("Error in handleAsyncRead:", error)
    sendResponse(null)
  }
}

/**
 * Opens a background tab to read a tweet and forwards the enriched content.
 * @param {string} analysisId - Identifier used to track the analysis.
 * @param {string} url - Tweet URL to read.
 * @param {boolean} isSecondaryParse - Flag indicating retry mode for truncated posts.
 * @returns {Promise<any>} Resolves with read content or null on failure.
 */
async function handlePostURLRead(analysisId, url, isSecondaryParse) {
  console.log(`Handling post URL read for: ${url}`)
  console.log("isSecondaryParse>>>>", isSecondaryParse)
  let tab
  try {
    tab = await chrome.tabs.create({ url: url, active: false })
    console.log(
      `Created new tab with ID: ${tab.id} and analysisId: ${analysisId}`
    )

    // Wait for the page to load
    await new Promise((resolve) => {
      chrome.tabs.onUpdated.addListener(function listener(tabId, info) {
        if (tabId === tab.id && info.status === "complete") {
          chrome.tabs.onUpdated.removeListener(listener)
          console.log(`Tab ${tabId} finished loading`)
          resolve()
        }
      })
    })

    // First attempt
    console.log("Waiting for 5 seconds to ensure content is fully loaded...")
    await delay(WAIT_MS.afterNavigationBuffer)

    console.log(`Sending readContent message to tab ${tab.id}`)

    const result = await new Promise((resolve, reject) => {
      const port = chrome.tabs.connect(tab.id, {
        name: MSG.READ_CONTENT
      })

      // Send the read request via the persistent connection
      port.postMessage({
        action: MSG.READ_CONTENT,
        targetUrl: url,
        analysisId: analysisId,
        isSecondaryParse: isSecondaryParse
      })

      // Listen for messages from the content script
      port.onMessage.addListener((response) => {
        if (response.status === "Content extracted") {
          console.log(
            "Content extracted successfully in background:",
            response.content
          )
          resolve(response.content)
          port.disconnect() // Close the port after receiving the response
        } else if (response.status === "Error") {
          console.error("Error in content script:", response.message)
          reject(new Error(response.message))
          port.disconnect() // Close the port on error
        }
      })

      // Handle errors if the connection fails
      port.onDisconnect.addListener(() => {
        if (chrome.runtime.lastError) {
          reject(new Error(chrome.runtime.lastError.message))
        }
      })
    })
    console.log(`Received read result: ${JSON.stringify(result)}`)

    // Check if result is empty and retry if necessary
    if (!result) {
      console.log(
        "First read attempt returned empty result. Waiting additional 3 seconds and retrying..."
      )
      //try again to sendmessage to read full post
    }

    if (result && Array.isArray(result)) {
      return result
    } else {
      console.error("Invalid read result format or reading failed after retry")
      return null
    }
  } catch (error) {
    console.error(`Error in handlePostURLRead: ${error.message}`)
    return null
  } finally {
    if (tab) {
      try {
        await chrome.tabs.remove(tab.id)
        console.log(`Removed tab ${tab.id}`)
      } catch (error) {
        console.error(`Error removing tab ${tab.id}: ${error.message}`)
      }
    }
  }
}

/**
 *
 */
async function initiateDownload() {
  try {
    const zipBlob = await downloadZip()

    // Convert the Blob to a base64 string to send to the content script or popup
    const reader = new FileReader()
    reader.onloadend = async () => {
      const base64data = reader.result.split(",")[1] // Extract base64 part
      console.log("base64data generated, size:", base64data.length, "bytes")
      await saveData(base64data)
    }
    reader.readAsDataURL(zipBlob)
  } catch (error) {
    console.error("Error during download:", error)
  }
}

const saveData = async (base64data) => {
  await setSecureItem("downloadData", base64data)
  chrome.runtime.sendMessage({ action: "downloadZip" })
}

// Function to send messages to the popup
/**
 * Sends progress updates to the sidepanel UI.
 * @param {string} message - Human-readable status update.
 * @param {?number} progress - Optional numeric progress indicator.
 * @returns {void}
 */
export function sendMessageToPopup(message, progress = null) {
  chrome.runtime.sendMessage({
    action: "processUpdate",
    data: message,
    currentloaderprogress: progress
  })
}

// ## Main function to start the full analysis
/**
 *
 */
async function startAutoFullAnalysis() {
  try {
    const uid = getActiveAnalysisId()
    console.log(`Starting full analysis with ID: ${uid}`)

    const tabId = await getCurrentTabId()
    const url = await getCurrentTabUrl()
    console.log("url>>>>>>>>>>>>>>", url, "tabid>>>>>>>>>>>>>", tabId)

    // Proceed with reading and processing
    updateAnalysisStatus(uid, "reading")
    console.log("Reading content for URL:", url)
    sendMessageToPopup("Ich lese die Posts....", 10)
    const hasReadContent = await readContent(uid, tabId)
    console.log("Has read content:", hasReadContent)

    updateAnalysisStatus(uid, "processing")
    //change the lang to german
    sendMessageToPopup("Ich beginne mit der Verarbeitung der Posts...", 20)
    const results = await processContent(hasReadContent, uid)
    console.log("Processed results:", results)
    console.log("finalreport>>>>>>", results.Report)
    if (!results.Report) {
      sendMessageToPopup("Ich habe keine anzeigbaren Posts identifiziert.", 100)
      return
    }
    // After processing, add analysis results to the ZIP Folder
    sendMessageToPopup(
      "Ich erstelle die Strafanzeigenentwürfe und Dokumente...",
      80
    )
    await createFinalReport(results.Report.reportablePostsArray)

    sendMessageToPopup("Dokumente werden heruntergeladen...", 95)
    await initiateDownload()
    sendMessageToPopup("Dokumente erfolgreich heruntergeladen.", 100)
    // Signal completion to trigger ZIP download
    // chrome.runtime.sendMessage({ action: "analysisComplete", analysisId: uid })

    // updateAnalysisStatus(uid, "completed")
  } catch (error) {
    console.error("Error during full analysis:", error)
    chrome.runtime.sendMessage({
      action: "analysisError",
      error: error.message,
      analysisId: getActiveAnalysisId()
    })
    updateAnalysisStatus(getActiveAnalysisId(), "error")
  }
}

// # Assistent functionality
// Function to load API key storage
/**
 *
 */
async function getAPIKey() {
  const apiKey = await getSecureItem("openaiApiKey")
  if (apiKey) {
    console.log("API key found in storage")
    return apiKey
  }

  console.log("API key not found in storage or config")
  chrome.runtime.sendMessage({ action: "requestAPIKey" })
  return null
}

const replaceTextBlocks = (systemPrompt, contextBlock, victimPost) => {
  try {
    // First replace the context_block
    let updatedPrompt = systemPrompt.replace(
      /\{\{context_block\}\}\n*/g,
      contextBlock || ""
    )

    // Then replace the victim_post_block
    updatedPrompt = updatedPrompt.replace(
      /\{\{victim_post_block\}\}\n*/g,
      victimPost || ""
    )

    return updatedPrompt
  } catch (error) {
    console.error("Error replacing text blocks:", error)
    return systemPrompt // Return original if something goes wrong
  }
}

const getvictimname = (profileUrl) => {
  try {
    // Check if the URL is valid
    if (!profileUrl || typeof profileUrl !== "string") {
      return null
    }

    // Create URL object to validate URL format
    const url = new URL(profileUrl)

    // Check if it's an X/Twitter domain
    if (!["x.com", "twitter.com"].includes(url.hostname)) {
      return null
    }

    // Split path and remove empty strings
    const pathParts = url.pathname.split("/").filter(Boolean)

    // If no path parts or first part is not a username
    if (!pathParts.length) {
      return null
    }

    // Get the username (first part of path)
    const username = pathParts[0]

    // Check for reserved paths and username length
    const reservedPaths = ["home", "explore", "notifications", "status"]
    if (
      reservedPaths.includes(username.toLowerCase()) ||
      username.length > 15
    ) {
      return null
    }

    return username
  } catch (error) {
    return null
  }
}

// Function to process content with batching and error handling
/**
 * Processes captured messages by anonymising, evaluating, and restoring data.
 * @param {Array<object>} messages - Tweets/messages collected from the page.
 * @param {string} uid - Active analysis identifier for logging.
 * @returns {Promise<void>}
 */
async function processContent(messages, uid) {
  try {
    console.log(`Processing content for analysis ID: ${uid}`)
    updateAnalysisStatus(uid, "processing")
    const API_KEY = await getAPIKey()
    if (!API_KEY) {
      throw new Error(
        "API Key not set. Please set your API key in the extension options."
      )
    }

    sendMessageToPopup("Ich bewerte die Posts mit Hilfe von OpenAI...", 40)

    const backgroundInfo = (await getSecureItem("backgroundInfo")) || ""

    let systemPromptWithContext = evaluatorSystemPrompt
    if (backgroundInfo.profileUrl || backgroundInfo.Info) {
      const contextBlock = `
      ${backgroundInfo.Info}
      `

      // First extract the victim’s username...
      const victimUsername = getvictimname(backgroundInfo.profileUrl)
      // ... then filter the read content (which is passed as 'messages') for the victim's posts.
      const victimPost = filterVictimPosts(victimUsername, messages)

      systemPromptWithContext = replaceTextBlocks(
        evaluatorSystemPrompt,
        contextBlock,
        victimPost
      )
    }

    console.log("systemprompts", systemPromptWithContext)
    const results = []
    console.log("messages>>>>>>>", messages)

    // Map to store original user information
    const userInfoMap = new Map()
    let userCounter = 1

    const generateUniqueKey = () =>
      `message_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`

    const generatePaddedCounter = (counter) => {
      // using antic as padding should help LLMs to better handle the different names since the individual words created in reducing antic will likely map into different tokens.
      const num = parseInt(counter)
      if (num < 10) return `antic${num}` // antic1-antic9
      if (num < 100) return `anti${num}` // anti10-anti99
      if (num < 1000) return `ant${num}` // ant100-ant999
      if (num < 10000) return `an${num}` // an1000-an9999
      return `a${num}` // a10000+
    }

    const anonymizeMessages = (messages) => {
      const anonymizedMessages = messages.map((message) => {
        const uniqueKey = generateUniqueKey()
        const paddedCounter = generatePaddedCounter(userCounter)

        userInfoMap.set(uniqueKey, {
          originalScreenname: message.screenname || message.Screenname,
          originalUsername: message.handle || message.Username,
          originalpostUrl: message.postUrl,
          originalProfileUrl: message.userProfileUrl
        })

        userCounter++

        return {
          ...message,
          Screenname: `SCREEN_${paddedCounter}_NAME`, // e.g. SCREEN_antic1_NAME
          Username: `USER_${paddedCounter}_HANDLE`, // e.g. USER_antic1_HANDLE
          postUrl: `https://anonymous.post/POST_${paddedCounter}_URL`,
          userProfileUrl: `https://anonymous.profileurl/PROFILE_${paddedCounter}_URL`,
          _messageKey: uniqueKey
        }
      })

      return anonymizedMessages
    }

    const restoreOriginalInfo = (reportablePosts) => {
      // 1) First do the global string replacement for any mentions in text fields
      let bigJsonString = JSON.stringify(reportablePosts)

      // 2) For each post, do global replacements
      for (const post of reportablePosts) {
        const originalInfo = userInfoMap.get(post._messageKey)
        if (!originalInfo) {
          console.log("No original info found for post - debug info:", {
            messageKey: post._messageKey,
            postContent: post,
            availableKeys: Array.from(userInfoMap.keys()),
            userInfoMapContent: Array.from(userInfoMap.entries())
          })
          continue
        }

        // Global replacements to catch any mentions in text fields
        const replacements = [
          {
            searchValue: post.Screenname,
            replaceValue: originalInfo.originalScreenname
          },
          {
            searchValue: post.Username,
            replaceValue: originalInfo.originalUsername
          },
          {
            searchValue: post.postUrl,
            replaceValue: originalInfo.originalpostUrl
          },
          {
            searchValue: post.userProfileUrl,
            replaceValue: originalInfo.originalProfileUrl
          }
        ]

        // Go through each replacement
        for (const { searchValue, replaceValue } of replacements) {
          if (searchValue && replaceValue) {
            const escapedSearch = searchValue.replace(
              /[.*+?^${}()|[\]\\]/g,
              "\\$&"
            )
            bigJsonString = bigJsonString.replace(
              new RegExp(escapedSearch, "g"),
              replaceValue
            )
          }
        }
      }

      // 3) Parse back into objects
      const updatedPosts = JSON.parse(bigJsonString)

      // 4) Now explicitly set the critical fields using original values and filter out posts without matches
      const validPosts = updatedPosts.filter((post) => {
        const originalInfo = userInfoMap.get(post._messageKey)
        if (!originalInfo) {
          console.log("Dropping post due to missing original info:", {
            post: post,
            messageKey: post._messageKey,
            availableMapContent: Array.from(userInfoMap.entries())
          })
          return false
        }

        // Directly set URLs and names to ensure they're correct
        post.postUrl = originalInfo.originalpostUrl
        post.userProfileUrl = originalInfo.originalProfileUrl
        post.Username = originalInfo.originalUsername
        post.Screenname = originalInfo.originalScreenname
        return true
      })

      // 5) Remove the _messageKey
      validPosts.forEach((p) => {
        delete p._messageKey
      })

      // Log summary of dropped posts if any were dropped
      if (validPosts.length < updatedPosts.length) {
        console.log(
          `Dropped ${updatedPosts.length - validPosts.length} posts due to missing original info. ${validPosts.length} valid posts remaining.`
        )
      }

      return validPosts
    }

    try {
      const anonymizedMessages = anonymizeMessages(messages)
      console.log("anonymizedMessages>>>", anonymizedMessages)
      const postresults = await fetchEvaluation(
        API_KEY,
        systemPromptWithContext,
        jsonSchema,
        anonymizedMessages
      )

      // Parse and use the structured output as needed
      console.log("Structured Response:", postresults)
      postresults.map((post) => {
        const posts = JSON.parse(post.choices[0].message?.content)
        results.push(...(posts?.Posts || []))
      })

      console.log("results>>>>>>>>>>>>>>", results)
    } catch (error) {
      console.error("Error fetching evaluation:", error)
    }

    const reportablePosts = results.filter(
      (post) => post.Post_selbst_ist_anzeigbar_flag === true
    )

    console.log("Reportable posts:", reportablePosts)

    // Restore original information only for reportable posts
    const reportablePostsWithOriginalInfo = restoreOriginalInfo(reportablePosts)

    console.log(
      "Reportable posts with original info:",
      reportablePostsWithOriginalInfo
    )

    let finalreports
    // Capture screenshots for reportable posts and user profiles
    if (reportablePostsWithOriginalInfo.length > 0) {
      sendMessageToPopup(
        `Ich habe ${reportablePostsWithOriginalInfo.length} Posts identifiziert die vermutlich anzeigbar sind.`,
        60
      )
      await calculate_estimated_time_in_reportDownloading(
        reportablePostsWithOriginalInfo.length
      )
      finalreports = await captureReportablePostScreenshots(
        reportablePostsWithOriginalInfo
      )
    }

    updateAnalysisStatus(uid, "completed")
    return { Posts: results, analysisId: uid, Report: finalreports }
  } catch (error) {
    console.error("Error in content analysis:", error)
    chrome.runtime.sendMessage({
      action: "analysisError",
      error: error.message,
      analysisId: getActiveAnalysisId()
    })
    updateAnalysisStatus(getActiveAnalysisId(), "error")
    throw error
  }
}

/**
 * Estimates and communicates the remaining time to generate reports.
 * @param {number} reportablePostslength - Count of posts requiring downloads.
 * @returns {Promise<void>}
 */
async function calculate_estimated_time_in_reportDownloading(
  reportablePostslength
) {
  // Berechnung der benötigten Zeit pro Post (0.5 min oder 1 min)
  let timeForOnePost = 0.7
  const usePerplexity = await isPerplexityEnabled()
  if (usePerplexity) {
    timeForOnePost = 1
  }

  // Gesamtdauer in Minuten (kann Bruchteile enthalten)
  const totalTime = reportablePostslength * timeForOnePost
  // Aufrunden auf volle Minuten
  const roundedMinutes = Math.ceil(totalTime)

  // Aktuelle Zeit holen
  const now = new Date()
  // Endzeitpunkt berechnen: aktuelle Zeit + roundedMinutes
  const expectedTime = new Date(now.getTime() + roundedMinutes * 60000)

  // Formatierung in HH:MM (24-Stunden-Format)
  const hours = expectedTime.getHours().toString().padStart(2, "0")
  const minutes = expectedTime.getMinutes().toString().padStart(2, "0")
  const timeString = `${hours}:${minutes}`

  // Sende den erwarteten Endzeitpunkt an die Side Panel
  chrome.runtime.sendMessage({ action: "updateTime", time: timeString })
}

// Neue Funktion zur Verarbeitung erfasster Screenshots
/**
 * Captures screenshots and supporting data for each reportable post.
 * @param {Array<object>} reportablePosts - Posts flagged as potentially criminal.
 * @returns {Promise<Array<object>>} Aggregated report metadata.
 */
async function captureReportablePostScreenshots(reportablePosts) {
  // const capturedProfiles = new Set()
  let originalTab
  let originalUrl

  try {
    // Get the current active tab and its URL
    let attempts = 0
    const maxRetries = 5
    const delaytime = 1000 // 1 second

    let tabs
    while (attempts < maxRetries) {
      tabs = await chrome.tabs.query({ active: true, currentWindow: true })
      if (tabs && tabs.length > 0) {
        console.log("tabs>>>>>>>>>>>>>>", tabs)
        originalTab = tabs[0]
        console.log("originalTab>>>>", originalTab)
        // Continue with further code here, such as accessing `originalTab.url`
        break
      }

      attempts++
      console.warn(`Attempt ${attempts} failed. Retrying in ${delaytime}ms...`)
      await new Promise((resolve) => setTimeout(resolve, delaytime))
    }

    if (!tabs || tabs.length === 0) {
      console.error("No active tab found after multiple retries.")
      throw new Error("No active tab found")
    }

    console.log("tabs>>>>>>>>>>>>>>", tabs)
    originalTab = tabs[0]
    console.log("originalTab>>>>", originalTab)
    originalUrl = originalTab.url
    const reportablePostsArray = [] // Array to store all posts with screenshots
    const capturedProfiles = new Map() // Map to store profile screenshots for each user by their profile URL
    const capturedProfilesdata = new Map()
    for (const post of reportablePosts) {
      //screenshoting the all reportable posts
      //ss of the tweets + ss of their profile (exception:- if same people having multiple tweets only one )
      // reading the profile info section
      console.log("eachreportablepost>>>>>>>>>>", post)
      try {
        // Navigate to post URL if necessary
        await chrome.tabs.update(originalTab.id, { url: post.postUrl })
        await waitForTabToLoad(originalTab.id)

        // Capture post screenshot
        //should be taken once the dom and assets fully loaded

        await new Promise((resolve) => setTimeout(resolve, 10000))
        console.log("going to take screenshort of fullpage")
        sendMessageToPopup(
          "Ich mache Screenshots der Posts zur Beweissicherung..",
          65
        )
        const reportablepostscreenshots = await requestinitialScreenshotCapture(
          post.postUrl,
          `post_${post.ID}.png`,
          `${post.Username}/Post_${post.ID}`
        )

        console.log(
          "reportablescreenshots>>>>>>>>>>>",
          reportablepostscreenshots
        )

        // Optional delay

        // Initialize profileScreenshot as null for each post
        let profileScreenshot = null
        let readProfileData = null
        let readData = null
        // Capture user profile screenshot if not already done
        if (!capturedProfiles.has(post.userProfileUrl)) {
          if (originalTab.url !== post.userProfileUrl) {
            await chrome.tabs.update(originalTab.id, {
              url: post.userProfileUrl
            })
            await waitForTabToLoad(originalTab.id)
          }
          sendMessageToPopup("Ich lese die Benutzerprofilinformationen..")
          await delay(WAIT_MS.beforeProfileRead)
          readProfileData = await new Promise((resolve, reject) => {
            chrome.scripting.executeScript(
              {
                target: { tabId: originalTab.id },
                world: "MAIN", // Access the window object directly
                func: profileRead
              },
              (results) => {
                if (chrome.runtime.lastError) {
                  console.error(
                    "Script injection failed:",
                    chrome.runtime.lastError
                  )
                  reject(chrome.runtime.lastError)
                } else if (results && results[0]?.result !== undefined) {
                  console.log("Background script got callback after injection")
                  resolve(results[0].result) // Access the returned data here
                } else {
                  console.error("No data returned from content script.")
                  resolve(null)
                }
              }
            )
          })

          console.log("readprofileData", readProfileData)
          readData = { ...readProfileData, "User-Name": post.Screenname }
          await new Promise((resolve) => setTimeout(resolve, 3000))
          sendMessageToPopup(
            "Ich mache Screenshots der Profile zur Beweissicherung..."
          )
          profileScreenshot = await requestScreenshotCapture(
            post.userProfileUrl,
            `profile_${post.Username}.png`,
            `${post.Username}`
          )

          console.log("profilescreenshot>>>>>>>>>>>", profileScreenshot)

          //read the profile of each user

          // Store the profile screenshot in the map for reuse
          capturedProfiles.set(post.userProfileUrl, profileScreenshot)
          capturedProfilesdata.set(post.userProfileUrl, readData)
        } else {
          // Reuse the existing profile screenshot if already captured
          profileScreenshot = capturedProfiles.get(post.userProfileUrl)
          readData = capturedProfilesdata.get(post.userProfileUrl)
        }

        // let postReport = null
        sendMessageToPopup(
          "Suche Informationen zum User mit Hilfe von Perplexity..."
        )
        const perplexityQuery = generatePerplexityPrompt(
          post.Username,
          readData
        )

        // console.log("perplexityQuery>>>>>>>>>", perplexityQuery)
        const perplexityresponse = await callPerplexity(perplexityQuery)
        console.log("perplexityresponse", perplexityresponse)

        let postReport = null
        let response = null
        let known_info = null
        let online_praesenz = null
        let weitere_informationen_zur_person = null

        if (perplexityresponse) {
          try {
            // First try the clean JSON way
            const jsonStart = perplexityresponse.indexOf("{")
            const jsonEnd = perplexityresponse.lastIndexOf("}") + 1

            if (jsonStart !== -1 && jsonEnd !== -1) {
              const jsonStr = perplexityresponse.substring(jsonStart, jsonEnd)
              try {
                response = JSON.parse(jsonStr)
                if (response.known_info) {
                  known_info = response.known_info
                  online_praesenz = response.online_praesenz
                  weitere_informationen_zur_person =
                    response.weitere_informationen_zur_person
                }
              } catch (jsonError) {
                console.log("JSON parsing failed, trying fallback method")
              }
            }

            // Fallback: String-based extraction if JSON parsing fails
            if (!known_info) {
              const knownInfoMarker = '"known_info": "'
              const onlinePraesenzMarker = '"online_praesenz"'

              let startIndex = perplexityresponse.indexOf(knownInfoMarker)
              let endIndex = perplexityresponse.indexOf(onlinePraesenzMarker)

              if (startIndex !== -1 && endIndex !== -1) {
                known_info = perplexityresponse
                  .substring(startIndex + knownInfoMarker.length, endIndex)
                  .replace(/\\n/g, "\n")
                  .replace(/",\s*$/, "")
                  .trim()
              }

              // Extract online_praesenz
              const weitereInfoMarker = '"weitere_informationen_zur_person"'
              startIndex = perplexityresponse.indexOf('"online_praesenz": "')
              endIndex = perplexityresponse.indexOf(weitereInfoMarker)

              if (startIndex !== -1 && endIndex !== -1) {
                online_praesenz = perplexityresponse
                  .substring(
                    startIndex + '"online_praesenz": "'.length,
                    endIndex
                  )
                  .replace(/\\n/g, "\n")
                  .replace(/",\s*$/, "")
                  .trim()
              }

              // Extract weitere_informationen_zur_person
              const allgemeineAnmerkungenMarker = '"allgemeine_anmerkungen"'
              startIndex = perplexityresponse.indexOf(
                '"weitere_informationen_zur_person": "'
              )
              endIndex = perplexityresponse.indexOf(allgemeineAnmerkungenMarker)

              if (startIndex !== -1 && endIndex !== -1) {
                weitere_informationen_zur_person = perplexityresponse
                  .substring(
                    startIndex + '"weitere_informationen_zur_person": "'.length,
                    endIndex
                  )
                  .replace(/\\n/g, "\n")
                  .replace(/",\s*$/, "")
                  .trim()
              }
            }

            postReport = {
              ...post,
              readData, // Original read data remains unchanged
              perplexityresponse: {
                known_info,
                online_praesenz,
                weitere_informationen_zur_person
              },
              postScreenshot: reportablepostscreenshots,
              profileScreenshot: profileScreenshot
            }
          } catch (error) {
            console.error("Error processing perplexity response:", error)
            postReport = {
              ...post,
              readData,
              perplexityresponse: null,
              postScreenshot: reportablepostscreenshots,
              profileScreenshot: profileScreenshot
            }
          }
        } else {
          sendMessageToPopup(
            "Perplexity Toggle ist ausgeschaltet, daher wird nicht nach der Online-Präsenz des Benutzers gesucht.."
          )
          postReport = {
            ...post,
            readData,
            perplexityresponse: null,
            postScreenshot: reportablepostscreenshots,
            profileScreenshot: profileScreenshot
          }
        }

        reportablePostsArray.push(postReport)
      } catch (error) {
        console.error(`Error capturing screenshots for post ${post.ID}:`, error)
      }
    }

    // Navigate back to the original URL
    // if (originalTab.url !== originalUrl) {
    await chrome.tabs.update(originalTab.id, { url: originalUrl })
    // }
    console.log("reportablePostsArray>>>>>>>>>>", reportablePostsArray)
    return { reportablePostsArray, originalUrl }
  } catch (error) {
    console.error(`Error in captureReportablePostScreenshots:`, error)
  }
}

/**
 * Requests an initial full-page screenshot capture via the content script.
 * @param {string} url - Page URL to capture.
 * @param {string} filename - Basename for the generated asset.
 * @param {string} directory - Folder path used when storing the asset.
 * @returns {Promise<Array<object>>} Modified screenshot metadata returned by the content script.
 */
async function requestinitialScreenshotCapture(url, filename, directory) {
  return await new Promise((resolve, reject) => {
    const port = chrome.runtime.connect({ name: "fullpagescreenshot" })

    // Send the message through the port
    port.postMessage({
      action: "fulltweetsScreenshot",
      analysisId: getActiveAnalysisId(),
      url: url,
      filename: filename,
      directory: directory
    })

    port.onMessage.addListener((response) => {
      if (response.success && response.modifiedscreenshots) {
        resolve(response.modifiedscreenshots)
      } else if (response.error) {
        reject(response.error)
      }

      port.disconnect()
    })

    port.onDisconnect.addListener(() => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError) // Handle runtime errors
      } else {
        console.log("Port disconnected in background.")
      }
    })
  })
}

/**
 * Requests reportable post screenshots via the content script.
 * @param {string} url - Page URL to capture.
 * @param {string} filename - Basename for the generated asset.
 * @param {string} directory - Folder path used when storing the asset.
 * @returns {Promise<Array<object>>} Processed screenshot metadata.
 */
async function requestScreenshotCapture(url, filename, directory) {
  return await new Promise((resolve, reject) => {
    const port = chrome.runtime.connect({ name: "reportablescreenshotPort" })

    // Send the message through the port
    port.postMessage({
      action: "capturereportabletweetsScreenshot",
      analysisId: getActiveAnalysisId(),
      url: url,
      filename: filename,
      directory: directory
    })

    port.onMessage.addListener((response) => {
      if (response.success && response.modifiedscreenshots) {
        resolve(response.modifiedscreenshots)
      } else if (response.error) {
        reject(response.error)
      }

      port.disconnect()
    })

    port.onDisconnect.addListener(() => {
      if (chrome.runtime.lastError) {
        reject(chrome.runtime.lastError) // Handle runtime errors
      } else {
        console.log("Port disconnected in background.")
      }
    })
  })
}

// Utility function to get the current date in DD.MM.YYYY format
/**
 * Returns today's date formatted as DD.MM.YYYY.
 * @returns {string} Formatted date string.
 */
function getCurrentDate() {
  const now = new Date()
  return `${String(now.getDate()).padStart(2, "0")}.${String(now.getMonth() + 1).padStart(2, "0")}.${now.getFullYear()}`
}

// Function to generate the appropriate filename based on the URL format
/**
 * Generates directory and filename hints for screenshots based on URL.
 * @param {string} url - Target page URL.
 * @returns {{directory: string, filename: string}} Derived directory and filename pair.
 */
function generateFilename(url) {
  const date = getCurrentDate()
  const urlObj = new URL(url)
  let directory = ""
  let filename = ""

  // Check if it's a Twitter profile or tweet URL on x.com
  if (urlObj.hostname === "x.com") {
    const pathSegments = urlObj.pathname.split("/").filter(Boolean) // Split and remove empty segments

    // Case 1: Tweet URL format https://x.com/[TwitterUserHandle]/status/[TweetURLNumber]
    if (pathSegments.length === 3 && pathSegments[1] === "status") {
      const twitterUserHandle = pathSegments[0]
      const tweetURLNumber = pathSegments[2]

      directory = `@${twitterUserHandle}/${tweetURLNumber}`
      filename = `screenshot_@${twitterUserHandle}_${tweetURLNumber}_${date}.png`
    }

    // Case 2: Profile URL format https://x.com/[TwitterUserHandle]
    if (pathSegments.length === 1) {
      const twitterUserHandle = pathSegments[0]
      // Create directory structure: username/profile
      directory = `@${twitterUserHandle}`
      filename = `screenshot_profile_@${twitterUserHandle}_${date}.png`
    }
  }

  // Default case: For other URLs, organize by domain
  else {
    const pageURL = urlObj.hostname
    // Remove common TLDs and create clean directory name

    ;(directory = ""), (filename = `screenshot_${pageURL}_${date}.png`)
  }
  // Default case: For other URLs, create a general filename

  return {
    directory,
    filename
  }
}

// # Message handling
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  console.log("Received message in background:", request)

  // Guard: "no action" -> synchron antworten und abbrechen
  if (!request || typeof request !== "object" || !("action" in request)) {
    console.log("Message without action, ignoring:", request)
    return undefined // allow other listeners to respond (e.g., capture handler)
  }

  // NEU: Flag, ob wir asynchron antworten werden
  let willRespondAsync = false

  ;(async () => {
    try {
      switch (request.action) {
        case "startAnalysis":
          willRespondAsync = true
          await startAutoFullAnalysis()
          sendResponse({ analysisId: getActiveAnalysisId() })
          return

        case "fullpagelengthss": {
          willRespondAsync = true
          console.log("here in fullpage")
          const url = await getCurrentTabUrl()
          const { directory, filename } = generateFilename(url)
          console.log("filename>>>>>", filename)
          sendResponse({
            analysisId: getActiveAnalysisId(),
            url,
            filename,
            directory
          })
          return
        }
        case "visiblelengthss": {
          willRespondAsync = true
          console.log("here in visibletabpage")
          const urlofpost = await getCurrentTabUrl()
          const res = generateFilename(urlofpost)
          sendResponse({
            analysisId: getActiveAnalysisId(),
            url: urlofpost,
            filename: res.filename,
            directory: res.directory
          })
          return
        }
        case "GET_PROFILE_INFO": {
          try {
            const { profileUrl, knownProfileInfo } = request.data
            console.log(
              "Starting GET_PROFILE_INFO with (manual mode, NO DOM):",
              {
                profileUrl,
                knownProfileInfo
              }
            )

            const handle = getHandleFromProfileUrl(profileUrl)
            const parsedProfile =
              parseTwitterProfileFromText(knownProfileInfo || "") || {}

            const urlUsername = handle ? handle.slice(1) : null
            const parsedUsername = parsedProfile.username
              ? parsedProfile.username.replace(/^@/, "")
              : null

            const profileinfo = {
              screenname: parsedProfile.screenname ?? null,
              username: urlUsername || parsedUsername || null,
              profilebiodata: parsedProfile.profilebiodata ?? null,
              userlocation: parsedProfile.userlocation ?? null,
              userJoindate: parsedProfile.userJoindate ?? null,
              followingCount: parsedProfile.followingCount ?? null,
              followersCount: parsedProfile.followersCount ?? null,
              subscriptionsCount: parsedProfile.subscriptionsCount ?? null,
              userBirthdate: parsedProfile.userBirthdate ?? null,
              userUrl: parsedProfile.userUrl ?? null
            }

            const manualKnownInfo = generateUserInfoContent({
              readData: profileinfo,
              Screenname: profileinfo.screenname,
              Username: profileinfo.username
            })

            if (manualKnownInfo) {
              profileinfo.known_info = manualKnownInfo
            }

            sendResponse({
              analysisId: getActiveAnalysisId(),
              perplexityresponse: null,
              userprofileinfo: profileinfo
            })
          } catch (error) {
            console.error("Error in GET_PROFILE_INFO:", error)
            try {
              sendResponse({
                analysisId: getActiveAnalysisId(),
                perplexityresponse: null,
                userprofileinfo: { username: null },
                status: "Error",
                message: String(error?.message || error)
              })
            } catch (_) {
              // intentionally empty: sendResponse already failed
            }
          }
          return
        }
        case MSG.SEARCH_PROFILE: {
          willRespondAsync = true
          try {
            const { profileUrl, knownProfileInfo } = request.data
            console.log("Starting SEARCH_PROFILE with:", {
              profileUrl,
              knownProfileInfo
            })

            const username = getUsername(profileUrl)

            const perplexityQuery = generatePerplexityPrompt(
              username,
              knownProfileInfo
            )

            const perplexityresponse = await callPerplexity(perplexityQuery)
            let response = null
            let known_info = null
            let online_praesenz = null
            let weitere_informationen_zur_person = null

            if (perplexityresponse) {
              // Erst versuchen wir den JSON-Weg
              const jsonStart = perplexityresponse.indexOf("{")
              const jsonEnd = perplexityresponse.lastIndexOf("}") + 1

              if (jsonStart !== -1 && jsonEnd !== -1) {
                const jsonStr = perplexityresponse.substring(jsonStart, jsonEnd)
                try {
                  response = JSON.parse(jsonStr)
                  if (response.known_info) {
                    known_info = response.known_info
                    online_praesenz = response.online_praesenz
                    weitere_informationen_zur_person =
                      response.weitere_informationen_zur_person
                  }
                } catch (jsonError) {
                  console.log("JSON parsing failed, trying fallback method")
                }
              }

              // Fallback: String-basierte Extraktion wenn JSON-Parsing fehlschlägt
              if (!known_info) {
                const knownInfoMarker = '"known_info": "'
                const onlinePraesenzMarker = '"online_praesenz"'

                let startIndex = perplexityresponse.indexOf(knownInfoMarker)
                let endIndex = perplexityresponse.indexOf(onlinePraesenzMarker)

                if (startIndex !== -1 && endIndex !== -1) {
                  known_info = perplexityresponse
                    .substring(startIndex + knownInfoMarker.length, endIndex)
                    .replace(/\\n/g, "\n")
                    .replace(/",\s*$/, "")
                    .trim()
                }

                // Extraktion für online_praesenz
                const weitereInfoMarker = '"weitere_informationen_zur_person"'
                startIndex = perplexityresponse.indexOf('"online_praesenz": "')
                endIndex = perplexityresponse.indexOf(weitereInfoMarker)

                if (startIndex !== -1 && endIndex !== -1) {
                  online_praesenz = perplexityresponse
                    .substring(
                      startIndex + '"online_praesenz": "'.length,
                      endIndex
                    )
                    .replace(/\\n/g, "\n")
                    .replace(/",\s*$/, "")
                    .trim()
                }

                // Extraktion für weitere_informationen_zur_person
                const allgemeineAnmerkungenMarker = '"allgemeine_anmerkungen"'
                startIndex = perplexityresponse.indexOf(
                  '"weitere_informationen_zur_person": "'
                )
                endIndex = perplexityresponse.indexOf(
                  allgemeineAnmerkungenMarker
                )

                if (startIndex !== -1 && endIndex !== -1) {
                  weitere_informationen_zur_person = perplexityresponse
                    .substring(
                      startIndex +
                        '"weitere_informationen_zur_person": "'.length,
                      endIndex
                    )
                    .replace(/\\n/g, "\n")
                    .replace(/",\s*$/, "")
                    .trim()
                }
              }

              // Initialisiere profileinfo mit dem Username aus der URL
              let profileinfo = {
                username: username
              }

              if (known_info) {
                profileinfo.known_info = known_info

                // Parse einzelne Felder für Abwärtskompatibilität
                const knownInfoLines = known_info.split("\n")
                const knowninfo = {}

                knownInfoLines.forEach((line) => {
                  if (line.includes(": ")) {
                    const [key, value] = line.replace("- ", "").split(": ")
                    knowninfo[key] = value
                  }
                })

                // Extrahiere numerische Werte mit Fallbacks
                const followingCount =
                  parseInt(
                    knowninfo["Anzahl Konten denen dieser User folgt"]
                  ) || 0
                const followerCount =
                  parseInt(knowninfo["Anzahl Konten die diesem User folgen"]) ||
                  0
                const birthdate = parseInt(knowninfo["Geburtsdatum"]) || ""

                // Aktualisiere profileinfo
                profileinfo = {
                  ...profileinfo,
                  screenname: knowninfo["User-Name"] || knowninfo["Name"], // Fallback auf "Name"
                  username: knowninfo["User-Handle"] || username,
                  profilebiodata: knowninfo["Beschreibung"],
                  userlocation: knowninfo["Ort"],
                  userJoindate: knowninfo["Konto erstellt"],
                  followingCount: followingCount,
                  followersCount: followerCount,
                  userBirthdate: birthdate || knowninfo["Geburtsdatum"], // Fallback auf "Geburtsdatum"
                  userUrl: knowninfo["URL"]
                }
              }

              sendResponse({
                analysisId: getActiveAnalysisId(),
                perplexityresponse: response || {
                  known_info,
                  online_praesenz,
                  weitere_informationen_zur_person
                },
                userprofileinfo: profileinfo
              })
            } else {
              sendResponse({
                analysisId: getActiveAnalysisId(),
                perplexityresponse: null,
                userprofileinfo: { username }
              })
            }
          } catch (error) {
            console.error("Error in SEARCH_PROFILE:", error)
            sendResponse({
              analysisId: getActiveAnalysisId(),
              perplexityresponse: null,
              userprofileinfo: { username: null }
            })
          }
          return
        }

        case "SEARCH_POST": {
          willRespondAsync = true
          const results = []
          const parseTwitterUrl = (url) => {
            const urlObj = new URL(url)
            if (
              !urlObj.hostname.includes("x.com") &&
              !urlObj.hostname.includes("twitter.com")
            ) {
              throw new Error("Invalid Twitter/X URL")
            }
            const pathParts = urlObj.pathname.split("/").filter(Boolean)
            if (pathParts.length < 1) {
              throw new Error("No username found in URL")
            }
            const userName = pathParts[0]
            const profileURl = `https://x.com/${userName}`
            return { userName, profileURl }
          }

          const { postUrl, knownPostInfo } = request.data
          console.log("posturl>>>>", postUrl, "post>>>>", knownPostInfo)
          const resp = parseTwitterUrl(postUrl)
          const { userName, profileURl } = resp
          //send both values to open ai
          const message = {
            postUrl,
            handle: userName,
            isTruncated: false,
            postId: getActiveAnalysisId(),
            screenname: "",
            text: knownPostInfo,
            time: await getCurrentTime(),
            userProfileUrl: profileURl
          }

          const messages = []
          messages.push(message)
          console.log("messages>>>>>>.", messages)
          const backgroundInfo = (await getSecureItem("backgroundInfo")) || ""

          const API_KEY = await getAPIKey()

          let systemPromptWithContext = evaluatorSystemPrompt
          if (backgroundInfo.profileUrl || backgroundInfo.Info) {
            const contextBlock = `
            ${backgroundInfo.Info}
            `
            // First extract the victim's username...
            const victimUsername = getvictimname(backgroundInfo.profileUrl)
            // ... then filter the read content (which is passed as 'messages') for the victim's posts.
            const victimPost = filterVictimPosts(victimUsername, messages)

            systemPromptWithContext = replaceTextBlocks(
              evaluatorSystemPrompt,
              contextBlock,
              victimPost
            )
          }

          try {
            const postresults = await fetchEvaluation(
              API_KEY,
              systemPromptWithContext,
              jsonSchema,
              messages
            )

            console.log("Structured Response:", postresults)

            postresults.map((post) => {
              const posts = JSON.parse(post.choices[0].message?.content)
              results.push(...(posts?.Posts || []))
            })

            console.log("results>>>>>>>>>>>>>>", results)

            const reportablePosts = results.filter(
              (post) => post.Post_selbst_ist_anzeigbar_flag === true
            )

            console.log("Reportable posts:", reportablePosts)
            if (reportablePosts.length > 0) {
              sendMessageToPopup(
                `"Der Kommentar ist vermutlich anzeigbar."`,
                100
              )
            }
            sendResponse({
              analysisId: getActiveAnalysisId(),
              openairesponse: reportablePosts
            })
          } catch (error) {
            console.error("Error fetching evaluation:", error)
            // Important: always reply, even in the error flow
            sendResponse({
              analysisId: getActiveAnalysisId(),
              openairesponse: [],
              status: "Error",
              message: String(error?.message || error)
            })
          }
          return
        }

        case "getCurrentTime": {
          willRespondAsync = true
          const time = await getCurrentTime()
          sendResponse({ time })
          return
        }

        case "getActiveAnalysisId": {
          sendResponse({ analysisId: getActiveAnalysisId() })
          return
        }

        case MSG.READ_CONTENT: {
          willRespondAsync = true
          const content = await readContent(
            request.analysisId,
            request.screenshotData
          )
          sendResponse({ status: "Content read", content: content })
          return
        }

        case MSG.READ_POST_URL: {
          willRespondAsync = true
          handleAsyncRead(request, sendResponse)
          return
        }

        case "SAVE_REPORT": {
          willRespondAsync = true
          // Handle the finalreport data
          try {
            const reports = request.payload

            const reportablePostsArray = reports.reportablePostsArray
            await createFinalReport(reportablePostsArray)
            await initiateDownload()
            sendResponse({ status: "Download section toggled" })
          } catch (e) {
            console.error("SAVE_REPORT failed:", e)
            try {
              sendResponse({
                status: "Error",
                message: String(e?.message || e)
              })
            } catch (_) {
              // intentionally empty: sendResponse already failed
            }
          }
          return
        }

        case "SaveProfileReport": {
          willRespondAsync = true
          try {
            const report = request.payload
            const reportableProfilePosts = report.reportablePostsArray
            await downloadprofilereport(reportableProfilePosts)
            await initiateDownload()
            sendResponse({ status: "Download section toggled" })
          } catch (e) {
            console.error("SAVE_REPORT failed:", e)
            try {
              sendResponse({
                status: "Error",
                message: String(e?.message || e)
              })
            } catch (_) {
              // intentionally empty: sendResponse already failed
            }
          }
          return
        }

        case "SavepostReport": {
          willRespondAsync = true
          try {
            const postreport = request.payload

            const reportablePosts = postreport.reportablePostsArray
            await downloadpostreport(reportablePosts)
            await initiateDownload()
            sendResponse({ status: "Download section toggled" })
          } catch (e) {
            console.error("SAVE_REPORT failed:", e)
            try {
              sendResponse({
                status: "Error",
                message: String(e?.message || e)
              })
            } catch (_) {
              // intentionally empty: sendResponse already failed
            }
          }
          return
        }

        case "screenshotError": {
          console.error("Fehler bei der Screenshot-Erfassung:", request.error)
          try {
            sendResponse({ status: "Ack", message: "Screenshot error logged" })
          } catch (_) {
            // intentionally empty: best-effort ack
          }
          return
        }

        default:
          console.warn("Unhandled message action:", request.action)
          try {
            sendResponse({
              status: "Error",
              message: "Unhandled message action"
            })
          } catch (_) {
            // intentionally empty: sendResponse already failed
          }
          return
      }
    } catch (error) {
      console.error("Error in message handler:", error)
      try {
        sendResponse({
          status: "Error",
          message: String(error?.message || error)
        })
      } catch (_) {
        // intentionally empty: channel already closed
      }
    }
  })()

  // IMPORTANT: Only return true when willRespondAsync was set to true above
  return willRespondAsync
})

// background.js

chrome.action.onClicked.addListener(() => {
  // Programmatically open the side panel with your HTML content
  console.log("icon got clicked")
  chrome.sidePanel
    .setPanelBehavior({ openPanelOnActionClick: true })
    .catch((error) => console.error(error))
})

chrome.runtime.onConnect.addListener((port) => {
  if (port.name === "sidePanel") {
    console.log(port.sender)
    port.onDisconnect.addListener(() => {
      console.log("disconnected")
      chrome.tabs.query({ active: true, currentWindow: true }, (tabs) => {
        if (tabs[0]?.id) {
          chrome.tabs.sendMessage(tabs[0].id, {
            action: "enableTwitterHeader"
          })
        }
      })
    })
  }
})

chrome.runtime.onMessage.addListener((message) => {
  if (message.action === MSG.OPEN_NEW_TAB) {
    console.log("opening new tab")
    chrome.tabs.create({
      url: chrome.runtime.getURL(message.url)
    })
  }
})

console.log("Background script loaded")
