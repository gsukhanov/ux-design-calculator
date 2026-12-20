// Expression model for the structured editor.
//
// A tree is a ROW: an array of nodes. Nodes are numbers, infix operator tokens,
// or structures (fraction, power, root, group) whose children are themselves
// ROWS. Because structures hold rows, `1` -> `/` -> `3` builds a real fraction
// rather than a slash character.
//
// The cursor is { path, index }:
//   path  — array of { field, index } steps describing which nested row we are in
//   index — insertion point within that row (0 .. row.length)
//
// Everything here is immutable: functions return { tree, cursor } and never
// mutate their inputs.

let idCounter = 0
const nextId = () => `n${(idCounter += 1)}`

export class TreeError extends Error {}

export const numberNode = (value = '') => ({ id: nextId(), type: 'number', value })
export const constantNode = (name) => ({ id: nextId(), type: 'constant', name })
export const opNode = (op) => ({ id: nextId(), type: 'op', op })
export const fractionNode = (numerator = [], denominator = []) => ({
  id: nextId(),
  type: 'fraction',
  numerator,
  denominator,
})
export const powerNode = (base = [], exponent = []) => ({
  id: nextId(),
  type: 'power',
  base,
  exponent,
})
export const rootNode = (radicand = []) => ({ id: nextId(), type: 'root', radicand })
export const nthRootNode = (index = [], radicand = []) => ({
  id: nextId(),
  type: 'nthRoot',
  index,
  radicand,
})
export const absoluteNode = (content = []) => ({ id: nextId(), type: 'absolute', content })
export const groupNode = (content = []) => ({ id: nextId(), type: 'group', content })

// Which child rows a structure has, in visual order.
export const FIELDS = {
  fraction: ['numerator', 'denominator'],
  power: ['base', 'exponent'],
  root: ['radicand'],
  nthRoot: ['index', 'radicand'],
  absolute: ['content'],
  group: ['content'],
}

export const emptyTree = () => []
export const startCursor = () => ({ path: [], index: 0 })

export function samePath(a, b) {
  if (a.length !== b.length) return false
  return a.every((step, i) => step.field === b[i].field && step.index === b[i].index)
}

// ---------------------------------------------------------------- row access

export function getRow(tree, path) {
  let row = tree
  for (const step of path) {
    const node = row[step.index]
    if (!node || !(step.field in node)) throw new TreeError('bad cursor path')
    row = node[step.field]
  }
  return row
}

function setRow(tree, path, updater) {
  if (path.length === 0) return updater(tree)
  const [step, ...rest] = path
  const next = tree.slice()
  const node = next[step.index]
  next[step.index] = { ...node, [step.field]: setRow(node[step.field], rest, updater) }
  return next
}

const replaceAt = (row, index, node) => [...row.slice(0, index), node, ...row.slice(index + 1)]

// ---------------------------------------------------------------- insertion

export function insertDigit(tree, cursor, digit) {
  const row = getRow(tree, cursor.path)
  const previous = row[cursor.index - 1]

  if (previous && previous.type === 'number') {
    const merged = { ...previous, value: previous.value + digit }
    return { tree: setRow(tree, cursor.path, (r) => replaceAt(r, cursor.index - 1, merged)), cursor }
  }

  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), numberNode(digit), ...r.slice(cursor.index)]),
    cursor: { ...cursor, index: cursor.index + 1 },
  }
}

export function insertDecimal(tree, cursor) {
  const row = getRow(tree, cursor.path)
  const previous = row[cursor.index - 1]

  if (previous && previous.type === 'number') {
    if (previous.value.includes('.')) return { tree, cursor }
    const merged = { ...previous, value: `${previous.value || '0'}.` }
    return { tree: setRow(tree, cursor.path, (r) => replaceAt(r, cursor.index - 1, merged)), cursor }
  }

  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), numberNode('0.'), ...r.slice(cursor.index)]),
    cursor: { ...cursor, index: cursor.index + 1 },
  }
}

// Inserts a whole value (memory recall, history answer) as its own number node.
// Next to an existing operand it is joined by an explicit multiply, so recalling
// 12 while "5" is on screen gives 5*12 rather than 512.
export function insertValue(tree, cursor, value) {
  const text = String(value)
  const row = getRow(tree, cursor.path)
  const previous = row[cursor.index - 1]
  const needsMultiply = Boolean(previous) && previous.type !== 'op'
  const nodes = needsMultiply ? [opNode('*'), numberNode(text)] : [numberNode(text)]

  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), ...nodes, ...r.slice(cursor.index)]),
    cursor: { ...cursor, index: cursor.index + nodes.length },
  }
}

// Constants are atoms like digits, but they never merge with a neighbouring
// number. Adjacent operands are multiplied implicitly by the evaluator, as they
// already are for roots and groups ("2pi").
export function insertConstant(tree, cursor, name) {
  const node = constantNode(name)
  return {
    tree: setRow(tree, cursor.path, (r) => [
      ...r.slice(0, cursor.index),
      node,
      ...r.slice(cursor.index),
    ]),
    cursor: { ...cursor, index: cursor.index + 1 },
  }
}

