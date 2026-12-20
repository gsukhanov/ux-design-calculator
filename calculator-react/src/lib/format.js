// Plain-text rendering of the tree, used for history rows and the screen-reader
// label. Deliberately not the source of truth - the tree is.

export function toPlainText(tree) {
  return rowText(tree)
}

// Typeset form of a result. Very large or very small values become scientific
// notation rendered through KaTeX, e.g. 1.245 \times 10^{-12}, instead of
// printing the language's "1.245e-12".
const LARGE = 1e9
const SMALL = 1e-6

export function toLatexResult(value) {
  const magnitude = Math.abs(value)
  const scientific = magnitude !== 0 && (magnitude >= LARGE || magnitude < SMALL)
  if (!scientific) return String(value)

  let exponent = Math.floor(Math.log10(magnitude))
  let mantissa = Number.parseFloat((value / 10 ** exponent).toPrecision(6))

  // Rounding can push the mantissa to 10, which belongs in the exponent.
  if (Math.abs(mantissa) >= 10) {
    mantissa = Number.parseFloat((mantissa / 10).toPrecision(6))
    exponent += 1
  }

  return `${mantissa} \\times 10^{${exponent}}`
}

function rowText(row) {
  return row.map(nodeText).join('')
}

// A row containing operators needs brackets when it is nested, otherwise the
// text reads ambiguously: 3/(4+1) must not print as 3/4+1.
const wrapRow = (row) => (row.some((node) => node.type === 'op') ? `(${rowText(row)})` : rowText(row))

function nodeText(node) {
  switch (node.type) {
    case 'number':
      return node.value === '' ? '▢' : node.value
    case 'constant':
      return node.name === 'pi' ? 'π' : node.name === 'e' ? 'e' : '?'
    case 'op':
      return node.op
    case 'fraction':
      return `(${wrapRow(node.numerator)}/${wrapRow(node.denominator)})`
    case 'power':
      return `${wrapRow(node.base)}^(${wrapRow(node.exponent)})`
    case 'root':
      return `√(${rowText(node.radicand)})`
    case 'nthRoot':
      return `√[${rowText(node.index)}](${rowText(node.radicand)})`
    case 'absolute':
      return `|${rowText(node.content)}|`
    case 'group':
      return `(${rowText(node.content)})`
    default:
      return '?'
  }
}
