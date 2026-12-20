import React, { useMemo } from 'react'
import katex from 'katex'
import { Group, Paper, Stack, Text } from '@mantine/core'
import ExpressionEditor from './ExpressionEditor'
import { toLatexResult } from '../lib/format.js'

const KATEX_OPTIONS = { throwOnError: false, strict: 'ignore', output: 'html' }

export default function Display({ tree, cursor, onPlaceCursor, label, result, error, memorySet }) {
  // The answer is typeset too, so scientific notation reads as a power of ten
  // rather than as "1.245e-12".
  const resultHtml = useMemo(() => {
    if (result === null) return ''
    return katex.renderToString(`= ${toLatexResult(result)}`, KATEX_OPTIONS)
  }, [result])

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
            <span
              className="result-value"
              /* KaTeX output for a short numeric string */
              dangerouslySetInnerHTML={{ __html: resultHtml }}
            />
          ) : null}
        </Group>
      </Stack>
    </Paper>
  )
}
