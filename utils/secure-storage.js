/**
 * Derives per-installation symmetric keys and encrypts structured values
 * before persisting them in chrome.storage.local. Keys and values are
 * obfuscated to raise the bar for simple storage scraping.
 */

// Application-specific constant for key derivation. This is intentionally
// hardcoded and public - security comes from the installation-specific key,
// not from this pepper.
const PEPPER = "Strafanzeiger::storage-pepper::v1::2d9f8c41"
const VERSION = 1

const encoder = new TextEncoder()
const decoder = new TextDecoder()

const cachedKeys = {
  aesKey: null,
  hmacKey: null,
  installationKey: null
}

const cryptoApi = globalThis.crypto || window.crypto

const arrayBufferToBase64 = (buffer) => {
  const bytes = new Uint8Array(buffer)
  let binary = ""
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i])
  }
  return btoa(binary)
}

const base64ToArrayBuffer = (base64) => {
  const binary = atob(base64)
  const bytes = new Uint8Array(binary.length)
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i)
  }
  return bytes.buffer
}

const bufferToHex = (buffer) => {
  return [...new Uint8Array(buffer)]
    .map((byte) => byte.toString(16).padStart(2, "0"))
    .join("")
}

const getInstallationKey = async () => {
  if (cachedKeys.installationKey) {
    return cachedKeys.installationKey
  }

  const existing = await chrome.storage.local.get(["installationKey"])
  if (existing.installationKey) {
    cachedKeys.installationKey = existing.installationKey
    return cachedKeys.installationKey
  }

  const randomBytes = new Uint8Array(32)
  cryptoApi.getRandomValues(randomBytes)
  const installationKey = arrayBufferToBase64(randomBytes.buffer)

  await chrome.storage.local.set({ installationKey })
  cachedKeys.installationKey = installationKey
  return installationKey
}

const deriveKeys = async () => {
  if (cachedKeys.aesKey && cachedKeys.hmacKey) {
    return {
      aesKey: cachedKeys.aesKey,
      hmacKey: cachedKeys.hmacKey
    }
  }

  const installationKey = await getInstallationKey()
  const installationKeyBytes = base64ToArrayBuffer(installationKey)

  const baseKey = await cryptoApi.subtle.importKey(
    "raw",
    installationKeyBytes,
    "HKDF",
    false,
    ["deriveKey"]
  )

  const salt = encoder.encode(PEPPER)

  const aesKey = await cryptoApi.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt,
      info: encoder.encode("Strafanzeiger AES-GCM v1")
    },
    baseKey,
    { name: "AES-GCM", length: 256 },
    false,
    ["encrypt", "decrypt"]
  )

  const hmacKey = await cryptoApi.subtle.deriveKey(
    {
      name: "HKDF",
      hash: "SHA-256",
      salt,
      info: encoder.encode("Strafanzeiger Key HMAC v1")
    },
    baseKey,
    { name: "HMAC", hash: "SHA-256", length: 256 },
    false,
    ["sign"]
  )

  cachedKeys.aesKey = aesKey
  cachedKeys.hmacKey = hmacKey

  return { aesKey, hmacKey }
}

const deriveStorageKey = async (logicalKey) => {
  const { hmacKey } = await deriveKeys()
  const mac = await cryptoApi.subtle.sign(
    "HMAC",
    hmacKey,
    encoder.encode(logicalKey)
  )
  return `k_${bufferToHex(mac).slice(0, 64)}`
}

const encryptValue = async (value) => {
  const { aesKey } = await deriveKeys()
  const payload = encoder.encode(JSON.stringify(value))
  const nonce = new Uint8Array(12)
  cryptoApi.getRandomValues(nonce)
  const ciphertext = await cryptoApi.subtle.encrypt(
    {
      name: "AES-GCM",
      iv: nonce
    },
    aesKey,
    payload
  )

  return {
    v: VERSION,
    n: arrayBufferToBase64(nonce.buffer),
    c: arrayBufferToBase64(ciphertext)
  }
}

const decryptValue = async (record) => {
  if (!record || record.v !== VERSION || !record.n || !record.c) {
    return null
  }

  const { aesKey } = await deriveKeys()
  const plaintext = await cryptoApi.subtle.decrypt(
    {
      name: "AES-GCM",
      iv: new Uint8Array(base64ToArrayBuffer(record.n))
    },
    aesKey,
    base64ToArrayBuffer(record.c)
  )

  return JSON.parse(decoder.decode(plaintext))
}

/**
 * Encrypts and stores a value under a deterministic, HMAC-derived key.
 * @param {string} logicalKey - Logical identifier used by callers (not stored directly).
 * @param {*} value - Serializable value to persist; if undefined the entry is removed.
 * @returns {Promise<void>}
 */
export const setSecureItem = async (logicalKey, value) => {
  if (value === undefined) {
    await removeSecureItem(logicalKey)
    return
  }

  const [storageKey, record] = await Promise.all([
    deriveStorageKey(logicalKey),
    encryptValue(value)
  ])

  await chrome.storage.local.remove(logicalKey)
  await chrome.storage.local.set({ [storageKey]: record })
}

/**
 * Retrieves and decrypts a stored value, migrating legacy plaintext entries if present.
 * @param {string} logicalKey - Logical identifier used by callers.
 * @returns {Promise<*>} Decrypted value or null when missing/invalid.
 */
export const getSecureItem = async (logicalKey) => {
  const storageKey = await deriveStorageKey(logicalKey)
  const stored = await chrome.storage.local.get([storageKey])
  const record = stored[storageKey]
  if (record) {
    try {
      return await decryptValue(record)
    } catch (error) {
      console.error("SECURE_STORAGE_DECRYPT_FAIL", { error: error.message })
    }
  }

  const legacy = await chrome.storage.local.get([logicalKey])
  if (legacy && legacy[logicalKey] !== undefined) {
    const value = legacy[logicalKey]
    try {
      await setSecureItem(logicalKey, value)
    } catch (error) {
      console.error("SECURE_STORAGE_MIGRATION_FAIL", { error: error.message })
    }
    return value
  }

  return null
}

/**
 * Removes both encrypted and legacy plaintext variants for a logical key.
 * @param {string} logicalKey - Logical identifier used by callers.
 * @returns {Promise<void>}
 */
export const removeSecureItem = async (logicalKey) => {
  const storageKey = await deriveStorageKey(logicalKey)
  await chrome.storage.local.remove([storageKey, logicalKey])
}
