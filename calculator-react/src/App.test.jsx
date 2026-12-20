import { MantineProvider } from '@mantine/core'
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it } from 'vitest'
import App from './App.jsx'

const renderApp = () =>
  render(
    <MantineProvider>
      <App />
    </MantineProvider>,
  )

const press = (key) => {
  fireEvent.keyDown(window, { key })
}

const answer = (container) => container.querySelector('.result-value')

describe('calculator integration', () => {
  it('renders the calculator and guest account bar', () => {
    renderApp()

    expect(screen.getByRole('heading', { name: 'Calculator' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(answer(document.body)).toBeNull()
  })

  it('previews an expression, commits it on Enter, and returns to preview after an edit', async () => {
    const { container } = renderApp()

    press('2')
    press('+')
    press('3')

    expect(answer(container)).toHaveTextContent('≈')
    expect(answer(container)).toHaveTextContent('5')
    expect(screen.queryByRole('button', { name: /copy result/i })).not.toBeInTheDocument()

    press('Enter')

    expect(answer(container)).toHaveTextContent('=')
    expect(answer(container)).toHaveTextContent('5')
    expect(screen.getByRole('button', { name: /copy result/i })).toBeInTheDocument()

    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('calculator.history'))
      expect(stored.history).toHaveLength(1)
      expect(stored.history[0]).toMatchObject({ text: '2+3', result: 5 })
    })

    press('4')
    expect(answer(container)).toHaveTextContent('≈')
    expect(screen.queryByRole('button', { name: /copy result/i })).not.toBeInTheDocument()
  })

  it('builds and evaluates a stacked fraction and a power with the keyboard', async () => {
    const { container } = renderApp()

    for (const key of ['3', '/', '4', 'ArrowRight', '+', '2', '^', '5']) press(key)

    expect(answer(container)).toHaveTextContent('≈')
    expect(answer(container)).toHaveTextContent('32.75')

    press('Enter')

    expect(answer(container)).toHaveTextContent('=')
    expect(answer(container)).toHaveTextContent('32.75')
    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem('calculator.history'))
      expect(stored.history[0]).toMatchObject({ text: '(3/4)+2^(5)', result: 32.75 })
    })
  })

  it('shows no live error for division by zero and reports Error after Enter', () => {
    const { container } = renderApp()

    press('1')
    press('/')
    press('0')

    expect(answer(container)).toBeNull()
    expect(screen.queryByText('Error')).not.toBeInTheDocument()

    press('Enter')

    expect(answer(container)).toBeNull()
    expect(screen.getByText('Error')).toBeInTheDocument()
  })

  it('registers a local account, keeps its history across sign-out/sign-in, and clears the editor on sign-out', async () => {
    const user = userEvent.setup()
    const { container } = renderApp()

    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    let dialog = await screen.findByRole('dialog')

    await user.type(within(dialog).getByLabelText(/username/i), 'Alice')
    await user.type(within(dialog).getByLabelText(/^password/i), 'alicepass')
    await user.type(within(dialog).getByLabelText(/confirm password/i), 'alicepass')
    await user.click(within(dialog).getByRole('button', { name: 'Create account' }))

    await screen.findByText('Signed in as Alice')
    await waitFor(() => {
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument()
    })

    const stored = JSON.parse(window.localStorage.getItem('calculator.users'))
    const alice = stored.users.find((candidate) => candidate.username === 'Alice')
    expect(alice).toBeDefined()
    expect(window.localStorage.getItem('calculator.users')).not.toContain('alicepass')

    press('2')
    press('+')
    press('3')
    press('Enter')
    await waitFor(() => {
      const history = JSON.parse(window.localStorage.getItem(`calculator.history.${alice.id}`))
      expect(history.history).toHaveLength(1)
    })

    press('9')
    await user.click(screen.getByRole('button', { name: 'Sign out' }))
    expect(screen.getByRole('button', { name: 'Sign in' })).toBeInTheDocument()
    expect(answer(container)).toBeNull()
    expect(screen.getByRole('button', { name: 'Undo' })).toBeDisabled()

    await user.click(screen.getByRole('button', { name: 'Sign in' }))
    dialog = await screen.findByRole('dialog')
    await user.type(within(dialog).getByLabelText(/username/i), 'Alice')
    await user.type(within(dialog).getByLabelText(/^password/i), 'wrongpass')
    await user.click(within(dialog).getByRole('button', { name: 'Sign in' }))
    expect(await screen.findByText('Incorrect username or password.')).toBeInTheDocument()

    const password = within(dialog).getByLabelText(/^password/i)
    await user.clear(password)
    await user.type(password, 'alicepass')
    await user.click(within(dialog).getByRole('button', { name: 'Sign in' }))

    await screen.findByText('Signed in as Alice')
    expect(answer(container)).toBeNull()
    expect(JSON.parse(window.localStorage.getItem(`calculator.history.${alice.id}`)).history).toHaveLength(1)
    const guestHistory = JSON.parse(window.localStorage.getItem('calculator.history') || '{"history":[]}')
    expect(guestHistory.history).toHaveLength(0)
  })
})
