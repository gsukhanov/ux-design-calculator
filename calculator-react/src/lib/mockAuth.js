// Local-only accounts for the course prototype. Passwords are salted and hashed
// with PBKDF2 before being stored, but there is no server: this is deliberately
// a mock and must not be treated as real access control.
export const USERS_KEY = 'calculator.users'
export const SESSION_KEY = 'calculator.session'
export const GUEST_HISTORY_KEY = 'calculator.history'

const PBKDF2_ITERATIONS = 100000
const USERNAME_PATTERN = /^[\p{L}\p{N}._-]+$/u
const encoder = new TextEncoder()

export class AuthError extends Error {}

export function historyKeyForUser(user) {
  return user?.id ? `${GUEST_HISTORY_KEY}.${user.id}` : GUEST_HISTORY_KEY
}

function getStorage() {
  try {
    if (!window.localStorage) throw new Error('no storage')
    return window.localStorage
  } catch {
    throw new AuthError('Local storage is unavailable in this browser.')
  }
}

function bytesToHex(bytes) {
  return Array.from(bytes, (byte) => byte.toString(16).padStart(2, '0')).join('')
}

function hexToBytes(hex) {
  const bytes = new Uint8Array(hex.length / 2)
  for (let index = 0; index < bytes.length; index += 1) {
    bytes[index] = Number.parseInt(hex.slice(index * 2, index * 2 + 2), 16)
  }
  return bytes
}

function randomBytes(length) {
  if (!globalThis.crypto?.getRandomValues) {
    throw new AuthError('This browser cannot generate a secure salt.')
  }
  const bytes = new Uint8Array(length)
  globalThis.crypto.getRandomValues(bytes)
  return bytes
}

function readUsers() {
  try {
    const raw = window.localStorage.getItem(USERS_KEY)
    if (!raw) return []
    const parsed = JSON.parse(raw)
    if (!Array.isArray(parsed?.users)) return []
    return parsed.users.filter(
      (user) =>
        user &&
        typeof user.id === 'string' &&
        typeof user.username === 'string' &&
        typeof user.salt === 'string' &&
        typeof user.hash === 'string',
    )
  } catch {
    return []
  }
}

function writeUsers(storage, users) {
  try {
    storage.setItem(USERS_KEY, JSON.stringify({ users }))
  } catch {
    throw new AuthError('Could not save local accounts. Check browser storage permissions.')
  }
}

function publicUser(record) {
  return { id: record.id, username: record.username }
}

function normalizeUsername(username) {
  const name = String(username ?? '').trim()
  if (name.length < 3 || name.length > 24) {
    throw new AuthError('Username must be 3–24 characters.')
  }
  if (!USERNAME_PATTERN.test(name)) {
    throw new AuthError('Use only letters, numbers, dots, underscores and hyphens in the username.')
  }
  return name
}

function checkNewPassword(password, confirmPassword) {
  const value = String(password ?? '')
  if (value.length < 6) throw new AuthError('Password must be at least 6 characters.')
  if (value.length > 72) throw new AuthError('Password is too long.')
  if (value !== String(confirmPassword ?? '')) throw new AuthError('Passwords do not match.')
  return value
}

async function hashPassword(password, salt, iterations) {
  if (!globalThis.crypto?.subtle) {
    throw new AuthError('Local accounts need HTTPS or localhost in this browser.')
  }
  const material = await globalThis.crypto.subtle.importKey(
    'raw',
    encoder.encode(password),
    'PBKDF2',
    false,
    ['deriveBits'],
  )
  const bits = await globalThis.crypto.subtle.deriveBits(
    { name: 'PBKDF2', salt, iterations, hash: 'SHA-256' },
    material,
    256,
  )
  return bytesToHex(new Uint8Array(bits))
}

function createId() {
  if (globalThis.crypto?.randomUUID) return globalThis.crypto.randomUUID()
  return `u-${Date.now().toString(36)}-${bytesToHex(randomBytes(4))}`
}

export function hasAccounts() {
  return readUsers().length > 0
}

export function readSessionUser() {
  try {
    const id = window.localStorage.getItem(SESSION_KEY)
    if (!id) return null
    const record = readUsers().find((user) => user.id === id)
    if (!record) {
      window.localStorage.removeItem(SESSION_KEY)
      return null
    }
    return publicUser(record)
  } catch {
    return null
  }
}

export function signOutUser() {
  try {
    window.localStorage.removeItem(SESSION_KEY)
  } catch {
    // Signing out still changes the in-memory session if storage is blocked.
  }
}

export async function registerUser({ username, password, confirmPassword }) {
  const storage = getStorage()
  const name = normalizeUsername(username)
  const secret = checkNewPassword(password, confirmPassword)
  const users = readUsers()
  if (users.some((user) => user.username.toLowerCase() === name.toLowerCase())) {
    throw new AuthError('That username is already registered in this browser.')
  }

  const salt = randomBytes(16)
  const hash = await hashPassword(secret, salt, PBKDF2_ITERATIONS)
  const record = {
    id: createId(),
    username: name,
    salt: bytesToHex(salt),
    hash,
    iterations: PBKDF2_ITERATIONS,
    createdAt: new Date().toISOString(),
  }
  writeUsers(storage, [...users, record])

  try {
    storage.setItem(SESSION_KEY, record.id)
  } catch {
    throw new AuthError('The account was created, but the session could not be saved.')
  }
  return publicUser(record)
}

export async function signInUser({ username, password }) {
  const storage = getStorage()
  const name = String(username ?? '').trim()
  const secret = String(password ?? '')
  const record = readUsers().find((user) => user.username.toLowerCase() === name.toLowerCase())
  if (!record || !name || !secret) {
    throw new AuthError('Incorrect username or password.')
  }

  const salt = hexToBytes(record.salt)
  const iterations = Number.isInteger(record.iterations) ? record.iterations : PBKDF2_ITERATIONS
  const hash = await hashPassword(secret, salt, iterations)
  if (hash !== record.hash) {
    throw new AuthError('Incorrect username or password.')
  }

  try {
    storage.setItem(SESSION_KEY, record.id)
  } catch {
    throw new AuthError('Could not start a session in this browser.')
  }
  return publicUser(record)
}
