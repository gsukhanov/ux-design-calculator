import React, { useCallback, useEffect, useMemo, useState } from 'react'
import { Center, Paper, Stack, Text, Title } from '@mantine/core'
import AuthControls from './components/AuthControls'
import Display from './components/Display'
import EditControls from './components/EditControls'
import Keypad from './components/Keypad'
import HistoryPanel from './components/HistoryPanel'
import * as ops from './lib/tree.js'
import { evaluateTree, formatValue } from './lib/evaluateTree.js'
import { toPlainText } from './lib/format.js'
import { useUndoableEditor } from './lib/useUndoableEditor.js'
import { historyKeyForUser, readSessionUser, signOutUser } from './lib/mockAuth.js'
import './App.css'

const SCIENTIFIC_KEY = 'calculator.scientific'
const HISTORY_LIMIT = 5

function readStoredHistory(user) {
  try {
    const raw = window.localStorage.getItem(historyKeyForUser(user))
    if (!raw) return []
    const parsed = JSON.parse(raw)
    return Array.isArray(parsed?.history) ? parsed.history.slice(0, HISTORY_LIMIT) : []
  } catch {
    return []
  }
}

function writeStoredHistory(user, history) {
  try {
    window.localStorage.setItem(historyKeyForUser(user), JSON.stringify({ history }))
  } catch {
    // Storage can be full or blocked; the calculator keeps working in memory.
  }
}

// Keyboard events that belong to a form field or an open dialog must not reach
// the calculator shortcuts underneath.
function shouldIgnoreCalculatorKey(target) {
  return (
    target instanceof Element &&
    Boolean(target.closest('input, textarea, select, [contenteditable="true"], [role="dialog"]'))
  )
}

function readStoredFlag(key) {
  try {
    return window.localStorage.getItem(key) === 'true'
  } catch {
    return false
  }
}

