---
version: alpha
name: Calculator Pad
description: >-
  A light, instrument-like calculator whose expressions are typeset mathematics:
  fractions stack, powers rise, brackets size themselves, and one narrow card holds
  the whole product.
---

# Calculator Pad — Design System

## Overview

**Product.** A single-screen calculator for long expressions, used by students and
office workers who alternate between typing and clicking. It is a two-dimensional
math editor rather than a text field: pressing `/` builds a stacked fraction, `^` and
`xⁿ` build raised exponents, `√` and `ⁿ√` build radicals, `|x|` wraps content in
absolute-value bars, `π` and `e` insert mathematical constants, and brackets are
structures you can type into. There is no navigation and no settings surface. Local
demo accounts are optional profiles accessed from a quiet bar above the card; signing in
only switches the local history, and the calculator itself never requires an account.

**Personality.** Quiet instrument, not dashboard. The visual weight sits in the typed
mathematics and the keys, not in the chrome. Surfaces are flat and light; depth appears
at the card boundary and, temporarily, in the account dialog. Colour is functional:
every hue encodes a key family, so the keypad can be scanned without reading labels.
Editing is forgiving: the last expression edits can be undone, a saved expression can be
restored for further editing, a result can be copied, and history can be cleared.

**Two visual languages, on purpose.**

- **Mathematics** is typeset by KaTeX — serif math face, black ink, real fraction bars,
  raised exponents, sized radicals. It is the content.
- **Chrome** is Mantine with a system sans stack — title, hints, keys, editing actions,
  history. It is the instrument around the content.

Never let the two swap roles: the expression is not styled like a key, and keys are not
set in a math face.

**Reference point.** A physical desk calculator, with the maths of a textbook page.

### What the current version looks like

| State | What is on screen |
|---|---|
| Empty | Centred white card on a light grey page. Above it, the account bar offers `Sign in` at the right. Title and hint. The display is blank except for a blinking blue caret at the right edge and a faint `M` bottom-left. Undo and Redo sit below it, both disabled. Mode switch on **Basic**. Memory row, keypad, `History 0` with no Clear action. |
| Signed in | The account bar reads `Signed in as <name>` and offers a quiet `Sign out` action. The card is unchanged, but History loads that profile's saved entries. |
| Typing a number | Digits collect to the left of the caret; the caret is a thin 2px blue line. |
| Live preview | With a complete valid expression and no committed answer, the answer line shows a muted `≈` and the provisional value. It has no Copy action and adds no history row. |
| Empty slot, not focused | A quiet outlined box the width of one digit (e.g. a denominator you have stepped out of). |
| Empty slot, focused | Only a caret — never a filled or outlined box. |
| Fraction | Numerator above a rule, denominator below; caret sits inside the focused half. |
| Power | Base at normal height with a smaller exponent raised to the upper right. |
| nth root | A small degree sits at the upper left of the radical and the radicand under the bar; either slot can hold the caret. |
| Square root / brackets | Radical bar over the radicand; brackets that grow with their content. |
| Absolute value | Thin bars on both sides grow with their content; the caret sits inside. |
| Constants | π and e are typeset in mathematics ink on the baseline, as operands rather than as keys. |
| Scientific mode open | The collapsible panel shows three rows of three teal keys: `π √ x²` / `e ⁿ√ xⁿ` / `\|x\| ( )`. Basic hides the panel. |
| Evaluated | After Enter, the expression stays editable and the answer appears beneath it, typeset and grey, e.g. `= 32.75` or `= 1.24544 × 10⁻¹²`. A small Copy action sits to the right of the answer and briefly becomes `Copied`; a rejected clipboard shows red `Copy failed`. Editing returns to the live preview. |
| History open | The header shows the count, the disclosure caret and a red `Clear` action when entries exist. A hint explains that expressions edit and results insert. Rows read expression on the left (grey, plain text) and answer on the right (near-black, semibold), as two separate targets; newest first, five maximum, scrolling inside 170px. A legacy entry without a tree keeps only the result target. |
| History cleared | The count is 0, the Clear action disappears and the open panel reads `Nothing yet.` |
| Auth dialog | A centered white modal over a dimmed page, titled **Account**, with a **Sign in / Create account** segmented control, username and password fields (plus confirmation when registering), one filled primary submit, an error line when needed and a quiet `Continue without an account` action. |

