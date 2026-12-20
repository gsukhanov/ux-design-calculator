import React from 'react'
import { Badge, Button, Collapse, Group, Paper, ScrollArea, Stack, Text, UnstyledButton } from '@mantine/core'

export default function HistoryPanel({ open, items, onToggle, onPick, onClear }) {
  return (
    <Paper withBorder radius="md" style={{ overflow: 'hidden' }}>
      <Group gap="xs" wrap="nowrap" pr={items.length > 0 ? 'xs' : 0}>
        <UnstyledButton
          onClick={onToggle}
          aria-expanded={open}
          aria-controls="history-list"
          px="sm"
          py="xs"
          style={{ flex: 1, minWidth: 0 }}
        >
          <Group gap="xs" wrap="nowrap">
            <Text size="sm" c="dimmed">
              History
            </Text>
            <Badge size="xs" variant="default">
              {items.length}
            </Badge>
            <Text size="sm" c="dimmed" ml="auto" aria-hidden="true">
              {open ? '▾' : '▸'}
            </Text>
          </Group>
        </UnstyledButton>
        {items.length > 0 && (
          <Button
            variant="subtle"
            color="red"
            size="compact-xs"
            onClick={onClear}
            aria-label="Clear history"
          >
            Clear
          </Button>
        )}
      </Group>

      <Collapse expanded={open}>
        <div id="history-list">
          {items.length > 0 && (
            <Text size="xs" c="dimmed" px="sm" pb="xs">
              {items.some((item) => Array.isArray(item.tree))
                ? 'Click an expression to edit it, or a result to insert it.'
                : 'Click a result to insert it.'}
            </Text>
          )}
          {items.length === 0 ? (
            <Text size="xs" c="dimmed" px="sm" pb="sm">
              Nothing yet.
            </Text>
          ) : (
            <ScrollArea.Autosize mah={170} px="sm" pb="sm">
              <Stack gap={4}>
                {items.map((item) => {
                  const text = item.text ?? item.expression ?? ''
                  const canRestore = Array.isArray(item.tree)
                  return (
                    <Group
                      key={item.id}
                      justify="space-between"
                      gap="sm"
                      wrap="nowrap"
                      px="xs"
                      py={6}
                      bg="var(--mantine-color-default-hover)"
                      style={{ borderRadius: 'var(--mantine-radius-sm)' }}
                    >
                      {canRestore ? (
                        <UnstyledButton
                          onClick={() => onPick(item, 'restore')}
                          className="history-action"
                          title="Edit this expression"
                          aria-label={`Edit the expression ${text}`}
                          style={{ flex: 1, minWidth: 0, textAlign: 'left' }}
                        >
                          <Text size="xs" c="dimmed" truncate>
                            {text}
                          </Text>
                        </UnstyledButton>
                      ) : (
                        <Text size="xs" c="dimmed" truncate style={{ flex: 1, minWidth: 0 }}>
                          {text}
                        </Text>
                      )}
                      <UnstyledButton
                        onClick={() => onPick(item)}
                        className="history-action"
                        title="Insert this answer"
                        aria-label={`Insert the answer ${item.result} into the expression`}
                        style={{ flexShrink: 0 }}
                      >
                        <Text size="xs" fw={600}>
                          {item.result}
                        </Text>
                      </UnstyledButton>
                    </Group>
                  )
                })}
              </Stack>
            </ScrollArea.Autosize>
          )}
        </div>
      </Collapse>
    </Paper>
  )
}
