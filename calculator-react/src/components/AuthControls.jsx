import React, { useState } from 'react'
import {
  Button,
  Group,
  Modal,
  PasswordInput,
  SegmentedControl,
  Stack,
  Text,
  TextInput,
} from '@mantine/core'
import { hasAccounts, registerUser, signInUser } from '../lib/mockAuth.js'

// The calculator stays usable without an account. Signing in only switches the
// local history to the chosen profile; this is a course prototype, not a real
// authentication service.
export default function AuthControls({ user, onAuthenticated, onSignOut }) {
  const [opened, setOpened] = useState(false)
  const [mode, setMode] = useState('signin')
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [error, setError] = useState('')
  const [pending, setPending] = useState(false)

  const resetForm = () => {
    setUsername('')
    setPassword('')
    setConfirmPassword('')
    setError('')
  }

  const openModal = () => {
    resetForm()
    setMode(hasAccounts() ? 'signin' : 'register')
    setOpened(true)
  }

  const closeModal = () => {
    if (pending) return
    setOpened(false)
    resetForm()
  }

  const changeMode = (nextMode) => {
    setMode(nextMode)
    setError('')
    setPassword('')
    setConfirmPassword('')
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    if (pending) return

    setPending(true)
    setError('')
    try {
      const nextUser =
        mode === 'register'
          ? await registerUser({ username, password, confirmPassword })
          : await signInUser({ username, password })
      setOpened(false)
      resetForm()
      onAuthenticated(nextUser)
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Authentication failed.')
    } finally {
      setPending(false)
    }
  }

  return (
    <>
      <Group justify="flex-end" gap="xs" wrap="nowrap" h={30}>
        {user ? (
          <>
            <Text size="xs" c="dimmed" truncate>
              Signed in as {user.username}
            </Text>
            <Button variant="subtle" color="gray" size="xs" onClick={onSignOut}>
              Sign out
            </Button>
          </>
        ) : (
          <Button variant="light" color="gray" size="xs" onClick={openModal}>
            Sign in
          </Button>
        )}
      </Group>

      <Modal
        opened={opened}
        onClose={closeModal}
        title="Account"
        centered
        size="sm"
        radius="md"
        closeOnClickOutside={!pending}
        closeOnEscape={!pending}
      >
        <form onSubmit={handleSubmit}>
          <Stack gap="sm">
            <Text size="xs" c="dimmed">
              Local demo accounts stay in this browser. Each account keeps its own
              calculation history. Do not use a real password.
            </Text>

            <SegmentedControl
              fullWidth
              size="sm"
              color="blue"
              value={mode}
              onChange={changeMode}
              disabled={pending}
              data={[
                { label: 'Sign in', value: 'signin' },
                { label: 'Create account', value: 'register' },
              ]}
            />

            <TextInput
              label="Username"
              placeholder="At least 3 characters"
              value={username}
              onChange={(event) => setUsername(event.currentTarget.value)}
              autoComplete="username"
              data-autofocus
              required
              disabled={pending}
            />

            <PasswordInput
              label="Password"
              value={password}
              onChange={(event) => setPassword(event.currentTarget.value)}
              description={mode === 'register' ? 'At least 6 characters.' : undefined}
              autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
              required
              disabled={pending}
            />

            {mode === 'register' && (
              <PasswordInput
                label="Confirm password"
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.currentTarget.value)}
                autoComplete="new-password"
                required
                disabled={pending}
              />
            )}

            {error && (
              <Text size="sm" c="red" role="alert">
                {error}
              </Text>
            )}

            <Button type="submit" fullWidth loading={pending}>
              {mode === 'register' ? 'Create account' : 'Sign in'}
            </Button>
            <Button
              type="button"
              variant="subtle"
              color="gray"
              size="xs"
              fullWidth
              disabled={pending}
              onClick={closeModal}
            >
              Continue without an account
            </Button>
          </Stack>
        </form>
      </Modal>
    </>
  )
}
