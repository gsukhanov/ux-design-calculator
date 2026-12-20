// Numeric evaluation of the expression tree.
//
// Precedence comes from the structure for fractions, powers, roots and groups;
// within a row it comes from the classic product-over-sum rule, because a row is
// a linear list of operands and + - * tokens.

export class CalcError extends Error {}

export function evaluateTree(tree) {
  if (tree.length === 0) throw new CalcError('Empty expression')
  return evaluateRow(tree)
}

function evaluateRow(row) {
  if (row.length === 0) throw new CalcError('Empty slot')

  let index = 0

  const parseFactor = () => {
    const token = row[index]
    if (token && token.type === 'op') {
      if (token.op === '-') {
        index += 1
        return -parseFactor()
      }
      throw new CalcError('Unexpected operator')
    }
    if (!token) throw new CalcError('Incomplete expression')
    index += 1
    return evaluateNode(token)
  }

  const parseProduct = () => {
    let value = parseFactor()
    for (;;) {
      const token = row[index]
      if (!token) return value

      if (token.type === 'op') {
        if (token.op !== '*') return value
        index += 1
        value *= parseFactor()
        continue
      }

      // Implicit multiplication: "2(3+4)" and "2√9" mean 2 * (...), the way they
      // do in written maths and in Desmos.
      value *= parseFactor()
    }
  }

  const parseSum = () => {
    let value = parseProduct()
    while (index < row.length && row[index].type === 'op' && (row[index].op === '+' || row[index].op === '-')) {
      const operator = row[index].op
      index += 1
      const right = parseProduct()
      value = operator === '+' ? value + right : value - right
    }
    return value
  }

  const value = parseSum()
  if (index !== row.length) throw new CalcError('Unexpected input')
  return value
}

function evaluateNode(node) {
  switch (node.type) {
    case 'number': {
      const value = Number.parseFloat(node.value)
      if (node.value === '' || !Number.isFinite(value)) throw new CalcError('Invalid number')
      return value
    }
    case 'constant': {
      if (node.name === 'pi') return Math.PI
      if (node.name === 'e') return Math.E
      throw new CalcError('Unknown constant')
    }
    case 'fraction': {
      const numerator = evaluateRow(node.numerator)
      const denominator = evaluateRow(node.denominator)
      if (denominator === 0) throw new CalcError('Division by zero')
      return numerator / denominator
    }
    case 'power': {
      const value = Math.pow(evaluateRow(node.base), evaluateRow(node.exponent))
      if (!Number.isFinite(value)) throw new CalcError('Result is not finite')
      return value
    }
    case 'root': {
      const radicand = evaluateRow(node.radicand)
      if (radicand < 0) throw new CalcError('Square root of a negative number')
      return Math.sqrt(radicand)
    }
    case 'nthRoot': {
      const degree = evaluateRow(node.index)
      if (!Number.isInteger(degree) || degree <= 0) {
        throw new CalcError('Root index must be a positive integer')
      }
      const radicand = evaluateRow(node.radicand)
      if (radicand < 0 && degree % 2 === 0) {
        throw new CalcError('Even root of a negative number')
      }
      const value = radicand < 0 ? -Math.pow(-radicand, 1 / degree) : Math.pow(radicand, 1 / degree)
      if (!Number.isFinite(value)) throw new CalcError('Result is not finite')
      return value
    }
    case 'absolute':
      return Math.abs(evaluateRow(node.content))
    case 'group':
      return evaluateRow(node.content)
    default:
      throw new CalcError('Unsupported node')
  }
}

// Trims floating point noise: 0.1 + 0.2 -> 0.3, 1/3 -> 0.333333333333.
export function formatValue(value) {
  return Number.parseFloat(value.toPrecision(12))
}