**Order of elements is fixed:** account bar above the card → title → hint → display →
edit controls (Undo / Redo) → mode switch → memory row → scientific panel (collapsible,
three rows) → keypad → history.

## Colors

A neutral ladder plus three accents; every value is a Mantine 9 palette token named
here by role.

```yaml
colors:
  primary: "#228BE6"
  primary-hover: "#1C7ED6"
  primary-soft: "#D0EBFF"
  primary-soft-hover: "#A5D8FF"
  primary-strong: "#1864AB"
  on-primary: "#FFFFFF"
  scientific: "#087F5B"
  scientific-soft: "#C3FAE8"
  scientific-soft-hover: "#96F2D7"
  danger: "#C92A2A"
  danger-soft: "#FFE3E3"
  danger-soft-hover: "#FFC9C9"
  surface: "#FFFFFF"
  surface-page: "#F8F9FA"
  surface-soft: "#F1F3F5"
  surface-soft-hover: "#E9ECEF"
  border: "#CED4DA"
  text-primary: "#000000"
  text-muted: "#868E96"
  text-muted-strong: "#495057"
  text-action: "#212529"
  text-idle: "#CED4DA"
  action-disabled: "#ADB5BD"
  focus-ring: "#228BE6"
```

- **Primary / blue (`#228BE6`)** — primary actions. Pale blue fills the operator keys,
  deep blue (`#1864AB`) is their label colour, and saturated blue is reserved for the
  `=` key, the selected mode segment (on the card or in the auth dialog), the **caret**
  and the filled primary submit of the auth dialog. Nothing else.
- **Scientific / teal (`#087F5B`)** — scientific keys only (`π`, `e`, `√`, `ⁿ√`, `x²`,
  `xⁿ`, `|x|`, `(`, `)`). Teal keeps the scientific panel from reading as "more
  operators".
- **Danger / red (`#C92A2A`)** — destructive and clipboard-failure only. Today that is
  the `C` key, the History `Clear` action and the `Copy failed` state.
- **Neutrals** — `#F8F9FA` page, `#FFFFFF` card, dialog and default keys, `#F1F3F5`
  quiet fills (memory keys, guest `Sign in`, switch track, count badge), `#E9ECEF` the
  hover and disabled fills of secondary actions, `#CED4DA` every 1px border and the
  outline of an unfocused empty slot.
- **Mathematics ink** is `#000000` (`text-primary`). Math is never tinted: structure
  and readability come from layout, not colour.
- **Text** — near-black for anything you must read; `#868E96` for secondary information;
  `#495057` where secondary text must stay legible (switch label); `#212529` for the
  labels of quiet secondary actions such as Undo, Copy and Redo. `#ADB5BD` is reserved
  for the disabled state of those actions.

**Measured contrast (approximately, on their actual backgrounds):**

| Pair | Ratio | Verdict |
|---|---|---|
| `#1864AB` on `#D0EBFF` (operator keys) | ≈ 4.9:1 | passes AA |
| `#495057` on `#FFFFFF` | ≈ 8.2:1 | passes AA |
| `#087F5B` on `#C3FAE8` (scientific keys) | ≈ 4.3:1 | marginal; fine for 18px glyphs, not for body text |
| `#000000` on `#FFFFFF` (the expression) | ≈ 21:1 | passes AAA |
| `#FFFFFF` on `#228BE6` (equals, selected mode) | ≈ 3.6:1 | passes for large text only |
| `#868E96` on `#FFFFFF` (hint, result, history text) | ≈ 3.3:1 | **fails AA for 12–15px text** |

The dimmed grey is the one known gap. Use `text-muted-strong` for anything a user must
read and keep `text-muted` for supporting metadata.

## Typography

