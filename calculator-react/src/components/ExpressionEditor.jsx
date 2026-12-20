import React, { useEffect, useMemo, useRef, useState } from 'react'
import katex from 'katex'
import { serialize } from '../lib/latex.js'

const KATEX_OPTIONS = {
  throwOnError: false,
  trust: true, // required for \htmlClass, which we use to mark slots and the caret
  strict: 'ignore',
  output: 'html',
}

const MAX_FONT_REM = 1.9
const MIN_FONT_REM = 0.9

// The editable surface. The tree is rendered as LaTeX through KaTeX; every node
// and every empty slot carries a class so a click can be mapped back to a cursor
// position. The caret is a zero-width span with a blinking border.
export default function ExpressionEditor({ tree, cursor, onPlaceCursor, label }) {
  const { latex, targets } = useMemo(() => serialize(tree, cursor), [tree, cursor])
  const html = useMemo(() => katex.renderToString(latex, KATEX_OPTIONS), [latex])

  const viewportRef = useRef(null)
  const editorRef = useRef(null)
  const [overflowing, setOverflowing] = useState(false)

  // Long expressions shrink a little instead of immediately growing a scrollbar.
  // The expression is measured while the font size is stepped down, so short
  // input never scrolls and very long input still fits as far as readable.
  //
  // Scrolling is only switched on when the content genuinely overflows. The
  // caret's own borders and KaTeX's trailing spacing sit a pixel or two outside
  // the measured width, which used to be enough to raise a scrollbar on "56".
  useEffect(() => {
    const viewport = viewportRef.current
    const editor = editorRef.current
    if (!viewport || !editor) return

    let size = MAX_FONT_REM
    editor.style.fontSize = `${size}rem`

    for (let attempt = 0; attempt < 6; attempt += 1) {
      const available = viewport.clientWidth
      if (!available) return
      if (editor.scrollWidth <= available) break

      const next = Math.max(MIN_FONT_REM, (size * available) / editor.scrollWidth)
      if (next >= size) break
      size = next
      editor.style.fontSize = `${size}rem`
    }

    setOverflowing(editor.scrollWidth - viewport.clientWidth > 2)
  }, [html])

  const handleClick = (event) => {
    const span = event.target.closest('[class*="dsh-t"]')
    if (!span) return

    const match = String(span.className).match(/dsh-t(\d+)/)
    if (!match) return

    const target = targets[Number(match[1])]
    if (!target) return

    if (target.kind === 'empty') {
      onPlaceCursor({ path: target.path, index: 0 })
      return
    }

    // Click on the left half of a node = before it, right half = after it.
    const rect = span.getBoundingClientRect()
    const after = event.clientX > rect.left + rect.width / 2
    onPlaceCursor({ path: target.path, index: target.index + (after ? 1 : 0) })
  }

  return (
    <div
      className={`expression-viewport${overflowing ? ' is-overflowing' : ''}`}
      ref={viewportRef}
    >
      <div
        className="expression-editor"
        ref={editorRef}
        role="textbox"
        aria-label={label}
        aria-multiline="false"
        onClick={handleClick}
        dangerouslySetInnerHTML={{ __html: html }}
      />
    </div>
  )
}
