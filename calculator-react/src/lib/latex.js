// Tree -> LaTeX, for KaTeX rendering.
//
// Every node and every empty slot is wrapped in an `\htmlClass` span so the
// editor can map a click back to a cursor position. The cursor itself is
// rendered as a zero-width span with a blinking border.

import { samePath } from './tree.js'

const CARET = '\\htmlClass{dsh-caret}{\\,}'

export function serialize(tree, cursor) {
  const targets = []

  const rowLatex = (row, path) => {
    const parts = []
    for (let index = 0; index <= row.length; index += 1) {
      if (samePath(path, cursor.path) && index === cursor.index) parts.push(CARET)
      if (index < row.length) parts.push(nodeLatex(row[index], path, index))
    }
    return parts.join(' ')
  }

  const rowOrPlaceholder = (row, path) => {
    if (row.length > 0) return rowLatex(row, path)

    const active = samePath(path, cursor.path)
    const slot = targets.push({ path, index: 0, kind: 'empty' }) - 1

    // The slot the cursor is in is drawn as the caret itself, not as an empty
    // box that then has to be restyled into a caret. That keeps the empty state
    // and the typed state visually identical, and needs no extra CSS rule.
    if (active) return `\\htmlClass{dsh-t${slot} dsh-caret}{\\,}`

    return `\\htmlClass{dsh-t${slot} dsh-empty}{\\phantom{0}}`
  }

  const nodeLatex = (node, path, index) => {
    const target = targets.push({ path, index, kind: 'node' }) - 1
    const child = (field) => rowOrPlaceholder(node[field], [...path, { field, index }])

    let inner
    switch (node.type) {
      case 'number':
        inner = node.value === '' ? '\\phantom{0}' : node.value
        break
      case 'constant':
        inner = node.name === 'pi' ? '\\pi' : node.name === 'e' ? 'e' : '\\text{?}'
        break
      case 'op':
        inner = node.op === '*' ? '\\cdot' : node.op
        break
      case 'fraction':
        inner = `\\frac{${child('numerator')}}{${child('denominator')}}`
        break
      case 'power':
        inner = `{${child('base')}}^{${child('exponent')}}`
        break
      case 'root':
        inner = `\\sqrt{${child('radicand')}}`
        break
      case 'nthRoot':
        inner = `\\sqrt[${child('index')}]{${child('radicand')}}`
        break
      case 'absolute':
        inner = `\\left|${child('content')}\\right|`
        break
      case 'group':
        inner = `\\left(${child('content')}\\right)`
        break
      default:
        inner = '\\text{?}'
    }

    return `\\htmlClass{dsh-t${target}}{${inner}}`
  }

  let latex
  if (tree.length === 0) {
    const slot = targets.push({ path: [], index: 0, kind: 'empty' }) - 1
    latex = `\\htmlClass{dsh-t${slot} dsh-caret}{\\,}`
  } else {
    latex = rowLatex(tree, [])
  }

  return { latex, targets }
}
