import React from 'react'
import { Button, Group } from '@mantine/core'

// Secondary actions sit under the expression instead of in the keypad: they act
// on the expression as a whole, not on the cursor position.
export default function EditControls({ canUndo, canRedo, onUndo, onRedo }) {
  return (
    <Group justify="flex-end" gap="xs">
      <Button
        variant="subtle"
        color="gray"
        size="xs"
        onClick={onUndo}
        disabled={!canUndo}
        title="Undo (Ctrl+Z)"
        aria-label="Undo"
      >
        Undo
      </Button>
      <Button
        variant="subtle"
        color="gray"
        size="xs"
        onClick={onRedo}
        disabled={!canRedo}
        title="Redo (Ctrl+Shift+Z)"
        aria-label="Redo"
      >
        Redo
      </Button>
    </Group>
  )
}