Two families with separate jobs, both served locally — no network font fetch.

```yaml
typography:
  expression-math:
    fontFamily: "KaTeX_Main, Times New Roman, serif"
    fontSize: 30.4px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0em
  expression-math-min:
    fontFamily: "KaTeX_Main, Times New Roman, serif"
    fontSize: 14.4px
    fontWeight: 400
    lineHeight: 1.2
    letterSpacing: 0em
  result-math:
    fontFamily: "KaTeX_Main, Times New Roman, serif"
    fontSize: 15.2px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0em
  app-title:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 1.4
    letterSpacing: 0em
  app-hint:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0em
  mode-label:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 14px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0em
  key-label:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 18px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0em
  key-label-strong:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 18px
    fontWeight: 600
    lineHeight: 1
    letterSpacing: 0em
  key-label-small:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0em
  history-header:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 1.4
    letterSpacing: 0em
  history-expression:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 1.3
    letterSpacing: 0em
  history-result:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 1.3
    letterSpacing: 0em
  action-label:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 1
    letterSpacing: 0em
  memory-flag:
    fontFamily: "Segoe UI, Tahoma, Geneva, Verdana, sans-serif"
    fontSize: 12px
    fontWeight: 700
    lineHeight: 1
    letterSpacing: 0em
```

- **The expression** is sized by a fit rule, not by a fixed step: 30.4px (1.9rem) is the
  ceiling, 14.4px (0.9rem) the floor. The editor measures itself and shrinks one step at
  a time until it fits the display; it scrolls only if it is still too wide at the floor.
  Short input is always at full size.
- **The answer** is typeset too, at 15.2px (0.95rem) in `text-muted`. Values outside
  `1e-6 … 1e9` are written as `m × 10ⁿ`, so scientific answers read as maths rather
  than as `1.245e-12`.
- **Preview and answer share that level.** The preview uses the same 15.2px result
  typography and muted colour; `≈` marks it as provisional and `=` marks the committed
  answer. Do not add a second answer row or a different font for the preview.
- **Italics belong to variables**, which the product does not have yet. Numbers, signs
  and brackets set upright. Do not italicise a number to make it look "mathy".
- **Chrome text** keeps the system sans stack; weight 400/500 for structure, 600/700
  for emphasis. Digits on keys are 600, operators 500 — that contrast is what makes
  the grid scannable.
- **Secondary actions** (`Undo`, `Redo`, `Copy`, `Clear`) use the 12px `action-label`
  level at weight 500. They are text actions, not keys, so they never use the 18px key
  label.
- **Account chrome** uses the same system sans: the account bar is 12px text, and the
  auth form uses Mantine's standard label, input and button typography. It never uses
  the mathematics face.
- **12px is the floor** for chrome; it is used for metadata and secondary action
  labels, never for keys or primary actions.

## Layout

A single centred column: an account bar above one card, one reading direction, vertical
rhythm only.

```yaml
spacing:
  hairline: 1px
  xs: 10px
  sm: 12px
  md: 16px
  lg: 20px
  xl: 32px
```

- **Page:** full viewport height, centred both axes, `16px` padding. Background
  `#F8F9FA`.
- **Account bar:** right-aligned strip above the card in the same **420px** column,
  `30px` tall. A guest sees a light-grey `Sign in` action; a signed-in user sees a 12px
  account label and a quiet `Sign out` action. The bar is optional chrome, not a screen.
- **Card:** max width **420px**, width 100%, padding `16px`, radius `16px`.
- **Auth dialog:** a temporary centered Mantine modal above a dimmed scrim. It overlays
  the card and account bar but does not participate in the vertical rhythm; closing it
  returns to the same card state. It has its own compact form layout.
- **Vertical rhythm:** `12px` between major blocks.
- **Display:** the expression area reserves `60px` minimum height so the card does not
  jump when a fraction or power grows; the expression is right-aligned and wraps onto
  multiple lines when it is a tall structure. The answer line is `22px` tall and
  reserves its space even when empty. It can show an error, a live preview, or a
  committed answer with Copy; the Copy action is also `22px` tall, so none of these
  states changes the display height.