export default function App() {
  // The tree and the cursor live together so an edit can never leave the two out
  // of step: every operation returns both. The hook adds undo/redo around the same
  // object, so existing operations keep their shape.
  const { editor, setEditor, undo, redo, reset, canUndo, canRedo } = useUndoableEditor({
    tree: ops.emptyTree(),
    cursor: ops.startCursor(),
  })
  const [result, setResult] = useState(null)
  const [error, setError] = useState('')
  const [memory, setMemory] = useState(null)
  const [session, setSession] = useState(() => {
    const currentUser = readSessionUser()
    return { user: currentUser, history: readStoredHistory(currentUser) }
  })
  const { user, history } = session
  const [scientific, setScientific] = useState(() => readStoredFlag(SCIENTIFIC_KEY))
  const [historyOpen, setHistoryOpen] = useState(false)

  // Keep the current account and its history in one state object so a switch
  // cannot render (and persist) one user's history under another user's key.
  const setHistory = useCallback((updater) => {
    setSession((current) => ({
      ...current,
      history: typeof updater === 'function' ? updater(current.history) : updater,
    }))
  }, [])

  // A live, non-committing result. Incomplete structures and invalid input have
  // no preview; only Enter turns a value into an answer that is stored and
  // offered for copying.
  const preview = useMemo(() => {
    if (editor.tree.length === 0) return null
    try {
      return formatValue(evaluateTree(editor.tree))
    } catch {
      return null
    }
  }, [editor.tree])

  // Undoing is also an edit as far as the display is concerned: the previous
  // result no longer belongs to the expression on screen.
  const handleUndo = useCallback(() => {
    if (!canUndo) return
    setError('')
    setResult(null)
    undo()
  }, [canUndo, undo])

  const handleRedo = useCallback(() => {
    if (!canRedo) return
    setError('')
    setResult(null)
    redo()
  }, [canRedo, redo])

  const resetEditorState = useCallback(() => {
    reset({ tree: ops.emptyTree(), cursor: ops.startCursor() })
    setResult(null)
    setError('')
    setMemory(null)
    setHistoryOpen(false)
  }, [reset])

  const handleAuthenticated = useCallback(
    (nextUser) => {
      // Save the history of the current (guest) profile before switching keys.
      writeStoredHistory(user, history)
      setSession({ user: nextUser, history: readStoredHistory(nextUser) })
      setHistoryOpen(false)
      // The current expression is intentionally preserved when signing in from
      // guest mode. It is cleared on sign-out, before another profile can use it.
    },
    [history, user],
  )

  const handleSignOut = useCallback(() => {
    // Persist the account history, drop the session, and leave no expression,
    // result, memory or undo step for the next guest on this browser.
    writeStoredHistory(user, history)
    signOutUser()
    setSession({ user: null, history: readStoredHistory(null) })
    resetEditorState()
  }, [history, resetEditorState, user])

  useEffect(() => {
    writeStoredHistory(user, history)
  }, [history, user])

  useEffect(() => {
    try {
      window.localStorage.setItem(SCIENTIFIC_KEY, String(scientific))
    } catch {
      // Ignore: the toggle still works for this session.
    }
  }, [scientific])

  const handleClearHistory = useCallback(() => {
    setHistory([])
  }, [])

  const apply = useCallback((operation) => {
    setError('')
    setEditor((current) => {
      const next = operation(current.tree, current.cursor)
      return { tree: next.tree, cursor: next.cursor }
    })
  }, [])

  const placeCursor = useCallback((cursor) => {
    setError('')
    setEditor((current) => ({ tree: current.tree, cursor }))
  }, [])

  const clearAll = useCallback(() => {
    setEditor({ tree: ops.emptyTree(), cursor: ops.startCursor() })
    setResult(null)
    setError('')
  }, [])

  const handleEvaluate = useCallback(() => {
    if (editor.tree.length === 0) return

    try {
      const value = formatValue(evaluateTree(editor.tree))
      const text = toPlainText(editor.tree)
      setResult(value)
      setError('')
      setHistory((current) => {
        const latest = current[0]
        if (latest && latest.text === text && latest.result === value) {
          // Re-evaluating the same expression refreshes its tree, which also
          // gives entries saved before this version a chance to be restored.
          return [{ ...latest, tree: editor.tree }, ...current.slice(1)]
        }
        return [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
            text,
            result: value,
            // The plain text is for display; the tree is what makes the entry
            // editable again without losing fractions and exponents.
            tree: editor.tree,
            timestamp: new Date().toISOString(),
          },
          ...current,
        ].slice(0, HISTORY_LIMIT)
      })
    } catch {
      setResult(null)
      setError('Error')
    }
  }, [editor.tree])

  const handleMemory = useCallback(
    (action) => {
      if (action === 'MC') {
        setMemory(null)
        return
      }
      if (action === 'MR') {
        if (memory === null) return
        setResult(null)
        apply((tree, cursor) => ops.insertValue(tree, cursor, memory))
        return
      }
      if (action === 'M+') {
        if (result !== null) {
          setMemory(result)
          return
        }
        try {
          setMemory(formatValue(evaluateTree(editor.tree)))
        } catch {
          // Nothing valid to store yet.
        }
      }
    },
    [apply, editor.tree, memory, result],
  )

  const handleKey = useCallback(
    (token) => {
      if (token === 'M+' || token === 'MR' || token === 'MC') {
        handleMemory(token)
        return
      }

      setResult(null)

      switch (token) {
        case '+':
        case '-':
        case '*':
          apply((tree, cursor) => ops.insertOperator(tree, cursor, token))
          break
        case '/':
          apply((tree, cursor) => ops.wrapFraction(tree, cursor))
          break
        case '^':
          apply((tree, cursor) => ops.wrapPower(tree, cursor))
          break
        case '^2':
          apply((tree, cursor) => ops.wrapPower(tree, cursor, 2))
          break
        case 'π':
          apply((tree, cursor) => ops.insertConstant(tree, cursor, 'pi'))
          break
        case 'e':
          apply((tree, cursor) => ops.insertConstant(tree, cursor, 'e'))
          break
        case '√':
          apply((tree, cursor) => ops.insertRoot(tree, cursor))
          break
        case 'nthRoot':
          apply((tree, cursor) => ops.insertNthRoot(tree, cursor))
          break
        case 'abs':
          apply((tree, cursor) => ops.insertAbsolute(tree, cursor))
          break
        case '(':
          apply((tree, cursor) => ops.insertGroup(tree, cursor))
          break
        case ')':
          apply((tree, cursor) => ops.closeGroup(tree, cursor))
          break
        case '.':
          apply((tree, cursor) => ops.insertDecimal(tree, cursor))
          break
        case '=':
          handleEvaluate()
          break
        default:
          if (/^[0-9]$/.test(token)) apply((tree, cursor) => ops.insertDigit(tree, cursor, token))
      }
    },
    [apply, handleEvaluate, handleMemory],
  )

  const handleBackspace = useCallback(() => {
    setError('')
    setResult(null)
    apply((tree, cursor) => ops.deleteBackward(tree, cursor))
  }, [apply])

  const move = useCallback(
    (direction) => {
      setError('')
      apply((tree, cursor) => ops.moveCursor(tree, cursor, direction))
    },
    [apply],
  )

  const moveVertical = useCallback(
    (direction) => {
      setError('')
      apply((tree, cursor) => ops.moveVertical(tree, cursor, direction))
    },
    [apply],
  )

  const handleHistoryPick = useCallback(
    (item, mode = 'insert') => {
      if (mode === 'restore') {
        if (!Array.isArray(item.tree)) return
        setResult(null)
        apply(() => ({
          tree: item.tree,
          cursor: { path: [], index: item.tree.length },
        }))
      } else {
        setResult(null)
        apply((tree, cursor) => ops.insertValue(tree, cursor, item.result))
      }
      setHistoryOpen(false)
    },
    [apply],
  )

  useEffect(() => {
    const onKeyDown = (event) => {
      if (shouldIgnoreCalculatorKey(event.target)) return
      if (event.ctrlKey || event.metaKey || event.altKey) return
      const { key } = event
      const lowerKey = key.toLowerCase()

      if (/^[0-9]$/.test(key)) {
        handleKey(key)
      } else if (key === '.' || key === ',') {
        handleKey('.')
      } else if (key === '+' || key === '-' || key === '*' || key === '/' || key === '^') {
        handleKey(key)
      } else if (key === '(' || key === ')') {
        handleKey(key)
      } else if (lowerKey === 'e' || lowerKey === '\u0435' || event.code === 'KeyE') {
        // Latin e, Cyrillic е and the physical E key all insert Euler's number,
        // so the shortcut does not depend on the active keyboard layout.
        handleKey('e')
      } else if (key === 'ArrowRight') {
        event.preventDefault()
        move(1)
      } else if (key === 'ArrowLeft') {
        event.preventDefault()
        move(-1)
      } else if (key === 'ArrowUp') {
        event.preventDefault()
        moveVertical(-1)
      } else if (key === 'ArrowDown') {
        event.preventDefault()
        moveVertical(1)
      } else if (key === 'Enter' || key === '=') {
        event.preventDefault()
        handleEvaluate()
      } else if (key === 'Backspace') {
        event.preventDefault()
        handleBackspace()
      } else if (key === 'Escape' || lowerKey === 'c') {
        clearAll()
      } else {
        return
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [clearAll, handleBackspace, handleEvaluate, handleKey, move, moveVertical])

  // The main key handler deliberately ignores modified keys, so undo/redo get
  // their own listener for Ctrl/Cmd+Z, Ctrl/Cmd+Shift+Z and Ctrl+Y.
  useEffect(() => {
    const onKeyDown = (event) => {
      if (shouldIgnoreCalculatorKey(event.target)) return
      if (!(event.ctrlKey || event.metaKey) || event.altKey) return
      const key = event.key.toLowerCase()

      if (key === 'z') {
        event.preventDefault()
        if (event.shiftKey) handleRedo()
        else handleUndo()
      } else if (key === 'y') {
        event.preventDefault()
        handleRedo()
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [handleRedo, handleUndo])

  const label = `Expression: ${toPlainText(editor.tree)}`

  return (
    <Center mih="100vh" p="md">
      <Stack gap="sm" w="100%" maw={420}>
        <AuthControls
          user={user}
          onAuthenticated={handleAuthenticated}
          onSignOut={handleSignOut}
        />

        <Paper withBorder shadow="sm" radius="lg" p="md" w="100%">
          <Stack gap="sm">
            <Stack gap={2} align="center">
              <Title order={1} size="h4">
                Calculator
              </Title>
              <Text size="xs" c="dimmed">
                Type or click. Enter evaluates, arrows move, Esc clears.
              </Text>
            </Stack>

            <Display
              tree={editor.tree}
              cursor={editor.cursor}
              onPlaceCursor={placeCursor}
              label={label}
              result={result}
              preview={preview}
              error={error}
              memorySet={memory !== null}
            />

            <EditControls
              canUndo={canUndo}
              canRedo={canRedo}
              onUndo={handleUndo}
              onRedo={handleRedo}
            />

            <Keypad
              onKey={handleKey}
              onEquals={handleEvaluate}
              onClear={clearAll}
              onBackspace={handleBackspace}
              onToggleScientific={() => setScientific((value) => !value)}
              scientific={scientific}
            />

            <HistoryPanel
              open={historyOpen}
              items={history}
              onToggle={() => setHistoryOpen((value) => !value)}
              onPick={handleHistoryPick}
              onClear={handleClearHistory}
            />
          </Stack>
        </Paper>
      </Stack>
    </Center>
  )
}
