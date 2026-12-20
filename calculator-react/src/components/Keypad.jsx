import React from 'react'
import { Button, Collapse, Group, SegmentedControl, SimpleGrid, Stack } from '@mantine/core'

// One grid cell. A calculator needs uniform, large targets, so every key is the
// same Button with only variant/colour/weight differing.
function Key({ children, onClick, variant = 'default', color, span, label, style, ...rest }) {
  const mergedStyle = { ...style }
  if (span) mergedStyle.gridColumn = `span ${span}`

  return (
    <Button
      variant={variant}
      color={color}
      radius="md"
      h={48}
      px={0}
      onClick={onClick}
      aria-label={label}
      {...rest}
      style={mergedStyle}
    >
      {children}
    </Button>
  )
}

function DigitKey({ digit, onKey }) {
  return (
    <Key fw={600} onClick={() => onKey(digit)}>
      {digit}
    </Key>
  )
}

export default function Keypad({
  onKey,
  onEquals,
  onClear,
  onBackspace,
  onToggleScientific,
  scientific,
}) {
  return (
    <Stack gap="xs">
      <SegmentedControl
        fullWidth
        size="sm"
        color="blue"
        value={scientific ? 'scientific' : 'basic'}
        onChange={(value) => {
          const next = value === 'scientific'
          if (next !== scientific) onToggleScientific()
        }}
        data={[
          { label: 'Basic', value: 'basic' },
          { label: 'Scientific', value: 'scientific' },
        ]}
      />

      <Group gap="xs" grow>
        <Key variant="light" color="gray" size="xs" h={32} onClick={() => onKey('M+')} label="memory add">
          M+
        </Key>
        <Key variant="light" color="gray" size="xs" h={32} onClick={() => onKey('MR')} label="memory recall">
          MR
        </Key>
        <Key variant="light" color="gray" size="xs" h={32} onClick={() => onKey('MC')} label="memory clear">
          MC
        </Key>
      </Group>

      {/* Scientific keys use their own colour so the row reads as a separate
          toolbox rather than more of the same operators. */}
      <Collapse expanded={scientific}>
        <SimpleGrid cols={3} spacing="xs" mt="xs">
          <Key variant="light" color="teal" onClick={() => onKey('π')} label="pi constant">
            π
          </Key>
          <Key variant="light" color="teal" onClick={() => onKey('√')} label="square root">
            √
          </Key>
          <Key variant="light" color="teal" onClick={() => onKey('^2')} label="square">
            x²
          </Key>
          <Key variant="light" color="teal" onClick={() => onKey('e')} label="Euler's number" title="Insert e (keyboard: E)">
            e
          </Key>
          <Key variant="light" color="teal" onClick={() => onKey('nthRoot')} label="nth root">
            ⁿ√
          </Key>
          <Key variant="light" color="teal" onClick={() => onKey('^')} label="power">
            xⁿ
          </Key>
          <Key variant="light" color="teal" onClick={() => onKey('abs')} label="absolute value">
            |x|
          </Key>
          <Key variant="light" color="teal" onClick={() => onKey('(')} label="open bracket">
            (
          </Key>
          <Key variant="light" color="teal" onClick={() => onKey(')')} label="close bracket">
            )
          </Key>
        </SimpleGrid>
      </Collapse>

      <SimpleGrid cols={4} spacing="xs">
        <Key variant="light" color="red" onClick={onClear} label="clear">
          C
        </Key>
        <Key onClick={onBackspace} label="delete last key">
          DEL
        </Key>
        <Key variant="light" color="blue" onClick={() => onKey('/')} label="divide">
          ÷
        </Key>
        <Key variant="light" color="blue" onClick={() => onKey('*')} label="multiply">
          ×
        </Key>

        <DigitKey digit="7" onKey={onKey} />
        <DigitKey digit="8" onKey={onKey} />
        <DigitKey digit="9" onKey={onKey} />
        <Key variant="light" color="blue" onClick={() => onKey('-')} label="minus">
          −
        </Key>

        <DigitKey digit="4" onKey={onKey} />
        <DigitKey digit="5" onKey={onKey} />
        <DigitKey digit="6" onKey={onKey} />
        <Key variant="light" color="blue" onClick={() => onKey('+')} label="plus">
          +
        </Key>

        <DigitKey digit="1" onKey={onKey} />
        <DigitKey digit="2" onKey={onKey} />
        <DigitKey digit="3" onKey={onKey} />
        {/* Tall equals closes the grid: it fills the right column of both the
            "1 2 3" row and the "0 ." row, so no empty cell is left over. */}
        <Key
          variant="filled"
          color="blue"
          onClick={onEquals}
          label="equals"
          h="100%"
          style={{ gridRow: 'span 2' }}
        >
          =
        </Key>

        <Key span={2} fw={600} onClick={() => onKey('0')}>
          0
        </Key>
        <Key fw={600} onClick={() => onKey('.')} label="decimal point">
          .
        </Key>
      </SimpleGrid>
    </Stack>
  )
}