- **Edit controls:** a right-aligned strip of two text actions (`Undo`, `Redo`)
  immediately under the display, `30px` tall, with no panel or border. It is a separate
  row, not part of the keypad. An action is disabled until its stack has something to
  do.
- **Keypad:** 4-column grid, `10px` gap, keys `48px` tall, `8px` radius. `0` spans two
  columns; `=` spans the last column across the `1 2 3` row and the `0 .` row.
- **Scientific panel:** the collapsible panel above the main keypad uses a three-column,
  `10px`-gap, `48px`-key grid. It has three rows when open: `π √ x²`, `e ⁿ√ xⁿ` and
  `|x| ( )`. The ninth key (the general power) made a fourth column impossible without a
  smaller key or an orphaned row, so the scientific grid is wider than the main keypad's
  four columns. In Basic it collapses and the card shortens; it never adds a separate
  surface.
- **Memory row:** three equal keys, `32px` tall — deliberately shorter, so it reads as
  a secondary strip.
- **Mode switch:** full width, `4px` inner padding, `14px` label.
- **History:** header padded `10px`/`12px` with the toggle taking the available width
  and a compact `Clear` action at the right when entries exist; one hint line sits
  above the rows; rows are `6px`/`10px` and contain two inline targets; the list
  scrolls inside a `170px` cap. History lives inside the card, never as an overlay.
  `Clear` is `22px` tall so it fits the header rhythm without making it taller.
- **No responsive variants exist.** Below 420px the card fills the width; touch spacing,
  a number-only keypad and a stacked history are not defined.

## Elevation & Depth

Depth has two uses: the card is the permanent layer above the page, and the auth dialog
is a temporary layer above the scrim while it is open. Everything else is flat and
separated by 1px borders and colour, never by shadow.

- **Page** — flat `#F8F9FA`.
- **Card** — `#FFFFFF`, `1px solid #CED4DA`, radius `16px`, shadow
  `0 1px 3px rgb(0 0 0 / 0.05), 0 10px 15px -5px rgb(0 0 0 / 0.05), 0 7px 7px -5px rgb(0 0 0 / 0.04)`.
  This is the only permanent shadow in the product.
- **Auth dialog** — a temporary Mantine modal with its own surface and shadow above a
  dimmed scrim. It is the only overlay in the product; closing it removes both the scrim
  and the layer.
- **Keys and panels** — 1px border on white, or a flat tinted fill (blue, teal, red)
  with no border and no shadow. Hover shifts the fill one step; pressed applies a 1px
  downward translate.
- **Mathematics has no elevation at all.** A fraction bar is a rule, not a bordered
  card; a radical is a stroke, not a panel.
- **Nested surfaces** — display, keypad and history are separations of content inside
  the card, not cards themselves.

## Shapes

Soft-rectangular for chrome; mathematically exact for content.

```yaml
rounded:
  none: 0px
  sm: 4px
  md: 8px
  lg: 16px
  xl: 32px
  full: 9999px
```

- **Card:** `lg` (16px) — the only large radius.
- **Keys, display panel, history panel, mode switch, auth dialog and its controls:**
  `md` (8px).
- **History rows:** `sm` (4px).
- **Unfocused empty slot:** `sm` (4px) — small enough to read as a placeholder, not a key.
- **Count badge:** `full` — a `16px` pill.
- **Math shapes are the renderer's, not ours.** Fraction rules, radical bars and
  exponent positions come from KaTeX. Do not hand-draw a fraction with borders, or a
  power with `position: absolute`; that is how the two visual languages would start to
  disagree.

## Components

Keys and chrome are Mantine; the expression is KaTeX. A new key must be assigned one of
five roles rather than styled individually.

