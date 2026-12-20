import { describe, expect, it } from 'vitest'
import {
  absoluteNode,
  constantNode,
  fractionNode,
  nthRootNode,
  numberNode,
  opNode,
  powerNode,
} from './tree.js'
import { evaluateTree, formatValue } from './evaluateTree.js'

const row = (...nodes) => nodes

describe('evaluateTree', () => {
  it('respects operator precedence in a flat row', () => {
    const tree = row(
      numberNode('3'),
      opNode('+'),
      numberNode('4'),
      opNode('*'),
      numberNode('2'),
      opNode('-'),
      numberNode('1'),
    )

    expect(evaluateTree(tree)).toBe(10)
  })

  it('evaluates structured fractions, powers, constants and absolute value', () => {
    const tree = row(
      fractionNode([numberNode('3')], [numberNode('4')]),
      opNode('+'),
      powerNode([numberNode('2')], [numberNode('5')]),
      opNode('-'),
      absoluteNode([numberNode('3'), opNode('-'), numberNode('8')]),
      opNode('+'),
      constantNode('pi'),
    )

    expect(evaluateTree(tree)).toBeCloseTo(32.75 - 5 + Math.PI, 12)
  })

  it('rejects division by zero and invalid roots', () => {
    expect(() => evaluateTree([fractionNode([numberNode('1')], [numberNode('0')])])).toThrow(
      /Division by zero/,
    )
    expect(() => evaluateTree([nthRootNode([numberNode('0')], [numberNode('8')])])).toThrow(
      /positive integer/,
    )
    expect(() =>
      evaluateTree([nthRootNode([numberNode('4')], [opNode('-'), numberNode('16')])]),
    ).toThrow(/Even root/)
  })

  it('calculates odd roots of negative numbers', () => {
    const tree = [nthRootNode([numberNode('3')], [opNode('-'), numberNode('8')])]

    expect(evaluateTree(tree)).toBeCloseTo(-2, 12)
  })

  it('trims floating point noise when formatting', () => {
    expect(formatValue(0.1 + 0.2)).toBe(0.3)
    expect(formatValue(1 / 3)).toBe(0.333333333333)
  })
})
