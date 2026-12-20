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
          {items.length === 0 ? (
            <Text size="xs" c="dimmed" px="sm" pb="sm">
              Nothing yet.
            </Text>
          ) : (
            <ScrollArea.Autosize mah={170} px="sm" pb="sm">
              <Stack gap={4}>
                {items.map((item) => (
                  <UnstyledButton
                    key={item.id}
                    onClick={() => onPick(item)}
                    title="Use this answer"
                    aria-label={`Use the answer ${item.result} from ${item.text ?? item.expression ?? 'a previous calculation'}`}
                  >
                    <Group
                      justify="space-between"
                      gap="sm"
                      wrap="nowrap"
                      px="xs"
                      py={6}
                      bg="var(--mantine-color-default-hover)"
                      style={{ borderRadius: 'var(--mantine-radius-sm)' }}
                    >
                      <Text size="xs" c="dimmed" truncate>
                        {item.text ?? item.expression ?? ''}
                      </Text>
                      <Text size="xs" fw={600}>
                        {item.result}
                      </Text>
                    </Group>
                  </UnstyledButton>
                ))}
              </Stack>
            </ScrollArea.Autosize>
          )}
        </div>
      </Collapse>
    </Paper>
  )
}