```yaml
components:
  app-card:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    borderWidth: "{spacing.hairline}"
    rounded: "{rounded.lg}"
    padding: "{spacing.md}"
    maxWidth: 420px
    boxShadow: "0 1px 3px rgb(0 0 0 / 0.05), 0 10px 15px -5px rgb(0 0 0 / 0.05), 0 7px 7px -5px rgb(0 0 0 / 0.04)"
  display-panel:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    borderWidth: "{spacing.hairline}"
    rounded: "{rounded.md}"
    padding: "{spacing.sm}"
  expression-viewport:
    minHeight: 60px
    padding: 0px
  expression-editor:
    textColor: "{colors.text-primary}"
    typography: "{typography.expression-math}"
  expression-editor-shrunk:
    typography: "{typography.expression-math-min}"
  caret:
    backgroundColor: "{colors.primary}"
    width: 2px
    height: 1.05em
  empty-slot:
    borderColor: "{colors.border}"
    borderWidth: "{spacing.hairline}"
    rounded: "{rounded.sm}"
    width: 0.62em
  result-value:
    textColor: "{colors.text-muted}"
    typography: "{typography.result-math}"
  edit-action:
    backgroundColor: transparent
    textColor: "{colors.text-action}"
    typography: "{typography.action-label}"
    rounded: "{rounded.md}"
    height: 30px
    paddingX: 14px
  edit-action-hover:
    backgroundColor: "{colors.surface-soft-hover}"
  edit-action-disabled:
    backgroundColor: "{colors.surface-soft-hover}"
    textColor: "{colors.action-disabled}"
  result-action:
    backgroundColor: transparent
    textColor: "{colors.text-action}"
    typography: "{typography.action-label}"
    rounded: "{rounded.md}"
    height: 22px
    paddingX: 7px
  result-action-hover:
    backgroundColor: "{colors.surface-soft-hover}"
  result-action-error:
    textColor: "{colors.danger}"
  memory-flag:
    textColor: "{colors.text-idle}"
    typography: "{typography.memory-flag}"
  memory-flag-active:
    textColor: "{colors.primary}"
  mode-switch:
    backgroundColor: "{colors.surface-soft}"
    rounded: "{rounded.md}"
    padding: 4px
    typography: "{typography.mode-label}"
  mode-switch-label:
    textColor: "{colors.text-muted-strong}"
  mode-switch-selected:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
  key-default:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.text-primary}"
    borderColor: "{colors.border}"
    borderWidth: "{spacing.hairline}"
    rounded: "{rounded.md}"
    height: 48px
    typography: "{typography.key-label}"
  key-digit:
    textColor: "{colors.text-primary}"
    typography: "{typography.key-label-strong}"
  key-operator:
    backgroundColor: "{colors.primary-soft}"
    textColor: "{colors.primary-strong}"
    rounded: "{rounded.md}"
    height: 48px
    typography: "{typography.key-label}"
  key-operator-hover:
    backgroundColor: "{colors.primary-soft-hover}"
  key-scientific:
    backgroundColor: "{colors.scientific-soft}"
    textColor: "{colors.scientific}"
    rounded: "{rounded.md}"
    height: 48px
    typography: "{typography.key-label}"
  key-scientific-hover:
    backgroundColor: "{colors.scientific-soft-hover}"
  key-danger:
    backgroundColor: "{colors.danger-soft}"
    textColor: "{colors.danger}"
    rounded: "{rounded.md}"
    height: 48px
    typography: "{typography.key-label}"
  key-danger-hover:
    backgroundColor: "{colors.danger-soft-hover}"
  key-primary:
    backgroundColor: "{colors.primary}"
    textColor: "{colors.on-primary}"
    rounded: "{rounded.md}"
    height: 106px
    typography: "{typography.key-label}"
  key-primary-hover:
    backgroundColor: "{colors.primary-hover}"
  key-memory:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.text-primary}"
    rounded: "{rounded.md}"
    height: 32px
    typography: "{typography.key-label-small}"
  key-memory-hover:
    backgroundColor: "{colors.surface-soft-hover}"
  history-panel:
    backgroundColor: "{colors.surface}"
    borderColor: "{colors.border}"
    borderWidth: "{spacing.hairline}"
    rounded: "{rounded.md}"
  history-header:
    textColor: "{colors.text-muted}"
    typography: "{typography.history-header}"
    paddingY: 10px
    paddingX: 12px
  history-row:
    backgroundColor: "{colors.surface-page}"
    rounded: "{rounded.sm}"
    paddingY: 6px
    paddingX: 10px
  history-expression:
    textColor: "{colors.text-muted}"
    typography: "{typography.history-expression}"
  history-result:
    textColor: "{colors.text-primary}"
    typography: "{typography.history-result}"
  history-count:
    backgroundColor: "{colors.surface-soft}"
    textColor: "{colors.text-muted-strong}"
    typography: "{typography.key-label-small}"
    rounded: "{rounded.full}"
    height: 16px
  history-clear:
    backgroundColor: transparent
    textColor: "{colors.danger}"
    typography: "{typography.action-label}"
    rounded: "{rounded.md}"
    height: 22px
    paddingX: 7px
  history-clear-hover:
    backgroundColor: "{colors.danger-soft-hover}"
  history-hint:
    textColor: "{colors.text-muted}"
    typography: "{typography.history-expression}"
  focus-ring:
    outlineColor: "{colors.focus-ring}"
    outlineWidth: 2px
    outlineOffset: 1px
```