export function insertOperator(tree, cursor, op) {
  const row = getRow(tree, cursor.path)
  const previous = row[cursor.index - 1]
  const atStart = cursor.index === 0
  const previousIsOp = Boolean(previous) && previous.type === 'op'

  // A minus directly after another operator (or at the start of a row) starts a
  // negation, so it must be inserted rather than merged. Any other operator
  // replaces the dangling one instead of stacking up.
  if ((atStart || previousIsOp) && op !== '-') {
    if (!previousIsOp) return { tree, cursor }
    return { tree: setRow(tree, cursor.path, (r) => replaceAt(r, cursor.index - 1, opNode(op))), cursor }
  }

  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), opNode(op), ...r.slice(cursor.index)]),
    cursor: { ...cursor, index: cursor.index + 1 },
  }
}

// ---------------------------------------------------------------- structures

// `/` turns the value to the left of the cursor into the numerator and puts the
// cursor in the (empty) denominator, so typing continues "inside" the fraction
// until the user leaves it with an arrow key or a click.
export function wrapFraction(tree, cursor) {
  const row = getRow(tree, cursor.path)
  const previous = row[cursor.index - 1]
  const canWrap = previous && previous.type !== 'op'

  if (canWrap) {
    const node = fractionNode([previous], [])
    return {
      tree: setRow(tree, cursor.path, (r) => replaceAt(r, cursor.index - 1, node)),
      cursor: { path: [...cursor.path, { field: 'denominator', index: cursor.index - 1 }], index: 0 },
    }
  }

  const node = fractionNode([], [])
  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), node, ...r.slice(cursor.index)]),
    cursor: { path: [...cursor.path, { field: 'numerator', index: cursor.index }], index: 0 },
  }
}

// `^` wraps the value to the left as the base and focuses the empty exponent.
// With `fixedExponent` (the x² key) the exponent is pre-filled and the cursor
// stays after the power, which is what "square this" means.
export function wrapPower(tree, cursor, fixedExponent = null) {
  const row = getRow(tree, cursor.path)
  const previous = row[cursor.index - 1]
  const canWrap = previous && previous.type !== 'op'
  const exponent = fixedExponent === null ? [] : [numberNode(String(fixedExponent))]

  if (canWrap) {
    const node = powerNode([previous], exponent)
    const baseIndex = cursor.index - 1
    return {
      tree: setRow(tree, cursor.path, (r) => replaceAt(r, baseIndex, node)),
      cursor:
        fixedExponent === null
          ? { path: [...cursor.path, { field: 'exponent', index: baseIndex }], index: 0 }
          : { ...cursor, index: baseIndex + 1 },
    }
  }

  const node = powerNode([], exponent)
  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), node, ...r.slice(cursor.index)]),
    cursor:
      fixedExponent === null
        ? { path: [...cursor.path, { field: 'base', index: cursor.index }], index: 0 }
        : { ...cursor, index: cursor.index + 1 },
  }
}

export function insertRoot(tree, cursor) {
  const node = rootNode([])
  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), node, ...r.slice(cursor.index)]),
    cursor: { path: [...cursor.path, { field: 'radicand', index: cursor.index }], index: 0 },
  }
}

// The nth root has two rows: the degree and the radicand. If there is a value
// directly to the left, it becomes the degree and typing continues in the
// radicand, like `/` and `^` do for their first rows. Otherwise the new degree
// slot is focused first.
export function insertNthRoot(tree, cursor) {
  const row = getRow(tree, cursor.path)
  const previous = row[cursor.index - 1]
  const canWrap = previous && previous.type !== 'op'

  if (canWrap) {
    const node = nthRootNode([previous], [])
    const rootIndex = cursor.index - 1
    return {
      tree: setRow(tree, cursor.path, (r) => replaceAt(r, rootIndex, node)),
      cursor: { path: [...cursor.path, { field: 'radicand', index: rootIndex }], index: 0 },
    }
  }

  const node = nthRootNode([], [])
  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), node, ...r.slice(cursor.index)]),
    cursor: { path: [...cursor.path, { field: 'index', index: cursor.index }], index: 0 },
  }
}

export function insertGroup(tree, cursor) {
  const node = groupNode([])
  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), node, ...r.slice(cursor.index)]),
    cursor: { path: [...cursor.path, { field: 'content', index: cursor.index }], index: 0 },
  }
}

// Absolute value is a one-row structure, like a group with different delimiters.
export function insertAbsolute(tree, cursor) {
  const node = absoluteNode([])
  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index), node, ...r.slice(cursor.index)]),
    cursor: { path: [...cursor.path, { field: 'content', index: cursor.index }], index: 0 },
  }
}

// `)` leaves the innermost group; harmless when not inside one.
export function closeGroup(tree, cursor) {
  const last = cursor.path[cursor.path.length - 1]
  if (last && last.field === 'content') {
    return { tree, cursor: { path: cursor.path.slice(0, -1), index: last.index + 1 } }
  }
  return { tree, cursor }
}

// ---------------------------------------------------------------- deletion

