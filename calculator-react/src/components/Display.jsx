import React, { useMemo } from 'react'
import katex from 'katex'
import { Button, Group, Paper, Stack, Text } from '@mantine/core'
import { useClipboard } from '@mantine/hooks'
import ExpressionEditor from './ExpressionEditor'
import { toLatexResult } from '../lib/format.js'

const KATEX_OPTIONS = { throwOnError: false, strict: 'ignore', output: 'html' }

// A separate component per result: when the answer changes, React remounts it,
// so a previous "Copied" confirmation cannot leak onto the next answer.
function CopyResultButton({ value }) {
  const { copy, copied, error } = useClipboard({ timeout: 1500 })
  const label = error ? 'Copy failed' : copied ? 'Copied' : 'Copy'

  return (
    <Button
      variant="subtle"
      color={error ? 'red' : 'gray'}
      size="compact-xs"
      onClick={() => copy(value)}
      title={error ? 'Copy failed, try again' : copied ? 'Result copied' : 'Copy result'}
      aria-label={error ? 'Copy failed, try again' : copied ? 'Result copied' : 'Copy result'}
      aria-live="polite"
    >
      {label}
    </Button>
  )
}

export default function Display({
  tree,
  cursor,
  onPlaceCursor,
  label,
  result,
  preview,
  error,
  memorySet,
}) {
  // The answer is typeset too, so scientific notation reads as a power of ten
  // rather than as "1.245e-12". The approximation sign marks a preview: only
  // Enter commits the answer, adds history and offers Copy.
  const resultHtml = useMemo(() => {
    if (result === null) return ''
    return katex.renderToString(`= ${toLatexResult(result)}`, KATEX_OPTIONS)
  }, [result])
  const previewHtml = useMemo(() => {
    if (preview === null) return ''
    return katex.renderToString(`\\approx ${toLatexResult(preview)}`, KATEX_OPTIONS)
  }, [preview])

  return (
    <Paper withBorder radius="md" p="sm">
      <Stack gap={4}>
        <ExpressionEditor
          tree={tree}
          cursor={cursor}
          onPlaceCursor={onPlaceCursor}
          label={label}
        />

        <Group justify="space-between" wrap="nowrap" gap="sm" h={22}>
          <Text size="xs" fw={700} c={memorySet ? 'blue' : 'gray.4'}>
            M
          </Text>
          {error ? (
            <Text size="sm" c="red" ta="right">
              Error
            </Text>
          ) : resultHtml ? (
            <Group gap={4} wrap="nowrap" justify="flex-end">
              <span
                className="result-value"
                /* KaTeX output for a short numeric string */
                dangerouslySetInnerHTML={{ __html: resultHtml }}
              />
              <CopyResultButton key={result} value={String(result)} />
            </Group>
          ) : previewHtml ? (
            <span
              className="result-value"
              /* KaTeX output for the provisional answer */
              dangerouslySetInnerHTML={{ __html: previewHtml }}
            />
          ) : null}
        </Group>
      </Stack>
    </Paper>
  )
}