**Five key roles, and no sixth:**

| Role | Fill | Label | Keys |
|---|---|---|---|
| Default | card white + border | near-black | digits |
| Operator | pale blue | deep blue | `÷` `×` `−` `+` |
| Scientific | pale teal | deep teal | `π` `e` `√` `ⁿ√` `x²` `xⁿ` `\|x\|` `(` `)` |
| Danger | pale red | deep red | `C` |
| Primary | solid blue | white | `=` |

**Secondary actions are not keys.** Undo, Redo, Copy and Clear are text actions, not
another key family: no fill at rest, no border, a 12px label, no key height. Undo and
Redo form a 30px strip; Copy and Clear are 22px so they sit on the answer line and in the
History header without changing those rows' heights. Enabled labels use `text-action`;
disabled Undo/Redo stay visible with the disabled fill and `action-disabled` ink.
Primary blue is never used for them.

**Accounts are optional chrome above the card.** The account bar is right-aligned and
`30px` tall; guest state shows a light-grey `Sign in` action, signed-in state shows a
`Signed in as <name>` label and a quiet `Sign out` action. The auth dialog is a separate
Mantine modal surface above a dimmed scrim: a `Sign in / Create account` segmented
switch, standard form fields, one filled blue submit and a quiet `Continue without an
account` action. It is the only modal, and the calculator stays usable without an
account.

**Constants and the new structures are mathematics, not keys.** π and e, the nth-root
degree, the radicand and the absolute-value bars are rendered by KaTeX in math ink; the
chrome only supplies the teal buttons that insert them. The degree sits in the radical's
own index position, and the bars size themselves around their content. Never style a
constant or structure to look like chrome, and never fake any of these shapes with CSS.

**History has two actions per row.** The expression on the left restores the saved
tree; the result on the right inserts the answer. Both are plain text targets that
underline on hover, with their own accessible name; there is no icon button or split
menu. Entries without a tree keep only the result target. `Clear` belongs to the panel
header, appears only while there is something to clear, and disappears with the entries.

**Copy changes its label, not the layout.** The action starts as `Copy`, becomes
`Copied` for 1.5 seconds, or uses the danger role for `Copy failed`. A new result
remounts the action. `Clear` likewise uses the danger role because it deletes data;
history holds at most five entries and asks for no confirmation.

**Preview is one line, no action.** A preview and a committed answer share the
`result-value` style; only `≈` versus `=` and the presence of Copy distinguish them.
The preview is never a separate panel, never gets its own Copy action, and never enters
History. Invalid or incomplete input leaves the line empty; `Error` is reserved for
Enter.

**Expression states, and the one rule that matters:** the slot the cursor is in renders
as `caret` — the same element as the caret between typed digits. An empty but unfocused
slot renders as `empty-slot`. There is no third style, and no CSS that turns a box into
a caret. That rule exists because the two states drifted apart once already.

