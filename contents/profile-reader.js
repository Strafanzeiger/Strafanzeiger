export {}

/**
 * Reads the visible X profile header and returns structured data.
 * @returns {Promise<object>} Profile metadata captured from the DOM.
 */
export async function profileRead() {
  console.log("Running the profile page pageReader")

  const EMPTY_RESULT = {
    profileBioData: "",
    userJoinDate: "",
    followersCount: "",
    followingCount: "",
    subscriptionsCount: "",
    userLocation: "",
    userBirthdate: "",
    userUrl: ""
  }

  const sanitizeText = (value) => {
    if (!value) return ""
    return value.replace(/\s+/g, " ").trim()
  }

  const extractCount = (linkElement) => {
    if (!linkElement) return ""
    const text =
      sanitizeText(linkElement.innerText) ||
      sanitizeText(linkElement.textContent)
    if (!text) return ""
    const match = text.match(/[\d.,]+/)
    return match ? match[0] : text
  }

  const tryReadProfile = () => {
    const primaryColumn = document.querySelector(
      'div[data-testid="primaryColumn"]'
    )
    if (!primaryColumn) {
      return null
    }

    const profileDescriptionNode = document.querySelector(
      '[data-testid="UserDescription"]'
    )

    const headerItems = document.querySelector(
      '[data-testid="UserProfileHeader_Items"]'
    )

    const userLocationNode =
      headerItems?.querySelector('[data-testid="UserLocation"]') || null
    const userBirthdateNode =
      headerItems?.querySelector('[data-testid="UserBirthdate"]') || null
    const userJoinDateNode =
      headerItems?.querySelector('[data-testid="UserJoinDate"]') || null
    const userUrlNode =
      headerItems?.querySelector('a[data-testid="UserUrl"]') || null

    const followingLink =
      primaryColumn.querySelector('a[href*="/following"][role="link"]') ||
      primaryColumn.querySelector('a[href*="/following"]')

    const followersLink =
      primaryColumn.querySelector('a[href*="/followers"][role="link"]') ||
      primaryColumn.querySelector(
        'a[href*="verified_followers"][role="link"]'
      ) ||
      primaryColumn.querySelector('a[href*="/followers"]') ||
      primaryColumn.querySelector('a[href*="verified_followers"]')

    const subscriptionsLink =
      primaryColumn.querySelector(
        'a[href*="creator-subscriptions"][role="link"]'
      ) || primaryColumn.querySelector('a[href*="creator-subscriptions"]')

    const result = {
      profileBioData: sanitizeText(profileDescriptionNode?.innerText),
      userJoinDate: sanitizeText(userJoinDateNode?.innerText),
      followersCount: extractCount(followersLink),
      followingCount: extractCount(followingLink),
      subscriptionsCount: extractCount(subscriptionsLink),
      userLocation: sanitizeText(userLocationNode?.innerText),
      userBirthdate: sanitizeText(userBirthdateNode?.innerText),
      userUrl: userUrlNode?.getAttribute("href")
        ? sanitizeText(userUrlNode.getAttribute("href"))
        : sanitizeText(userUrlNode?.innerText)
    }

    const hasAnyData = Object.values(result).some((value) => Boolean(value))
    return hasAnyData ? result : null
  }

  const readTheData = () => {
    return new Promise((resolve) => {
      const maxAttempts = 10
      let attempts = 0

      const attemptReading = () => {
        attempts++
        console.log(`Attempt ${attempts}: Checking for profile elements...`)

        const readData = tryReadProfile()

        if (readData) {
          console.log("Has read Data:", readData)
          resolve(readData)
          return
        }

        if (attempts >= maxAttempts) {
          console.log("Max attempts reached without finding profile data.")
          resolve({ ...EMPTY_RESULT })
          return
        }

        setTimeout(attemptReading, 1000)
      }

      attemptReading()
    })
  }

  if (document.readyState === "complete") {
    return await readTheData()
  } else {
    return new Promise((resolve) => {
      window.addEventListener("load", async () => {
        resolve(await readTheData())
      })
    })
  }
}
