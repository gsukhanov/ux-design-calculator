import { useCallback, useReducer } from 'react'

// Undo/redo stores snapshots of the editor (tree + cursor). Cursor-only moves are
// applied without touching the stacks, so "Undo" always reverts the last change
// to the expression itself. The stacks are bounded so a long session cannot grow
// without limit.
export const UNDO_LIMIT = 100

const createState = (editor) => ({ editor, past: [], future: [] })

function treeChanged(previous, next) {
  if (previous.tree === next.tree) return false
  // Clearing an already empty expression still creates a fresh empty array.
  // That is not an edit worth undoing.
  return !(previous.tree.length === 0 && next.tree.length === 0)
}

export function editorHistoryReducer(state, action) {
  switch (action.type) {
    case 'set': {
      const next =
        typeof action.updater === 'function' ? action.updater(state.editor) : action.updater
      if (next === state.editor) return state

      if (!treeChanged(state.editor, next)) {
        return { ...state, editor: next }
      }

      return {
        editor: next,
        past: [...state.past, state.editor].slice(-UNDO_LIMIT),
        future: [],
      }
    }

    case 'undo': {
      if (state.past.length === 0) return state
      const previous = state.past[state.past.length - 1]
      return {
        editor: previous,
        past: state.past.slice(0, -1),
        future: [state.editor, ...state.future].slice(0, UNDO_LIMIT),
      }
    }

    case 'redo': {
      if (state.future.length === 0) return state
      const [next, ...rest] = state.future
      return {
        editor: next,
        past: [...state.past, state.editor].slice(-UNDO_LIMIT),
        future: rest,
      }
    }

    case 'reset':
      return createState(action.editor)

    default:
      return state
  }
}

export function useUndoableEditor(initialEditor) {
  const [state, dispatch] = useReducer(editorHistoryReducer, initialEditor, createState)

  const setEditor = useCallback((updater) => dispatch({ type: 'set', updater }), [])
  const undo = useCallback(() => dispatch({ type: 'undo' }), [])
  const redo = useCallback(() => dispatch({ type: 'redo' }), [])
  const reset = useCallback((editor) => dispatch({ type: 'reset', editor }), [])

  return {
    editor: state.editor,
    setEditor,
    undo,
    redo,
    reset,
    canUndo: state.past.length > 0,
    canRedo: state.future.length > 0,
  }
}