> Note: `borderWidth`, `borderColor`, `boxShadow`, `maxWidth`, `minHeight`, `paddingX`,
> `paddingY`, `outlineColor`, `outlineWidth` and `outlineOffset` fall slightly outside the
> spec's component property list. They are recorded as literal CSS because the format has
> no elevation, border-width or outline group. Consumers should treat them as advisory.

## Do's and Don'ts

- Do let KaTeX typeset every piece of mathematics. Never fake a fraction with borders,
  a power with absolute positioning, a radical with a background image, or absolute-value
  bars with bordered boxes; never position an nth-root degree by hand.
- Don't restyle the focused empty slot into a caret. Render the caret itself; a second
  style rule that imitates it will eventually disagree with it.
- Do keep unfocused empty slots quietly outlined (`#CED4DA`, 4px radius) so the user can
  see what is still to be filled.
- Don't tint mathematics. Ink is `#000000`; blue belongs to primary actions, the caret
  and the selected mode.
- Do keep the expression right-aligned so it follows the keypad's right edge.
- Don't shrink the expression below `14.4px`; below that, scroll (thin 6px bar) rather
  than make it unreadable.
- Do typeset results outside `1e-6 … 1e9` as `m × 10ⁿ`; don't print the language's
  `1.245e-12`.
- Do mark a live preview with `≈` and a committed answer with `=`. Only a committed
  answer may show Copy or enter History; a preview is never persisted or copied.
- Don't show `Error` while the user is still typing; an incomplete expression simply has
  no preview, and `Error` waits for Enter.
- Do keep at most one filled primary action per active surface: `=` on the calculator
  card and the submit inside the auth dialog. The dialog's scrim separates the two.
- Do keep accounts optional: the calculator and guest history work without signing in,
  and signing in only switches the history profile.
- Do keep the account bar above the card and the auth form in one temporary dialog. Do
  not turn sign-in into a navigation step or a gate in front of the calculator.
- Do clear the expression, result, memory and undo history on sign-out; a new profile
  must not inherit the previous profile's work.
- Don't present the local mock accounts as secure authentication; the account data
  remains in browser storage and the product says so.
- Don't let calculator shortcuts fire while the auth dialog or one of its form fields
  has focus.
- Do keep secondary actions (Undo/Redo, Copy, Clear) as quiet text actions, outside the
  keypad and without the primary blue fill. Disabled Undo/Redo stay visible so the
  affordance is discoverable.
- Do keep Copy attached to the answer line and change its label in place for success or
  failure; don't move feedback to a toast.
- Do keep history expression and result as two separate, labelled targets; only fall
  back to the result target when an entry has no stored tree.
- Don't show Clear with zero history entries, and don't ask for confirmation to clear a
  five-entry list.
- Don't give a new key family a fourth colour: blue = compute, teal = scientific,
  red = destructive or error, grey = chrome.
- Do keep main-keypad keys `48px` tall in four columns; muscle memory lives in the
  layout.
- Do keep the scientific panel to three rows of three: `π √ x²` / `e ⁿ√ xⁿ` /
  `|x| ( )`. The extra width per key is deliberate so all nine keys stay `48px` tall and
  in the teal scientific role; don't shrink the keys to force a fourth column.
- Don't add shadows to keys, panels or mathematics. The card and the temporary auth
  dialog are the only elevated surfaces.
- Do use `text-muted-strong` (`#495057`) for text at 12–15px; `text-muted` (`#868E96`)
  measures ≈ 3.3:1 on white and is metadata-only.
- Don't introduce an icon set. Glyphs come from the system and math fonts; where a glyph
  failed (`⌫`), the key was spelled out (`DEL`).
- Do preserve the visible focus ring (`2px` blue, `1px` offset) on every interactive
  element; the keypad and the editor are fully keyboard-operable.
- Don't define dark mode by inverting these values; a dark scheme needs its own contrast
  pass, and `KaTeX` sets math ink that must be re-tested against a dark surface.