export function deleteBackward(tree, cursor) {
  const row = getRow(tree, cursor.path)

  // At the start of a nested row there is nothing to delete inside it: either
  // step out of the structure, or collapse/delete the structure when its row is
  // empty. Collapsing keeps the user's data: an empty denominator turns the
  // fraction back into its numerator instead of losing it.
  if (cursor.index === 0) {
    if (cursor.path.length === 0) return { tree, cursor }

    const parentPath = cursor.path.slice(0, -1)
    const parentStep = cursor.path[cursor.path.length - 1]

    if (row.length > 0) {
      return { tree, cursor: { path: parentPath, index: parentStep.index } }
    }

    const parentRow = getRow(tree, parentPath)
    const node = parentRow[parentStep.index]
    const replacement = collapseStructure(node)

    if (replacement) {
      return {
        tree: setRow(tree, parentPath, (r) => [
          ...r.slice(0, parentStep.index),
          ...replacement,
          ...r.slice(parentStep.index + 1),
        ]),
        cursor: { path: parentPath, index: parentStep.index + replacement.length },
      }
    }

    return {
      tree: setRow(tree, parentPath, (r) => [...r.slice(0, parentStep.index), ...r.slice(parentStep.index + 1)]),
      cursor: { path: parentPath, index: parentStep.index },
    }
  }

  const previous = row[cursor.index - 1]

  if (previous.type === 'number' && previous.value.length > 1) {
    const merged = { ...previous, value: previous.value.slice(0, -1) }
    return { tree: setRow(tree, cursor.path, (r) => replaceAt(r, cursor.index - 1, merged)), cursor }
  }

  // A structure is deleted as a whole, which is what removes a fraction with an
  // empty denominator instead of leaving a broken shell behind.
  return {
    tree: setRow(tree, cursor.path, (r) => [...r.slice(0, cursor.index - 1), ...r.slice(cursor.index)]),
    cursor: { ...cursor, index: cursor.index - 1 },
  }
}

// What is left of a structure whose edited row became empty. Returning nodes
// means "replace the structure with these"; returning null means "delete it".
function collapseStructure(node) {
  if (!node) return null
  if (node.type === 'fraction' && node.denominator.length === 0 && node.numerator.length > 0) {
    return node.numerator
  }
  if (node.type === 'power' && node.exponent.length === 0 && node.base.length > 0) {
    return node.base
  }
  return null
}

// ---------------------------------------------------------------- navigation

// Every place the cursor can be, in visual order: before item 0, inside item 0,
// after item 0 (= before item 1), and so on.
export function listPositions(tree) {
  const out = []

  const walkRow = (row, path) => {
    for (let index = 0; index <= row.length; index += 1) {
      out.push({ path, index })
      if (index < row.length) walkNode(row[index], path, index)
    }
  }

  const walkNode = (node, path, index) => {
    const fields = FIELDS[node.type]
    if (!fields) return
    for (const field of fields) {
      walkRow(node[field], [...path, { field, index }])
    }
  }

  walkRow(tree, [])
  return out
}

export function moveCursor(tree, cursor, direction) {
  const positions = listPositions(tree)
  const current = positions.findIndex((p) => samePath(p.path, cursor.path) && p.index === cursor.index)
  if (current === -1) return { tree, cursor }

  const next = positions[current + direction]
  if (!next) return { tree, cursor }
  return { tree, cursor: next }
}

// Which rows sit above and below each other inside a structure. Power is listed
// exponent-first because the exponent is the upper row.
const VERTICAL_PAIRS = {
  fraction: ['numerator', 'denominator'],
  power: ['exponent', 'base'],
  nthRoot: ['index', 'radicand'],
}

// Arrow up/down moves between the two rows of the structure the cursor is in:
// numerator <-> denominator, exponent <-> base. The horizontal position is kept
// proportionally, so a cursor at the end of a long numerator lands at the end of
// the denominator.
export function moveVertical(tree, cursor, direction) {
  const step = cursor.path[cursor.path.length - 1]
  if (!step) return { tree, cursor }

  const parentRow = getRow(tree, cursor.path.slice(0, -1))
  const node = parentRow[step.index]
  const pair = node && VERTICAL_PAIRS[node.type]
  if (!pair) return { tree, cursor }

  const [upperField, lowerField] = pair
  const targetField = direction < 0 ? upperField : lowerField
  if (targetField === step.field) return { tree, cursor }

  const currentRow = getRow(tree, cursor.path)
  const ratio = currentRow.length === 0 ? 0 : cursor.index / currentRow.length
  const targetRow = node[targetField]

  return {
    tree,
    cursor: {
      path: [...cursor.path.slice(0, -1), { field: targetField, index: step.index }],
      index: Math.round(ratio * targetRow.length),
    },
  }
}

// Cursor for a click: before or after a node's own position.
export function cursorForNodeClick(path, index, side) {
  return { path, index: side === 'after' ? index + 1 : index }
}

export function cursorForEmptyRow(path) {
  return { path, index: 0 }
}

// ---------------------------------------------------------------- inspection

export function isEmptyTree(tree) {
  return tree.length === 0
}
