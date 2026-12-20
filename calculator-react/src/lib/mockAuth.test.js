import { beforeEach, describe, expect, it } from 'vitest'
import {
  GUEST_HISTORY_KEY,
  USERS_KEY,
  hasAccounts,
  historyKeyForUser,
  readSessionUser,
  registerUser,
  signInUser,
  signOutUser,
} from './mockAuth.js'

beforeEach(() => {
  window.localStorage.clear()
})

describe('local mock accounts', () => {
  it('registers an account, hashes the password and keeps the session', async () => {
    const alice = await registerUser({
      username: 'Alice',
      password: 'alicepass',
      confirmPassword: 'alicepass',
    })

    expect(alice).toEqual({ id: expect.any(String), username: 'Alice' })
    expect(hasAccounts()).toBe(true)
    expect(readSessionUser()).toEqual(alice)
    expect(JSON.parse(window.localStorage.getItem(USERS_KEY)).users).toHaveLength(1)
    expect(window.localStorage.getItem(USERS_KEY)).not.toContain('alicepass')
    expect(JSON.parse(window.localStorage.getItem(USERS_KEY)).users[0].salt.length).toBeGreaterThan(0)
    expect(JSON.parse(window.localStorage.getItem(USERS_KEY)).users[0].hash).toHaveLength(64)
  })

  it('rejects duplicate usernames case-insensitively', async () => {
    await registerUser({
      username: 'Alice',
      password: 'alicepass',
      confirmPassword: 'alicepass',
    })

    await expect(
      registerUser({
        username: 'alice',
        password: 'anotherpass',
        confirmPassword: 'anotherpass',
      }),
    ).rejects.toThrow(/already registered/i)
  })

  it('rejects a wrong password and signs out explicitly', async () => {
    await registerUser({
      username: 'Alice',
      password: 'alicepass',
      confirmPassword: 'alicepass',
    })

    await expect(signInUser({ username: 'Alice', password: 'wrongpass' })).rejects.toThrow(
      /Incorrect username or password/,
    )
    expect(readSessionUser()).not.toBeNull()

    signOutUser()
    expect(readSessionUser()).toBeNull()
    await expect(signInUser({ username: 'Alice', password: 'alicepass' })).resolves.toMatchObject({
      username: 'Alice',
    })
  })

  it('uses a separate history key for every account and keeps guest history separate', async () => {
    const alice = await registerUser({
      username: 'Alice',
      password: 'alicepass',
      confirmPassword: 'alicepass',
    })
    const bob = await registerUser({
      username: 'Bob',
      password: 'bobpass',
      confirmPassword: 'bobpass',
    })

    expect(historyKeyForUser(alice)).toBe(`calculator.history.${alice.id}`)
    expect(historyKeyForUser(bob)).toBe(`calculator.history.${bob.id}`)
    expect(historyKeyForUser(alice)).not.toBe(historyKeyForUser(bob))
    expect(historyKeyForUser(null)).toBe(GUEST_HISTORY_KEY)
  })
})
