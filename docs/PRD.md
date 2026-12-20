# Calculator Project PRD

## Project Overview

### User and Problem
**Target User**: University students and anyone who needs to perform calculations quickly without typing full expressions manually. The app solves the problem of inefficient calculator usage - users can either type expressions or use mouse clicks, but not both conveniently.

**Problem Solved**: A calculator that supports both keyboard typing and mouse clicks for entering expressions, with standard mathematical notation and operator precedence, making it more convenient than standard calculators for users who have access to both mouse and keyboard.

**Problem Solved (amended 2026-11-15)**: Linear text is a poor fit for expressions that are
two-dimensional on paper. A student writing `(3+4)/2` in a calculator has to invent
parentheses for a fraction that needs none on paper, and `2^10` has to be spelled out
with a caret. The calculator therefore behaves like **Desmos**: pressing `/` builds a
real stacked fraction with a numerator and a denominator you type into, and pressing a
power key builds a real superscript exponent. The expression on screen is the
expression being computed — no bracket juggling, no caret soup — while typing and
clicking remain equally available at every level of nesting.

## Usage Scenario

**Basic Calculation**: User wants to calculate "3 + 4 * 2 - 1"
1. User types "3" or clicks number button 3
2. User types "+" or clicks operation button +
3. User types "4" or clicks number button 4
4. User types "*" or clicks operation button *
5. User types "2" or clicks number button 2
6. User types "-" or clicks operation button -
7. User types "1" or clicks number button 1
8. User presses "Enter" or clicks "=" button
9. Result displays: 10 (since 3 + 8 - 1 = 10)

**Structured Calculation (amended 2026-11-15)**: User wants to calculate "3/4 + 2^5"
1. User types "3", then presses "/" (or clicks the fraction key)
2. The entry turns into a stacked fraction: `3` above the rule, cursor moves into the
   empty denominator below it
3. User types "4" — the fraction reads three quarters
4. User presses the right arrow key to leave the fraction, then types "+"
5. User types "2", then "^" — a small raised box appears above and to the right
6. User types "5" — the exponent reads 2 to the fifth power
7. User presses "Enter"
8. Result displays: 32.75 (0.75 + 32)

The same expression typed linearly would have been `(3/4)+2^5`; the structured version
needs no brackets and matches how the expression is written by hand.

**Correcting an edit (added 2026-12-20)**: The user deletes part of a structure by
mistake. Undo (`Ctrl/Cmd+Z` or the Undo action) restores the previous tree and cursor;
Redo (`Ctrl/Cmd+Shift+Z`, `Ctrl+Y` or the Redo action) reapplies it. Cursor movements do
not become undo steps. Clearing the whole expression is undoable too.

**Reworking a saved calculation (added 2026-12-20)**: The user previously evaluated
`3/4 + 2^5` and opens it in History. Clicking the expression text restores the original
stacked fraction and raised exponent to the editor, with the cursor at the end, ready to
edit. Clicking the result `32.75` instead inserts that value into the current
expression. Entries saved by older versions without a stored tree keep the insert-answer
action only.

**Sharing a result (added 2026-12-20)**: With `= 32.75` showing, the user presses Copy on
the answer line. The plain number is placed on the clipboard and the action confirms
with `Copied`. A denied clipboard shows `Copy failed` instead.

**Typing before Enter (added 2026-12-20)**: While composing `2+3`, the answer line shows
a provisional `≈ 5` as soon as the expression is valid. The preview updates with each
edit, but it creates no history entry, no `Copy` action and no committed answer. Pressing
Enter turns the prefix into `=` and adds the calculation to History. Editing a committed
expression clears its `=` answer and returns to the preview. Incomplete or invalid
expressions show no preview; Enter still reports `Error`.

**Using constants and advanced structures (added 2026-12-20)**: In Scientific mode the
user inserts π or e, or builds the cube root of 8 by typing `3`, pressing `ⁿ√` and typing
`8`. The key wraps the value on its left as the degree and leaves the cursor in the
radicand; pressed on an empty expression, it focuses the empty degree first. Pressing
`|x|` inserts a pair of absolute-value bars and focuses their content; the arrow keys
leave the structure. A constant next to a value is multiplied implicitly (`2π`). The
`xⁿ` key mirrors `^` by inserting an empty exponent for an arbitrary power, while `x²`
remains the one-click square. Typing `E` inserts e from the keyboard.

**Signing in on this device (added 2026-12-20)**: The calculator works without an
account. A small account bar above the card offers Sign in. On a fresh browser the
modal opens in Create account mode; the user registers a local demo profile and the
session survives reloads. While signed in, the History panel shows that profile's own
entries. Signing in from guest mode keeps the current expression on screen; signing out
saves the profile's history, removes the session and clears the expression, result,
memory and undo stack before guest mode returns. Guest history stays under its own key
and is not copied automatically into an account.

## Screens and Navigation

### Option A: Single Page Application (Recommended for 1-2 hour prototype)
- **Calculator Screen**: Main interface with display and buttons
- **No navigation needed** - everything on one page
- **Elements**: 
  - Account bar above the card: `Sign in` when guest, `Signed in as <name>` and
    `Sign out` when a local demo account is active
  - Account modal: sign in / create account form with local demo accounts
  - Editable expression field (the expression is built in place, not typed as a plain
    string: fractions stack, exponents rise, brackets size themselves)
  - Result line below the expression: live preview (`≈`) while editing, committed
    result (`=`) with Copy after Enter
  - Undo / Redo actions under the display (also `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z`,
    `Ctrl+Y`)
  - Number buttons (0-9)
  - Operation buttons (+, -, *, /) — `/` builds a fraction and `^` builds an exponent
  - Scientific functions toggle (π, e, √, ⁿ√, x², xⁿ, |x|, brackets)
  - Memory buttons (M+, MR, MC)
  - Clear (C) and Delete (DEL) buttons
  - Equals (=) button
  - History panel (collapsible) with restore-expression, insert-answer and Clear
    actions

### Option B: Two-Page Application
- **Home Screen**: Basic calculator mode
- **Scientific Screen**: Scientific functions accessible via toggle
- **Navigation**: Toggle button to switch between modes

### Option C: Pop-over/Modal Design
- Calculator appears as modal when focused
- Persistent minimal header with expression history

**Recommended**: Option A (Single Page) for fastest prototype.

## First Version Functionality

> **Amended 2026-11-15.** Items 3-6 changed from "build a text string" to
> "build a structured expression tree". Everything else in this list still holds.
> **Amended 2026-12-20.** Items 12-15 add the core editing actions merged in PRs #1-#4.
> Items 16-18 add constants, nth roots and absolute value (PR #6). Item 19 adds the live
> result preview. Item 20 adds local mock accounts and per-account history.

### Core Features (MVP)
1. **Basic arithmetic**: +, -, *, / with correct precedence, now determined by the
   structure of the expression rather than by parsing a string
2. **Number input**: Via keyboard (number keys) and mouse (button clicks)
3. **Structured fraction input**: pressing `/` (or the fraction key) turns the
   current entry into a stacked numerator/denominator pair with a fraction rule, and
   places the cursor in the denominator so the next digits go there
4. **Structured power input**: pressing `^` creates an empty raised exponent slot and
   focuses it; the `xⁿ` key does the same for mouse users, while `x²` creates a power
   whose exponent is already `2`
5. **Cursor navigation**: arrow keys (and clicking) move the insertion point between
   the base line, a numerator, a denominator, an exponent, a nth-root degree and a
   radicand, including nested ones
6. **Structured editing**: DEL removes the digit under the cursor, or the whole
   structure when its slot is empty (deleting an empty denominator removes the
   fraction rather than leaving a broken one)
7. **Equals calculation**: Press Enter or = button
8. **Clear functionality**: C button clears the whole expression
9. **Memory storage**: M+ stores current value, MR recalls it
10. **History**: Simple list of last 5 calculations
11. **Basic error handling**: Division by zero, empty slots, invalid nth-root degrees and
    even roots of negative numbers display an error message
12. **Undo / Redo (added 2026-12-20)**: Undo reverts the last change to the expression
    tree, including clearing it; Redo reapplies an undone change. The history is bounded
    to 100 steps, cursor-only moves are ignored, and a new edit after undo discards the
    redo stack.
13. **Restore from history (added 2026-12-20)**: each entry stores the structured tree.
    Clicking the expression text restores that tree, including fractions, powers, roots
    and brackets, with the cursor at the end; clicking the result still inserts the
    numeric answer.
14. **Clear history (added 2026-12-20)**: the History header offers Clear while entries
    exist. Clearing removes all saved entries and empties `localStorage`.
15. **Copy result (added 2026-12-20)**: the result line offers Copy. It writes the plain
    numeric result as text, shows Copied for 1.5 seconds, and shows Copy failed if the
    browser refuses the clipboard.
16. **Constants (added 2026-12-20)**: π and e are atomic expression nodes, typeset as
    mathematics, evaluated as `Math.PI` and `Math.E`, and multiplied implicitly when
    adjacent to another operand (`2π`). Pressing `E` on the keyboard inserts e as well;
    the shortcut accepts the Latin and Cyrillic letters and the physical E key.
17. **nth root (added 2026-12-20)**: the `ⁿ√` structure has a degree slot and a radicand
    slot. A value to its left becomes the degree and typing continues in the radicand;
    on an empty expression the degree is focused first. Degrees must be positive
    integers. Odd roots of negative numbers are supported; even roots of negative
    numbers are rejected.
18. **Absolute value (added 2026-12-20)**: the `|x|` structure wraps its content in
    auto-sized bars, focuses the content on insertion and evaluates with `Math.abs`.
19. **Live preview (added 2026-12-20)**: the current valid tree is evaluated on each
    edit and shown as `≈ result` in the answer line. The preview is provisional: no
    history entry, no Copy action and no committed result. Enter commits the calculation
    as `= result`; editing or recalling memory returns to the preview. Invalid or
    incomplete input has no preview and shows `Error` only after Enter.
20. **Mock accounts and per-account history (added 2026-12-20)**: the account bar above
    the card offers local-only registration and sign-in. Accounts, the active session
    and history are stored in `localStorage`; each account has its own history key.
    Signing out clears the expression, result, memory and undo stack before guest mode
    returns. This is a course prototype, not real access control.

### Interface Elements
- Account bar above the card and an account modal for sign-in / account creation
- Editable expression field (fraction rule, raised exponents, sized brackets)
- Result line below the expression: live preview (`≈`) while editing, committed result
  (`=`) with Copy after Enter
- Undo / Redo action row under the display (buttons and keyboard shortcuts)
- Numeric keypad (0-9)
- Operation keypad (+, -, *, /), where `/` and `^` build structures
- Scientific functions panel (toggleable, three rows of three: `π √ x²` / `e ⁿ√ xⁿ` /
  `|x| ( )`)
- Memory functions (M+, MR, MC)
- Clear and delete buttons
- Equals button
- History panel (collapsible) with separate expression and result targets, a hint, and
  a Clear action in its header

## Out of Scope - First Version

> **Amended 2026-11-15.** "Function like Desmos" is read narrowly: two-dimensional
> **fractions and powers** (plus the existing `√` and brackets). It is not a request
> for the rest of the Desmos product, which is explicitly excluded below.
>
> **Amended 2026-12-20.** Constants (π, e), nth roots and absolute-value bars are now
> implemented and are no longer deferred. The remaining scope is still a structured
> calculator, not the Desmos product.

### Deferred to Future Versions
- Variable support (x, y, etc.)
- Advanced scientific functions (log, ln, trigonometry in depth)
- Further structures: subscripts, summation and product
- Unit conversions
- Programming mode
- Export/import functionality
- Dark/light theme fully styled
- Responsive mobile design
- Accounts that sync history or settings across devices (local mock accounts are now
  in scope)

### Not Included
- Graphing, plotting, tables of values
- Sliders, animation, regression
- User-defined functions and lists
- Geometry tool, 3-D surface plots
- LaTeX or code-style text entry as an alternative input mode
- Programmer mode (binary/hex)
- Financial calculations

## Data Storage

### Local Storage Strategy
- **Current expression**: React state (in-memory), held as an expression **tree** plus
  a cursor. The undo/redo stack is also in memory (up to 100 changes) and is lost on
  reload.
- **Calculation history**: localStorage (persists across sessions, last 5 entries per
  profile). Each entry keeps the plain text, the numeric result and the structured
  **tree**; the tree is what makes restoring an expression possible. Guests use
  `calculator.history`; each mock account uses `calculator.history.<userId>`.
- **Mock accounts and session**: localStorage. Accounts live under `calculator.users`
  and the active account id under `calculator.session`. Passwords are stored as salted
  PBKDF2-SHA-256 hashes, never as plain text. These are local-only demo accounts, not a
  real authentication boundary.
- **Memory value**: React state (in-memory, lost on page refresh; cleared on sign-out)
- **Scientific mode toggle**: localStorage (remembers user preference)
- **Live preview**: derived from the current expression tree in memory on every edit;
  never persisted, never added to history and never offered for copying
- **Clipboard**: used only for Copy result; the copied value is not stored by the app.

### Expression Model (amended 2026-12-20)

The expression is a tree of **rows**. A row is an array of nodes; structures own their
child rows, and an empty row is an empty slot. A node is one of:

| Node | Holds | Renders as |
|---|---|---|
| `number` | `value` | plain text; `value` may be empty while editing |
| `constant` | `name` (`pi` or `e`) | π or e |
| `op` | `op` (`+`, `-`, `*`) | an infix token inside its row |
| `fraction` | `numerator` row, `denominator` row | stacked, rule between |
| `power` | `base` row, `exponent` row | exponent raised and smaller |
| `root` | `radicand` row | square-root sign over the radicand |
| `nthRoot` | `index` row, `radicand` row | degree at the upper left of the radical; radicand under the bar |
| `absolute` | `content` row | auto-sized bars around the content |
| `group` | `content` row | auto-sized brackets |

Every node also carries an internal `id` that is serialized with the stored tree. A
`constant` is an atom, not a special numeric value; `root` remains the square-root
structure, while `nthRoot` has its own `index` row and never treats an empty degree as
2. The children of `nthRoot` are navigated in the order `index`, `radicand`.

The cursor is `{ path, index }`: `path` is a list of `{ field, index }` steps into
child rows, and `index` is the insertion point in the current row. Empty rows (for
example, a freshly created denominator) are what make "press `/`, cursor lands in the
denominator" possible. Rows are flat, so operator precedence is decided by the
evaluator rather than by parser token order.

### Data Structure (localStorage)

The guest history collection lives under `calculator.history`; each signed-in mock
account uses `calculator.history.<userId>`. Both use the same
`{"history": [ ... ]}` envelope. The entry shape after v0.12 is:

```json
{
  "history": [
    {
      "id": "1731700000000-a1b2c",
      "text": "(3/4)+2^(5)",
      "result": 32.75,
      "tree": [
        {
          "id": "n2",
          "type": "fraction",
          "numerator": [{ "id": "n1", "type": "number", "value": "3" }],
          "denominator": [{ "id": "n3", "type": "number", "value": "4" }]
        },
        { "id": "n4", "type": "op", "op": "+" },
        {
          "id": "n6",
          "type": "power",
          "base": [{ "id": "n5", "type": "number", "value": "2" }],
          "exponent": [{ "id": "n7", "type": "number", "value": "5" }]
        }
      ],
      "timestamp": "2026-12-20T13:40:00"
    }
  ]
}
```

- `tree` is the source of truth for restoring an expression; `text` is generated from
  it for display and is never editable source data.
- `result` is the formatted numeric answer inserted by the result target.
- Entries saved before v0.12 may lack `tree` (and may use the older `expression` text
  field). They still display and insert their result, but they have no edit action.
- Evaluating the same expression and result twice refreshes the newest entry's `tree`
  instead of adding a duplicate, which also upgrades a legacy entry once it is evaluated
  again.
- The newer `constant`, `nthRoot` and `absolute` nodes use the same entry envelope, so
  expressions containing them persist and restore without a storage migration.

#### Mock account records (added 2026-12-20)

Local demo accounts live under `calculator.users`; the active account id is stored as a
plain string under `calculator.session`. A user record has this shape:

```json
{
  "users": [
    {
      "id": "6c0f38b7-4a7b-4c9e-8a34-0a6d2f13d1e2",
      "username": "Alice",
      "salt": "5a3c1f7e9b2d4c6a8e0f1b3d5c7a9e2f",
      "hash": "b1e4d2c3a5968778695a4b3c2d1e0f9a8b7c6d5e4f3a2b1c0d9e8f7a6b5c4d3e",
      "iterations": 100000,
      "createdAt": "2026-12-20T18:00:00.000Z"
    }
  ]
}
```

- Passwords are stored as PBKDF2-SHA-256 hashes with a random 16-byte salt and
  100,000 iterations; plain-text passwords are never saved.
- Accounts, the active session and each account's history are local to this browser
  profile and origin. They are removed when site data is cleared and do not sync
  between devices.
- This is a mock: anyone with access to the browser storage can inspect or alter it.
  It is not an authentication boundary for real user data.
- Signing out removes the session key and leaves the account's history intact. A
  forgotten password has no recovery flow; deleting the site data removes the account.
- The current expression and undo stack are cleared on sign-out. Signing in from guest
  mode keeps the current expression on screen, but guest history is not copied into the
  account.

## Technical Solutions

### Frontend
- **Framework**: React 19 with Vite
- **Styling**: Mantine 9 (`@mantine/core` + `@mantine/hooks`) - component library
  adopted in v0.4, see the implementation log. The original plan was CSS modules or
  styled-components; that changed by agreement on 2026-11-15.
- **State Management**: React `useState` for local UI state, plus a `useReducer`-backed
  custom hook for the undo/redo stack; no external state library
- **Routing**: Not needed for single-page app
- **Storage**: browser localStorage API for history, mock accounts and the local
  session; Web Crypto (PBKDF2) for password hashing

### Testing and CI/CD (added 2026-12-20)
- **Automated tests**: Vitest 5 with React Testing Library and jsdom. `npm test` runs the
  suite once; `npm run test:watch` starts watch mode.
- **CI/CD**: GitHub Actions (`.github/workflows/ci-cd.yml`) runs `npm ci`, `npm test` and
  `npm run build` on every pull request and on pushes to `main`. On `main`, the verified
  `dist` is uploaded as a GitHub Pages artifact and deployed to the `github-pages`
  environment.
- **Production base**: Vite uses relative asset URLs (`base: './'`) for the GitHub Pages
  subpath; the dev server keeps its normal `/` base.

### Component Structure

> **Actual layout (v0.18).** The display is an editable expression surface rendered by
> KaTeX; per-node React components were not needed. The click targets used to move the
> cursor are generated by `lib/latex.js`.

```
calculator-react/src/
  App.jsx                  expression/account state, keyboard, memory, history, undo
  main.jsx                 React entry and Mantine theme
  components/
    AuthControls.jsx       account bar and sign-in / registration modal
    Display.jsx            result line, memory flag, Copy action
    EditControls.jsx       Undo / Redo actions under the display
    ExpressionEditor.jsx   KaTeX surface, click-to-cursor, shrink-to-fit
    Keypad.jsx             digits, operators, memory keys, mode switch
    HistoryPanel.jsx       header, Clear, hint, expression/result targets
  lib/
    mockAuth.js            local accounts, PBKDF2 hashing, session and history keys
    tree.js                nodes, cursor, insertion, deletion, navigation
    latex.js               tree -> KaTeX with slot and caret markers
    evaluateTree.js        numeric evaluation of a tree
    format.js              tree -> plain text; result -> typeset LaTeX
    useUndoableEditor.js   undo/redo reducer and React hook
```

Tests live beside the code: `src/App.test.jsx`, `src/lib/evaluateTree.test.js` and
`src/lib/mockAuth.test.js`. Shared jsdom stubs, the Web Crypto fallback and cleanup are
in `src/test/setup.js`.

### Key Implementation Decisions
1. **The tree is the source of truth.** Evaluation walks the tree; precedence is a
   consequence of structure.
2. **Cursor = path, not caret offset.** The insertion point is `{ path, index }`, where
   `path` is a list of `{ field, index }` steps into child rows and `index` is the
   insertion point in the current row. This is what makes nested fractions and exponents
   navigable.
3. **`/` and `^` build structures, they do not insert characters.** Pressing `/` with
   a number under the cursor wraps that number as the numerator and puts the cursor in
   an empty denominator, matching Desmos. Pressing `^` creates an empty exponent slot
   focused immediately.
4. **An empty slot is drawn, not inferred.** An empty numerator, denominator or
   exponent shows a faint placeholder; the expression is "incomplete" rather than
   invalid until evaluated.
5. **Backspace deletes structure when the slot is empty,** otherwise one character.
   Deleting the contents of a fraction collapses it back to the value it replaced.
6. **Hybrid input stays.** Every structural action is available both as a key
   (`/`, `^`) and as a button, and clicking inside a slot moves the cursor there.
7. **Error states**: Division by zero, incomplete slots, or a root of a negative
   number show `Error`, cleared by `C`.
8. **Memory**: Single stored value, MR recalls it.
9. **History**: local storage, limited to 5 entries. Each entry stores the tree, its
   plain-text rendering and the result. The expression target restores the tree; the
   result target inserts the answer. Entries without a tree remain answer-only.
10. **Precision**: results are formatted to 12 significant digits to avoid floating
    point noise (`0.1 + 0.2` shows `0.3`).
11. **Undo/redo captures the editor, not the keypad.** `useUndoableEditor` keeps
    snapshots of `{ tree, cursor }`. Only changes to the tree create steps; cursor
    moves do not. `Clear` is an undoable edit, a new edit discards redo, and the stack
    is capped at 100 snapshots. The keyboard listener handles `Ctrl/Cmd+Z`,
    `Ctrl/Cmd+Shift+Z` and `Ctrl+Y`; the main key handler continues to ignore modified
    keys.
12. **History rows have two targets.** The expression and the result are separate
    buttons inside one row, each with its own accessible label. Restoring replaces the
    current expression and puts the cursor at the root's end. Older entries without a
    tree keep only the result target.
13. **Copy is a transient action.** `Display` uses Mantine's clipboard hook to write
    `String(result)` to the system clipboard. The label confirms `Copied` for 1.5
    seconds or reports `Copy failed`; a new answer remounts the action so old feedback
    cannot leak. Nothing is persisted.
14. **Constants are atoms, not digits.** `constant` nodes carry `name` (`pi` or `e`),
    render through KaTeX and evaluate as `Math.PI` / `Math.E`. They never merge with a
    neighbouring number; adjacent operands multiply implicitly (`2π`), as roots and
    groups already do.
15. **The nth root reuses the wrap-left convention.** If an operand is immediately left
    of the cursor when `ⁿ√` is pressed, it becomes the degree and the cursor moves to the
    radicand; on an empty expression the degree slot is focused. Degrees must be
    positive integers. Odd roots of negative numbers are calculated; even roots of a
    negative number are an error. `index` and `radicand` are navigated in that order,
    and up/down moves between them.
16. **Absolute value is one row with its own delimiters.** The `absolute` node owns a
    `content` row and renders through KaTeX as `\left|…\right|`; evaluation is
    `Math.abs`. Empty content is an incomplete expression.
17. **Scientific keys stay in the existing panel.** In Scientific mode the keypad shows
    three rows of three: `π √ x²` / `e ⁿ√ xⁿ` / `|x| ( )`. The grid uses three columns
    (the main keypad stays four) so nine full-size keys remain balanced; the keys keep
    their 48px height and the scientific role. `xⁿ` invokes the same empty-power
    operation as `^`, while `x²` keeps its pre-filled 2. The `E` key inserts e from the
    keyboard; the handler accepts Latin and Cyrillic e and the physical E key so the
    shortcut does not depend on the active layout. Other scientific keys remain
    button/focus-operated.
18. **Preview is derived, never committed.** `App` computes the preview with `useMemo`
    from the current tree (`evaluateTree` + `formatValue`) and catches any error, so
    invalid or incomplete input simply has no preview. `Display` typesets it with the
    `\approx` prefix and the same answer-line style; a committed `=` result takes
    precedence. Preview never writes to history or the clipboard. Any tree edit clears
    the committed result and returns to preview, including `MR`; error text appears only
    after Enter.
19. **Accounts are local mock profiles, not a security boundary.** `mockAuth.js` stores
    accounts under `calculator.users`, hashing passwords with PBKDF2-SHA-256 and a
    random salt, and keeps the active account id under `calculator.session`. The account
    and its history are held in one React state object and persisted under
    `calculator.history.<userId>`, so an account switch cannot render one profile's
    entries under another profile's key. Guest mode keeps `calculator.history`.
    Signing in from guest mode keeps the current expression and history panel switches
    to the account; signing out clears the expression, result, memory, error and undo /
    redo stacks before loading guest history. Keyboard shortcuts are ignored while focus
    is inside the auth dialog or a form control. The modal is a local demo with no
    server, password recovery or cross-device sync.

## Testing Strategies

### 1. Functional Testing
- Test all basic arithmetic operations: +, -, *, /
- Test operator precedence: 3+4*2 should = 11, not 14
- Test division by zero error handling
- Test clear and delete functions
- Test memory functions (M+, MR, MC)

### 2. Structured Input Testing (added 2026-11-15)
- **Fraction creation**: type `3`, press `/`, confirm a stacked fraction appears with
  `3` above the rule and the cursor in the empty denominator; type `4`; confirm the
  expression reads three quarters and evaluates to 0.75
- **Fraction wrapping**: with the cursor after a multi-digit number (`12`), press `/`
  and confirm the whole number `12` becomes the numerator (not just the last digit)
- **Power creation**: type `2`, press `^` (or click `xⁿ`), confirm a raised empty slot
  is focused; type `5`; confirm the result is 32
- **Nesting**: build `(1/2)^3` — a fraction inside a power — and confirm the cursor
  can move between base and exponent, and the result is 0.125
- **Deep nesting**: build `1/(2/(3/4))` and confirm evaluation and cursor movement at
  three levels
- **Slot emptying**: delete the digit in a denominator, confirm the slot becomes empty
  and shows a placeholder, then press DEL again and confirm the fraction collapses
- **Incomplete expression**: press `/` with an empty numerator and press Enter: expect
  `Error`, not a crash
- **Division by zero inside a fraction**: `1/0` shows `Error`
- **Mixed input**: build a fraction using only mouse clicks, then a power using only
  the keyboard, and confirm both work in one expression

### 3. Input Method Testing
- Test number entry via keyboard number keys
- Test number entry via mouse clicks
- Test equals via Enter key and = button
- Test all keyboard shortcuts work, including `E` inserting e
- Test arrow-key movement across slots, and clicking a slot to move the cursor there

### 4. Persistence Testing
- Calculate something, refresh page, verify history persists
- Test that history limits to 5 entries
- Test memory is lost on refresh (expected behavior)
- Confirm a stored history entry survives a reload and still shows its expression text
  and answer
- Reopen a stored entry after reload and confirm its tree can still be restored, not
  only its answer inserted

### 5. Core Editing and Result Actions (added 2026-12-20)
- **Undo/redo**: type `3+4`, undo with the button and with `Ctrl/Cmd+Z`, then redo with
  the button and the keyboard; confirm the expression and cursor return to the expected
  states and the result line clears
- **Cursor moves are not undo steps**: move the cursor, then undo; the last tree edit is
  reverted in one step
- **Clear is undoable**: press `Esc`/`C` and undo; the previous expression returns
- **Redo invalidation**: undo once, make a new edit, confirm the redo action is disabled
- **Restore vs insert**: with `(3/4)+2^5` in History, click the expression and confirm
  the stacked fraction and exponent return; click the answer and confirm `32.75` is
  inserted instead
- **Legacy history**: seed an entry with `text` and `result` but no `tree`; confirm the
  result can be inserted and no expression edit action appears
- **Clear history**: confirm all entries disappear, the panel shows `Nothing yet.`, and
  `calculator.history` in localStorage contains an empty list after reload
- **Copy result**: evaluate an expression, click Copy, and confirm the clipboard receives
  the plain numeric text; confirm the label becomes `Copied` and a new result shows
  `Copy` again; simulate a rejected clipboard and confirm `Copy failed`

### 6. Scientific Extensions (added 2026-12-20)
- **Constants**: in Scientific mode insert `π` and `e`; confirm the values are
  approximately 3.14159 and 2.71828. Type `2` then `π` and confirm `2π` evaluates to
  6.28318530718. Then clear, press `E` from the keyboard and confirm `e` is inserted;
  check the shortcut with Latin and Cyrillic layouts and the physical E key.
- **Arbitrary power key**: type `2`, click `xⁿ`, type `10` and confirm the result is
  1024; confirm `x²` still inserts a square in one click.
- **Constants inside structures**: build `|π-3|` and confirm it evaluates to
  0.14159265359; confirm π and e can be used as bases, degrees and radicands where the
  expression makes sense.
- **nth root by wrapping**: type `3`, press `ⁿ√`, type `8`; confirm the degree is 3, the
  cursor is in the radicand and the result is 2.
- **nth root from empty**: press `ⁿ√` with an empty expression, confirm the degree slot
  is focused, type `3`, press `→`, type `8`; confirm the result is 2.
- **nth root errors**: degrees `0`, `-2`, `1.5` and an empty degree show `Error`; the
  fourth root of `-16` shows `Error`; the cube root of `-8` evaluates to -2.
- **nth-root navigation**: move between degree and radicand with left/right and
  up/down arrows and by clicking; typing goes into the focused slot.
- **Absolute value**: press `|x|`, type `-5`; confirm `|-5|` is 5. Build `|3-8|` and
  confirm 5; nest one bar pair inside another; evaluate an empty pair and expect
  `Error`.
- **New-node persistence**: evaluate `|π-3|+√[3](8)` = 2.14159265359, confirm the history
  entry contains constant, nthRoot and absolute nodes, reload the page and restore it.
  Confirm undo/redo steps across typing in the radicand and clearing the expression.
- **Scientific layout**: open Scientific mode and confirm three rows in the order
  `π √ x²` / `e ⁿ√ xⁿ` / `|x| ( )`; switch back to Basic and confirm the panel is
  hidden.

### 7. Live Preview (added 2026-12-20)
- **Silent when empty**: on a fresh expression the answer line shows no preview and no
  Copy action.
- **Appears for a complete expression**: type `2+3`; the line shows `≈ 5` while no
  history entry exists. Confirm the same while typing `2+` (no preview) and after the
  final `3` (preview appears).
- **Enter commits**: press Enter; the line becomes `= 5`, Copy appears, and History
  gains an entry. Type another digit; the committed answer and Copy disappear and a new
  preview appears.
- **Invalid input is quiet**: type `1/0`; no preview appears while typing. Press Enter
  and confirm `Error`; edit or clear to return to normal.
- **Memory recall returns to preview**: with a committed answer showing, press `MR`;
  the inserted value clears the `=` answer and the line shows the new `≈` value instead.
- **Scientific preview**: build `|π-3|+∛8`; confirm the line shows
  `≈ 2.14159265359` before Enter, and `= 2.14159265359` after Enter.
- **Preview is ephemeral**: preview never adds a history entry, never shows Copy and is
  not written to localStorage.

### 8. Mock Authentication and Per-Account History (added 2026-12-20)
- **Guest entry**: a fresh browser shows `Sign in` above the card and opens the modal
  with **Create account** selected; **Continue without an account** closes it.
- **Registration and persistence**: create an account, confirm `calculator.users`
  contains a salted hash rather than the plain password, `calculator.session` points at
  the account, and the account bar shows the username. Reload and confirm the session
  and that account's history are still there.
- **Per-account history**: as Alice evaluate `2+3`; confirm `calculator.history.<aliceId>`
  has one entry while guest history is separate. Sign out, register Bob and confirm his
  history is empty; evaluate another expression as Bob and confirm his key has one entry
  while Alice's still has one.
- **Account isolation**: sign out Bob, create a guest calculation, then sign in as Alice;
  confirm only Alice's history returns. Guest history must not be copied into an account,
  and Bob must not see Alice's record.
- **Sign-out cleanup**: type an expression as a signed-in user, sign out, and confirm the
  expression, result, memory and undo/redo stacks are cleared; Ctrl+Z must not bring the
  previous account's expression back.
- **Auth errors**: wrong password shows `Incorrect username or password.` and keeps the
  dialog open; duplicate usernames and too-short passwords are rejected with a clear
  message.
- **Keyboard isolation**: while the auth dialog is open, typing in the username/password
  fields and pressing Ctrl+Z must not change the calculator expression or history; Escape
  may close the dialog but must not clear the calculator.
- **Limitations**: reloading keeps the session, but clearing site data removes accounts,
  session and histories. Accounts do not sync between devices; the prototype has no
  server and no password recovery.

### 9. Automated Suite and CI/CD (added 2026-12-20)
- **Command**: `cd calculator-react && npm test`. The suite currently has 14 tests in
  three files and runs in a few seconds; `npm run test:watch` is available while
  developing.
- **App integration**: the suite renders the real app with Mantine, checks the guest
  account bar, types `2+3` to assert preview → Enter commit → Copy → edit back to preview,
  builds `(3/4)+2^5` from the keyboard, and checks that `1/0` stays quiet while typing but
  shows `Error` after Enter. It also registers a local account through the account form,
  commits a calculation, signs out, signs in with a wrong and then the correct password,
  and checks that the account history survives while the editor is cleared.
- **Evaluator edges**: precedence, structured fraction/power, constants, absolute value,
  nth-root errors, division by zero and floating-point formatting are checked separately.
- **Auth storage**: registration, PBKDF2 hashes without plaintext, duplicate-user and
  wrong-password errors, sign-out, and distinct per-account history keys are covered.
- **CI**: the GitHub Actions workflow runs on pull requests, pushes to `main` and manual
  dispatch. The `verify` job installs with `npm ci`, runs `npm test` and `npm run build`;
  the test and build must pass before anything is published.
- **CD**: on `main` (and manual dispatch from `main`), the same job uploads the verified
  `calculator-react/dist` as a Pages artifact and the `deploy` job publishes it to the
  `github-pages` environment. The `ci-cd.yml` workflow run is the check link for the
  published version.

## Success Metrics

- Calculator correctly evaluates expressions with correct precedence
- **Pressing `/` produces a real stacked fraction and typing continues in the
  denominator; pressing `^` produces a real superscript exponent**
- **Nested fractions and powers can be built, navigated and edited without brackets**
- Both keyboard and mouse input methods work at every nesting level
- Basic error handling (division by zero, empty slot, invalid root degree) works
- History persists across page refresh (up to 5 entries)
- **Undo/Redo restores or reapplies an expression edit in one step, and cursor moves do
  not consume undo steps**
- **A history expression can be restored with its structure intact; its result can be
  inserted; legacy entries remain usable as answers**
- **History can be cleared, and the cleared state persists after reload**
- **A result can be copied to the clipboard with visible success or failure feedback**
- **π and e produce accurate constants, are typeset as mathematics and participate in
  implicit multiplication; E inserts e from the keyboard**
- **An arbitrary power can be inserted from the xⁿ key as well as from ^; x² remains
  available as a one-click square**
- **A valid expression shows a live ≈ preview while typing without adding history or a
  Copy action; Enter commits it as = and editing returns to preview**
- **Incomplete or invalid input shows no live error; Error appears only after Enter**
- **A guest can register or sign in with a local mock account; the account bar reflects
  the active profile and the session survives reload**
- **Each account has its own history key; a guest or second account cannot see the
  first account's records, and sign-out clears expression, result, memory and undo
  history**
- **A local demo account can be created without a server; passwords are stored hashed
  and there is a documented limitation that this is not real access control**
- **Automated tests run in CI for pull requests and `main`; a successful `main` run
  deploys the checked build to GitHub Pages over HTTPS**
- **An nth root can be built, navigated and edited; valid positive-integer degrees
  evaluate, odd negative radicands are supported and invalid degrees are rejected**
- **Absolute-value bars wrap expressions, grow with their content and evaluate
  correctly**
- **Expressions containing the new node types survive history persistence, JSON reload,
  restore and undo/redo**
- Memory functions work as expected
- Application loads and runs without crashes

---

# Implementation Log

> **Read this first.** Entries v0.1 – v0.6.1 describe the **linear text**
> implementation: a single expression string with a parser. The requirements change of
> 2026-11-15 replaced that input model with a structured tree (fractions and powers as
> real two-dimensional objects); v0.7 – v0.18 describe that implementation. The PRD
> sections above describe the current product, v0.18.

## v0.1 — first working version (2026-11-15)

Runs locally at **http://127.0.0.1:5173/** (`npm run dev` inside `calculator-react/`).
Not published anywhere.

### What was built (against "First Version Functionality")

| # | PRD item | Status | How it works |
|---|----------|--------|--------------|
| 1 | Basic arithmetic `+ - * /` with precedence | Done | Real parser, precedence is explicit in the code |
| 2 | Number input, keyboard + mouse | Done | Physical keys and on-screen buttons feed the same handler |
| 3 | Chained expressions (`3+4*2-1`) | Done | Single expression string, evaluated as a whole |
| 4 | Equals via `Enter` or `=` | Done | Both routes call the same evaluate function |
| 5 | Clear `C` and delete `⌫` | Done | `⌫` removes one key press; `^2` is removed as a single unit |
| 6 | Memory `M+` / `MR` | Done | `M+` stores the current answer (or evaluates the expression if there is no answer yet), `MR` inserts it, `MC` clears; "M" indicator in display |
| 7 | History, last 5, collapsible | Done | Clicking an entry inserts its answer into the expression; persists in localStorage |
| 8 | Basic error handling | Done | Division by zero, unmatched `)`, incomplete input, bad characters -> "Error"; `C` clears it |

> Rows 5-8 reflect v0.3. The original v0.1 wording for rows 5-6 was wrong and is
> corrected in the "Log corrections" note below.

### Scope decisions and deviations (please confirm or veto)

1. **No `eval()`.** The PRD allowed "RPN on the backend", so the engine is
   tokenize -> shunting-yard (infix to RPN) -> stack evaluation. Safer than `eval`
   and precedence becomes a property of the operators, not of string order.
2. **Scientific panel is `√` and `x²` only.** Toggle in the top keypad row.
   Trig/`log`/`ln` stay deferred per "Out of Scope". `√` is a **prefix operator**:
   the key inserts `√` and it applies to the value right after it, so `√9` and
   `√(9)` both work (changed in v0.3; v0.1 inserted `√(`).
3. **Implicit multiplication added** (`2(` becomes `2*(`, `)3` becomes `)*3`).
   Needed so mouse-built expressions stay valid. Told you rather than hiding it.
4. **`^` is accepted from the keyboard** because `x²` produces the `^2` token.
5. **History click appends the previous answer** to the current expression. This
   is the "pick an answer from a previous expression" flow you asked for. There is
   no separate `Ans` key.
6. **No live result preview while typing** - it was not in the PRD, so it was
   left out rather than added.

   _Superseded by v0.16: valid expressions now show a live ≈ preview; see below._
7. **Styling is plain CSS**, no component library, no dark theme, single column.

### Files

```
calculator-react/
  index.html
  package.json              type: module, scripts: dev / build / preview
  vite.config.js            127.0.0.1:5173, strictPort
  src/
    main.jsx                React entry
    App.jsx                 state, keyboard handling, memory, history, persistence
    App.css                 calculator styles
    index.css               global reset and CSS variables
    lib/evaluate.js         tokenize -> toShuntingYard -> evaluateRpn -> evaluateExpression
    lib/input.js            appendToExpression / insertValue / removeLastKey (no React, testable)
    components/
      Display.jsx           expression + result + error + memory flag
      Keypad.jsx            digit / operator / memory / scientific keys
      HistoryPanel.jsx      collapsible list of last 5 answers
```

### Storage (actual keys)

- `calculator.history` -> `{"history": [{"id", "expression", "result", "timestamp"}]}`, max 5 entries
- `calculator.scientific` -> `"true"` / `"false"`

`memory` is in-memory only, so it is lost on reload - matches the Data Storage section.

### Known limitations of v0.1

- `@vitejs/plugin-react` is **not** installed (the npm registry is blocked in this
  environment, so the installer could not fetch it). Vite's built-in JSX transform
  is used instead. The app runs normally; the only loss is Fast Refresh, so editing
  a file causes a full page reload instead of a hot swap.
- Keyboard covers digits, `. + - * / ^ ( )`, `Enter`/`=`, `Backspace`, `Esc`/`C`.
  `√` and `x²` are mouse-only for now because they have no natural key.
- Two operators in a row (`3*+2`) are not auto-corrected; they produce `Error`
  instead of silently rewriting the expression.
- No responsive/mobile layout (out of scope for the first version).

### Automated check run

The expression engine was exercised directly in Node before wiring the UI:

- Evaluates correctly: `3+4*2-1` = 10, `2+3*4` = 14, `(2+3)*4` = 20, `-5+2` = -3,
  `2*-3` = -6, `3--2` = 5, `√(9)` = 3, `√(2+7)*2` = 6, `3^2` = 9, `2^3^2` = 512,
  `0.1+0.2` = 0.3, `10/4` = 2.5, `2*(-3+5)` = 4, `(-3)^2` = 9
- Rejects correctly: `10/0`, `1+`, `` (empty), `5%2`, `1.2.3`, `2^`, `5)`, `√`, `√-9`
- `npx vite build` completes, and every module is served with HTTP 200 by the dev server.

---

## v0.2 — fixes after first hands-on review (2026-11-15)

### Reported by you

> "when there is a square root and then a number without a parenthesis, then there is an error"

That was a real flaw, not a misunderstanding. `√` inserts `√(` and nobody types the
closing bracket, so `√(9` could only ever produce `Error`. Fixed by **implicitly
closing unclosed `(`** at evaluation time: `√(9` = 3, `√(9+7` = 4, `2*(3+4` = 14.
An *extra* `)` is still an error (`5)`), so real mistakes are not hidden.

### Other fixes in the same pass (from the log audit)

1. **`⌫` now removes `√(` as one key.** Previously `√(` left a bare `√` behind,
   which could only error. `^2` was already handled.
2. **Inserted values no longer glue digits.** `MR` or a history click while `5` is
   on screen used to give `512`; it now gives `5*12`. Negative values are wrapped:
   `(1)` + `-3` becomes `(1)*(-3)`, not `(1)-3` (which silently changed the answer
   from -3 to -2).
3. **`x²` right after `=` now works** and squares the previous answer; a negative
   answer is wrapped first, so `-3` then `x²` gives 9 (`(-3)^2`), not -9.
4. **No more duplicate history entries** when `Enter` is pressed twice on the same
   unchanged calculation.
5. **Rules moved to `src/lib/input.js`** (append a key, insert a whole value,
   remove a key) so they are plain functions with no React attached and can be
   tested directly. This also keeps the expression-building logic in one place
   instead of scattered through the component.

### Log corrections (v0.1 text was inaccurate)

- v0.1 claimed `⌫` kept `√(` atomic. It only handled `^2`. Now true, see fix 1.
- v0.1 said `M+` stores "the shown value". It actually evaluates the current
  expression when no answer is displayed yet, e.g. `5+5` then `M+` stores 10.
- `,` on the keyboard is also accepted as a decimal point (undocumented in v0.1).

### Remaining known limitations (unchanged)

- `@vitejs/plugin-react` still absent: full page reload instead of Fast Refresh.
- `√` and `x²` are mouse-only (no natural key on a normal keyboard).
- Two binary operators in a row (`3*+2`) are not auto-corrected; they show `Error`.
- No mobile/responsive layout; no trig, no `log`/`ln`, no variables.

### Test status after v0.2

`node` check script: 16 evaluation cases, 5 implicit-closing cases, 9 rejection
cases, 7 key-press cases, 6 inserted-value cases, 4 backspace cases, 2
insert-then-evaluate cases — **all passing**. `npx vite build` succeeds and the
dev server serves the updated modules with HTTP 200.

---

## v0.3 — `√` is now a real prefix operator (2026-11-15)

### Reported by you

> "I meant that √9 errors, which is counterintuitive"

Correct, and v0.2 did not address it: v0.2 only let a *forgotten* `)` close
implicitly. `√9` — no bracket at all — was still an error, because the tokenizer
required a `(` after `√`. Squareroot is written as a prefix symbol in maths, so it
should bind to the value that follows, exactly like the minus sign does.

### What changed

1. **`√` is a prefix operator with the highest precedence.** `√9` = 3,
   `√9+7` = 10 (binds before `+`), `√9+√16` = 7, `-√9` = -3, `√√16` = 2,
   `2^√9` = 8, `5*√9` = 15, `√(9)` = 3 as before.
   Parsing `√9^2` gives RPN `9 √ 2 ^`, i.e. `(√9)^2`, the same binding as `√(9)^2`.
   (The two readings coincide numerically, since `(√x)^n` equals `√(x^n)` for
   valid inputs, so this case pins parsing rather than a numeric difference.)
2. **The `√` key now inserts just `√`,** not `√(`. Click `√`, then `9`, then `Enter`
   -> 3. For a square root of a sum, click `√` then `(`: `√(9+7` still works, with
   or without the closing bracket.
3. **`5√9` becomes `5*√9`** (= 15) when built with the mouse, matching written maths.
   The multiply is inserted by the keypad rule, so the display stays unambiguous.
4. **Prefix operators now carry precedence properly.** Functions and unary minus are
   popped from the operator stack both when a higher-level operator arrives and when
   a `)` closes, so `2*√(9)+1` = 7 and `√((9))` = 3.
5. **`⌫` change reverted for `√`:** since `√` is one character now, `⌫` removes it
   normally; only `^2` remains a compound key.

Now rejected, as they should be: `√` alone, `√+`, `√()`, `√)`, and `√-9`
(square root of a negative number) — each shows `Error`.

### v0.2 note superseded

The v0.2 claim "`⌫` removes `√(` as one key" no longer applies: the key no longer
inserts `√(`. Implicit closing of an unclosed `(` (v0.2) is unchanged and still
active: `√(9` = 3, `2*(3+4` = 14, `5)` still an error.

### Test status after v0.3

`node` check script: 13 basic evaluation, 15 square-root-as-prefix, 12 rejection,
11 key-press, 6 inserted-value, 5 backspace, 4 click-built cases — **all passing**.
`npx vite build` succeeds; dev server serves every module with HTTP 200.

Still mouse-only for `√`/`x²`, no trig, no variables, no mobile layout.

---

## v0.4 — switched to Mantine for the interface (2026-11-15)

### Decision

Hand-written CSS was replaced by **Mantine 9.8** (`@mantine/core` + `@mantine/hooks`).
Chosen over shadcn/ui (more setup, Tailwind), MUI (Material look fights a keypad)
and daisyUI (no accessibility primitives).

### What changed

- `main.jsx` wraps the app in `MantineProvider` with one `createTheme` object:
  primary colour, default radius, font, and the default button size. Retuning the
  look is now one file.
- `Display` is a `Paper` + `Badge` (memory flag) + `Text` (expression and result).
  The expression keeps `aria-live="polite"` and still wraps instead of truncating.
- `Keypad` uses `Button` in a `SimpleGrid` of 4 columns for the keypad, and a
  `SegmentedControl` for Basic/Scientific (proper radio semantics and arrow-key
  navigation for free). The scientific row opens with `Collapse`. Memory keys are
  a separate `Group` at 32px height so they don't mimic keypad keys.
- `HistoryPanel` is a `Paper` with an `UnstyledButton` header, a `Collapse` body and
  `ScrollArea.Autosize` (capped at 170px) so five entries never push the keypad down.
- Every glyph-only key now carries an `aria-label` (`÷`, `×`, `−`, `√`, `x²`, `⌫`,
  `.`, `=`), which the old build did not have.
- `App.css` shrank to one rule (the expression wrap); `index.css` to a reset.

### Deliberately unchanged

`App.jsx` state and handlers, `lib/evaluate.js` and `lib/input.js` are untouched.
All behaviour from v0.1-v0.3 (precedence, `√` prefix, memory, history, keyboard
shortcuts, implicit multiplication, error handling) is the same code as before.

### Verified about the installed version

Mantine **9.8.0** is newer than the v7/v8 docs, so the API was checked against
`node_modules` rather than assumed. One real difference found: `Collapse` takes
**`expanded`**, not the older `in` prop — passing `in` would have silently made the
panels never open.

### Verification

- `npx vite build` succeeds (only benign `"use client"` directive warnings from
  Mantine's hooks under rolldown).
- An SSR render smoke test of the real component tree produced 20KB of markup
  containing the expected `Calculator`, `History`, `M+`, `Basic`, `Scientific`
  and the `0` key — so the tree mounts, it does not merely compile.
- All 66 logic checks still pass unchanged.
- Dev server re-optimised dependencies and serves every module with HTTP 200.

### Cost, stated plainly

The bundle grew: JS 229KB -> 315KB and a 246KB stylesheet, against the previous
3KB hand-written CSS. For a local university prototype that is acceptable; for a
public deployment it would be worth importing only the components used.

### Still out of scope

Dark mode and responsive/mobile layout remain deferred. Mantine makes both cheap
later, but no theme switcher was added and none was asked for.

---

## v0.5 — fixes from the first screenshots (2026-11-15)

Two screenshots were reviewed (571x698 and a 16:9 desktop). Findings and what was
done about them:

### Fixed

1. **The page and the card were both white.** On the wide screenshot the calculator
   was a white card on a white field, held together only by a 1px border. The page
   now uses `--mantine-color-gray-0`, and the whole calculator sits in one `Paper`
   card (`shadow="sm"`, `radius="lg"`), so it reads as a single raised surface.
2. **A hole in the keypad.** `0` spanned two columns and `.` one, leaving the fourth
   cell of the last row empty. `=` is now a **tall key spanning both the `1 2 3` row
   and the `0 .` row**, which fills the column and gives the primary action the
   emphasis it was missing.
3. **The `⌫` key was unreadable.** The U+232B glyph rendered as a stray box-with-X
   and did not look like a button at all. The key is now labelled **DEL** (the
   `aria-label` remains "delete last key").
4. **The display wasted a row on a lone chip.** The "M" memory badge sat on its own
   line at the top-left, adding height and looking like a disabled control even when
   memory held a value. It is now plain text on the bottom line, grey when memory is
   empty and blue when something is stored, sharing that row with the result.

### Noticed but deliberately not changed

- The calculator is still a narrow column with a lot of empty screen around it on
  16:9. That is normal for a calculator; the card at most 400px wide is intentional.
- The `√` and `x²` glyphs have slightly different optical sizes; purely cosmetic.
- The scientific row uses pale-blue buttons like the operators. Grouping it more
  distinctly would be a design decision worth your call, not a quiet change.

### Verification after v0.5

SSR render of the real tree succeeds; the rendered markup contains the tall-equals
`grid-row: span 2` and the two-column `0`; all 66 logic checks still pass;
`vite build` succeeds.

### Still outstanding

No second screenshot has been reviewed after these changes, so the visual result of
v0.5 itself is unverified by eye.

---

## v0.6 — second screenshot review (2026-11-15)

### Reported by you

> "del is now unreadable as a button unfortunately. please fix and also make the
> scientific operators row different somehow, yes."

Both were real. Fixes:

1. **`DEL` lost its affordance.** v0.5 put it on the `subtle` variant, which has no
   background and no border, so it rendered as loose text between `C` and `÷`. It now
   uses the default variant: same surface and border as the digit keys, so it reads as
   a button again, while `C` (red) still marks the destructive action.
2. **The scientific row now has its own colour.** `√`, `x²`, `(`, `)` use the `teal`
   light variant instead of the same pale blue as `÷ × − +`. Blue stays "arithmetic
   operator", teal means "scientific tool", and the two families no longer read as one
   list. Confirmed in rendered output: `--button-bg: var(--mantine-color-teal-light)`.

### Verified

`vite build` succeeds; SSR render with scientific mode forced on confirms the teal
variables and the default-variant `DEL`; all 66 logic checks still pass. No behaviour
changed - this was presentation only.

### Still unverified

The appearance of v0.6 after these two adjustments has not been seen yet.

---

## v0.6.1 — third screenshot review (2026-11-15)

The v0.6 screenshots confirmed the intended fixes: the card now sits clearly on the
grey page, `DEL` has a visible border and reads as a button, the scientific row is
distinctly teal, the tall `=` closes the keypad with no empty cell, and the `M`
indicator shares the display's bottom line.

### Fixed from this round

- **The mode switch was ambiguous.** The selected segment was a white pill on grey,
  which can equally be read as "unpressed" - making it unclear whether `Basic` or
  `Scientific` was active even though the scientific row was open. The indicator now
  uses the primary colour (`--sc-color: var(--mantine-color-blue-filled)`), so the
  active mode is filled blue with auto-contrasted label text, matching the `=` key.

### Seen but not changed (reported to you instead)

- **Memory keys (`M+`, `MR`, `MC`)** are flat grey with no border, so they look
  slightly less interactive than the bordered keys around them. Making them bordered
  would make them look like digit keys; leaving them flat keeps them secondary. It is
  a hierarchy trade-off, not an error.
- **Empty display** reserves room for a result line that is blank until you press `=`.
  This keeps the layout from jumping when a result appears, but leaves visible empty
  space in the initial state.
- **Operator glyphs** (`÷ × − +`) are lighter than the bold digits. That is the
  intended hierarchy (digits primary); bolding them would flatten the grid.
- **History bar** reads as a text row with a small caret; it is clickable but its
  affordance is subtle.

### Verified

`vite build` succeeds, all 66 logic checks pass, the served module carries the new
segmented-control colour, and an SSR render succeeds.

Design documentation lives in `docs/DESIGN.md` (DESIGN.md format: colour, typography,
spacing, radius and component tokens, written against the implemented v0.6 UI).

---

## Requirements change — structured input, "like Desmos" (2026-11-15)

### What was asked

> "I want the calculator to function similarly to Desmos in the sense that for example
> inputing "/" into it will create a fraction which you can write into the numerator
> and the denominator, and similar things for the powers"

### What this changes

The product stops being a **text field with a parser** and becomes a **two-dimensional
expression editor with a tree**. This is not a feature added on top of the current
implementation; it replaces the input model:

| Area | Before (v0.1–v0.6) | After |
|---|---|---|
| Expression | one string, e.g. `(3/4)+2^5` | a tree of number / binary / fraction / power / root / group nodes |
| `/` key | inserts a `/` character | wraps the current value into a stacked fraction and focuses the denominator |
| `^` key | inserts a `^` character | creates a raised exponent slot and focuses it |
| Precedence | computed by a shunting-yard parser | a property of the tree structure |
| Cursor | caret at the end of a string | a path into the tree (`["left","denominator"]`) |
| Brackets | typed by the user | inserted by the formatter only when displaying text; optional for grouping on screen |
| Editing | delete last character | delete character, or delete the structure when its slot is empty |

### Consequences that must be accepted

1. **Most of the current input layer becomes obsolete.** `lib/input.js`
   (`appendToExpression`, `insertValue`, `removeLastKey`) and the tokenizer in
   `lib/evaluate.js` were built for strings. `evaluateRpn` survives if the tree is
   converted to RPN, otherwise it is replaced by a tree walk.
2. **The 2-hour prototype is no longer representative.** What exists is a working
   linear calculator (v0.6). Structured input is a rewrite of the editing surface,
   not a patch: realistically several focused sessions, and the largest single piece
   of work in the project.
3. **The "3–5 functions" framing needs restating.** The core is now better described
   as five *behaviours* — build a node, insert at the cursor, move the cursor, delete,
   evaluate — rather than five functions.
4. **`docs/DESIGN.md` is now incomplete.** It has no tokens or components for the
   fraction rule, the exponent baseline shift, the empty-slot placeholder, or the
   cursor. It must be extended before the structured UI is styled.
5. **Accessibility risk.** A tree editor with a movable cursor is far harder to expose
   to screen readers than a text input. The current plan is `aria-label` per slot plus
   a spoken summary on focus; this needs verifying, not assuming.

### Open questions — decisions needed before implementation

1. **Depth of parity.** Fractions and powers are named explicitly. Should the first
   version also make `√` and brackets structured (currently `√` is a prefix operator on
   the text), or leave those as they are? Making everything structured is more
   consistent but multiplies the work.
2. **What `/` does with an existing compound.** With `3+4` under the cursor and `/`
   pressed, Desmos treats the whole expression as the numerator. Do we do the same, or
   only wrap the innermost number?
3. **Operators typed inside a slot.** With the cursor in a denominator, does typing `+`
   start a sub-expression inside the denominator (`3/(4+1)`), or does it leave the
   fraction and continue on the base line (`3/4 + 1`)? Desmos does the former; it needs
   an explicit exit (arrow key or click) to do the latter.
4. **Empty-slot placeholders.** A faint dashed box (Desmos-like) or nothing until typed
   into? A visible placeholder makes the "cursor is here" state explicit; nothing keeps
   the expression clean but hides where typing goes.
5. **History click behaviour.** Currently clicking a history row inserts its numeric
   answer. Should it instead restore the whole structure into the editor, so a previous
   fraction can be re-edited?
6. **Do we keep a linear-text escape hatch** (paste `(3/4)+2^5` and have it parsed into
   the tree)? Cheap to leave out, valuable for editing existing answers.
7. **Scope cut for the deadline.** If the week is short, the honest minimum is
   **fractions only** (no structured powers), which still delivers the headline
   behaviour of the request.

---

## v0.7 — structured editor implemented (2026-11-15)

Decisions taken from your answers: **typing continues inside the denominator** until
you press `→` or click elsewhere, **parity is full** (fractions, powers, roots,
brackets), and **rendering is LaTeX** (KaTeX).

### What was built

| Piece | File | Notes |
|---|---|---|
| Expression tree, cursor, insert/delete/navigate | `src/lib/tree.js` | immutable; every operation returns `{ tree, cursor }` |
| Tree -> LaTeX with slot and caret markers | `src/lib/latex.js` | uses `\htmlClass` (KaTeX `trust: true`) |
| Tree -> plain text (history, aria-label) | `src/lib/format.js` | brackets a row only when it contains operators |
| Numeric evaluation | `src/lib/evaluateTree.js` | walks the tree; row precedence is product-over-sum |
| Editable surface | `src/components/ExpressionEditor.jsx` | KaTeX render, click mapped back to a cursor position |

Removed: `src/lib/input.js` and `src/lib/evaluate.js`. The string tokenizer and the
string append helpers have no role in the structured model.

### Behaviour, as agreed

- `/` wraps the value under the cursor into a **fraction** and focuses the empty
  denominator, so typing continues *inside* the fraction.
- `→` (or a click outside the fraction) leaves it; only then does `+` apply to the
  whole fraction. Verified: `3/4` then `+` then `1` gives `3/(4+1)` = 0.6, while
  `3/4` → `→` → `+` → `1` gives `3/4 + 1` = 1.75.
- `^` creates a focused empty **exponent**; `x²` creates an exponent pre-filled with 2.
- `√` creates a **radical** with a focused radicand; `(` creates a **bracket group**
  and `)` leaves it. All four structures nest.
- Backspace deletes a character, or the structure when its slot is empty; deleting an
  empty denominator collapses the fraction back to its numerator rather than losing it.
- Implicit multiplication works like written maths: `2(3+4)` = 14, `2√9` = 6.

### Rendering

KaTeX renders the whole expression from generated LaTeX (`\frac`, `^{}`, `\sqrt`,
`\left(\right)`). Each node and each empty slot is wrapped in an `\htmlClass` span,
which is what lets a click map back to a cursor position; the cursor is a zero-width
span with a blinking border, and empty slots show a dashed box.

### Verification

- `node` engine suite: **48 checks passing** — construction, evaluation, precedence,
  nesting (`1/(2/(3/4))` = 0.375, `(1/2)^3` = 0.125), errors, deletion/collapse,
  memory insertion, LaTeX markers, and a real KaTeX render of the generated LaTeX.
- `vite build` succeeds; SSR render of the full app produces KaTeX markup containing
  the active empty slot.
- Dev server serves every module and `katex.min.css` with HTTP 200.

### Known simplifications (deliberate, not oversights)

1. **The cursor is append-only within a number.** Clicking places the caret before or
   after a node, not between two digits; Backspace always removes the last character.
2. **No up/down arrow navigation.** Moving between numerator, denominator, base and
   exponent is via `←`/`→` in visual order, or by clicking. Desmos also offers up/down;
   that is not implemented.

   _Superseded by v0.8: up/down navigation is now implemented._
3. **History stores text and answer, not the tree.** Clicking a row inserts the numeric
   answer (the earlier behaviour), so a previous fraction is not restored as a structure.

   _Superseded by v0.12: history now stores the tree and its expression target restores
   it; the result target keeps the insert-answer behaviour._
4. **Clicking is node-level, not character-level.** A click lands before or after a
   node depending on which half was clicked.
5. **No linear-paste escape hatch.** Pasting `(3/4)+2^5` is not parsed into a tree.

### Still to do

- `docs/DESIGN.md` does not yet cover the fraction rule, exponent baseline, empty-slot
  placeholder or cursor. That is the next piece of work, per your plan to talk design.

  _Done: `docs/DESIGN.md` was rewritten for the structured editor (see v0.10)._
- The screenshots in this log predate the structured editor, so the visual result of
  v0.7 is unverified by eye.

---

## v0.8 — vertical cursor movement and editor polish (2026-11-15)

### Reported by you

> "up and down arrows are not used to go between the numerator and the denominator and
> the base and the power"

> "a blue rectangle inside an empty text window, which changes into a blue line the
> moment you type something"

> "the scroll bar appears even when the expression is short"

### Fixed

1. **Up/down cursor movement.** `moveVertical` in `lib/tree.js`: arrow up moves to
   the upper row of the structure the cursor is inside (numerator, exponent), arrow down
   to the lower row (denominator, base). The horizontal position is kept proportionally,
   so a cursor at the end of a long numerator lands at the end of the denominator.
   Groups and the top level have no vertical pair, so up/down is a no-op there.
   Verified: fraction denominator -> up -> numerator -> down -> denominator; power
   exponent -> down -> base; typing after moving up into an empty numerator fills it.
2. **The caret reads as a caret.** The focused empty slot no longer draws a filled box:
   it now renders a single blinking blue line, the same caret used between nodes. Empty
   but unfocused slots keep a light outline so it is still obvious what will be filled.
3. **No scrollbar for short expressions.** The surface now measures the rendered
   expression and steps the font size down (1.9rem -> 0.9rem) until it fits, instead of
   growing a scrollbar. Only an expression that is still too long at the minimum size
   scrolls, and the bar is now a thin 6px one.
4. **History rows restore their text.** Entries saved by the older string version had an
   `expression` field instead of `text`, which is why only the answers were
   visible in the panel. The row now falls back across both fields.

### Verification

- Vertical-navigation checks: 12 cases (fraction, power, proportional landing, groups,
  top level, typing after moving) - passing.
- The 48-check engine suite still passes; `vite build` succeeds; SSR render confirms
  the new viewport and active-slot markup.

### Still open

- Very long expressions eventually scroll (with a thin bar) rather than wrap; KaTeX
  output is a single inline block, so wrapping would need layout work.
- Results in scientific notation still print as `1.24e-12` rather than typeset
  powers of ten.
- `docs/DESIGN.md` still does not cover the structure tokens (fraction rule, caret,
  slot). That remains the next task, and the screenshots in this log predate v0.8.

---

## v0.9 — scrollbar root cause, typeset results (2026-11-15)

### Reported by you

> "there is still scrolling issue with short expressions that are non-fractions"

> "yes, typeset the notation"

### 1. The scrollbar was a few pixels of overshoot

The v0.8 fitting loop compared `editor.scrollWidth` with the viewport width and only
shrank when the content was genuinely wider. But the scroll container's
`overflow-x: auto` reacts to the *painted* extent, which includes a pixel of the
caret's border and KaTeX's trailing spacing that the measured width does not count.
So "56" fitted according to the measurement while the browser still saw ~2px of
overflow and raised a bar that stayed scrolled to the right end.

Fixed by making scrolling **opt-in**: the viewport is `overflow-x: hidden` by
default, and the component only adds `.is-overflowing` (which enables scrolling)
when the measured overshoot exceeds 2px. Short expressions can no longer show a bar;
long ones keep the thin 6px one.

### 2. Scientific notation is typeset

Results outside `1e-6`..`1e9` are rendered through KaTeX as
`m \times 10^{n}` instead of the language's `1.245e-12`, including mantissa
rounding roll-over (`9.999999e9` becomes `1 \times 10^{10}`). The result line is
typeset for all values, so plain answers still read as `= 32.75`.

Verified: `1.24543798869e-12` -> `1.24544 \times 10^{-12}`; `32.75` -> `32.75`;
`-2.5e-9` -> `-2.5 \times 10^{-9}`; KaTeX output contains the superscript structure.

### Verification

- 7 notation cases passing; 48-check engine suite passing; `vite build` clean;
  SSR render confirms the viewport starts without `.is-overflowing`.
- Dev server serves the updated CSS and modules.

### Known limitation of this fix

The overflow decision is measured when the expression changes, not when the window
is resized. Resizing the window with a long expression on screen can leave the bar
state stale until the next edit.

---

## v0.9.1 — the empty slot is now literally the caret (2026-11-15)

### Reported by you

> "this is not a line (in the text bar on the first screenshot), or it at least isn't
> the same as the one on the 2nd screenshot. it however is the same as the one in an
> empty fraction"

That was accurate and the cause was architectural, not cosmetic: an empty focused
slot was rendered as a **box** and then restyled into a caret by the CSS rule
`.dsh-empty.dsh-active`. Two different pieces of markup were pretending to be the
same cursor, so they could disagree — and in your screenshots they did: the box rule
from an older stylesheet was still in effect, while the typed caret used the newer
rule.

Checked before changing anything: KaTeX does keep all classes on one span
(`enclosing dsh-t0 dsh-empty dsh-active`), and the stylesheet in the repository was
correct, so this was a stale-stylesheet mismatch rather than a selector bug.

### Fixed

The empty focused slot is no longer styled into a caret — it **is** the caret:

- `lib/latex.js` emits `\htmlClass{dsh-tN dsh-caret}{\,}` for the slot the cursor is
  in, and `\htmlClass{dsh-tN dsh-empty}{\phantom{0}}` only for empty slots the cursor
  is *not* in.
- `App.css` no longer has a `.dsh-empty.dsh-active` rule at all. There is now one
  caret style, used identically by the empty state, inside fractions, and after typed
  digits.

So the empty display, an empty denominator and the caret after `5` are the same
element with the same CSS — they cannot drift apart again.

### Verification

- 7 caret checks: empty root emits a caret and no box; an empty active denominator has
  no box; an inactive empty exponent still shows the quiet box; KaTeX output carries
  the caret class through rendering.
- Engine suite passing (assertion updated to the new contract); `vite build` clean;
  SSR render confirms the initial state contains a caret and no empty box.
- Dev server serves the new `latex.js` and a stylesheet without the old rule.

### If it still looks like a box

The screenshots matched the older stylesheet exactly (filled box, absent
`.expression-viewport` rule), which points at a cached stylesheet in that tab. A hard
reload (Ctrl+Shift+R) is required to pick up the new CSS; the JS-only changes would
otherwise arrive without it.

---

## v0.10 — design system updated for typeset maths (2026-11-15)

Documentation only, plus one one-line CSS alignment. No behaviour changed.

### `docs/DESIGN.md` rewritten around the structured editor

| Area | Change |
|---|---|
| Overview | Describes the two-dimensional editor; states table now covers caret-at-rest, focused vs unfocused empty slot, fraction, power, radical/brackets, and typeset answers |
| Typography | Two families documented: **KaTeX_Main** for mathematics (30.4px ceiling, 14.4px floor, 15.2px for the answer) and the system sans for chrome. 13 levels total |
| Layout | Card width corrected to 420px; display reserves 60px and the answer line 22px; shrink-to-fit rule stated explicitly (shrink first, scroll last) |
| Shapes | Math shapes are declared the renderer's responsibility: no hand-drawn fraction bars, radicals or absolute-positioned exponents |
| Components | 32 tokens: added `caret`, `empty-slot`, `expression-viewport`, `expression-editor`, `expression-editor-shrunk`, `result-value`; removed the old text-based `display-expression` / `display-result` |
| Colours | Prose now names the caret as one of the three legitimate uses of primary blue, and states that mathematics is never tinted |
| Do's and Don'ts | New rules: never restyle a box into a caret; never fake a fraction with borders; typeset results as m × 10ⁿ; don't shrink below 14.4px |

### The one code change

The unfocused empty slot was outlined with `gray-3` while the design tokens define
`border` as `gray-4`. The CSS now uses the `border` token, so the slot outline and
every other hairline in the product are the same grey.

### Verification

Strict validation of `DESIGN.md` with a real YAML parser: 5 blocks, 5 token groups,
13 typography levels, 32 components, **79 references all resolving**, sections in the
specified order, no duplicate headings or top-level keys, and every Dimension-typed
value passing. `vite build` succeeds and the aligned CSS is served.

---

## v0.11 — undo and redo (2026-12-20)

Merged in PR #1 (`feature/undo-redo`).

### What changed

- `lib/useUndoableEditor.js` adds an undo/redo reducer and React hook. A step is a
  snapshot of `{ tree, cursor }`; the stacks are capped at 100 steps. Cursor-only moves
  do not create steps, clearing an already empty expression is ignored, and a new edit
  after undo discards the redo stack.
- `components/EditControls.jsx` adds the Undo and Redo actions under the display. Each
  is disabled while its stack is empty.
- `App.jsx` now keeps the editor in the hook. Undo and redo clear a stale result/error,
  and a separate key listener handles `Ctrl/Cmd+Z`, `Ctrl/Cmd+Shift+Z` and `Ctrl+Y`.
- Clear (`C`/`Esc`) is an undoable expression edit.

### Verification

- `npm run build` succeeds.
- 15 Node assertions cover edits, cursor-only moves, redo invalidation, clearing, the
  100-step bound and undo/redo round trips.
- Headless Chrome pass confirmed the buttons, keyboard shortcuts, disabling states and
  clearing of the stale result.

---

## v0.12 — restore expressions from history (2026-12-20)

Merged in PR #2 (`feature/restore-history-expression`).

### What changed

- Each newly evaluated history entry now stores the expression `tree` alongside
  `text`, `result` and `timestamp`. Restoring reuses the saved tree rather than parsing
  the display string, so fractions, powers, roots and brackets survive.
- A history row is no longer one button. The expression text is a button that restores
  the tree and places the cursor at the end of the root row; the result is a separate
  button that inserts the numeric value, as before.
- Entries saved before this version (no `tree`) render the expression as plain text and
  keep only the insert-result target. When the same expression and result are evaluated
  again, the newest entry's `tree` is refreshed, which upgrades a legacy entry.
- A hint under the History header explains the two targets; for legacy-only history it
  only promises inserting a result. Both targets have explicit accessible labels, and
  hovering underlines the target text.
- Restoring closes the History panel and clears the old result. Restoring or inserting
  is an edit, so it is undoable when the undo branch is present.

### Verification

- `npm run build` succeeds.
- A JSON round trip of `(3/4)+2^(5)` through history storage preserved the fraction and
  power, evaluated to 32.75 and still rendered a caret at the root end.
- Headless Chrome pass restored the expression, inserted the answer and handled a
  legacy entry without a tree.

---

## v0.13 — clear history (2026-12-20)

Merged in PR #3 (`feature/clear-history`).

### What changed

- The History header shows a small `Clear` action while at least one entry exists.
  Clicking it sets the history state to an empty list; the existing persistence effect
  writes `{"history":[]}` to `localStorage`.
- The empty state (`Nothing yet.`) appears, the count badge returns to 0 and the Clear
  action disappears.
- Clear is intentionally outside the expression undo stack and has no confirmation;
  the list holds at most five entries.

### Verification

- `npm run build` succeeds.
- Headless Chrome pass confirmed the Clear action, the empty state and the cleared
  `calculator.history` value.

---

## v0.14 — copy result (2026-12-20)

Merged in PR #4 (`feature/copy-result`).

### What changed

- `Display.jsx` adds a small Copy action beside the typeset answer. It writes
  `String(result)` — the plain numeric value, not the LaTeX — through Mantine's
  `useClipboard` hook.
- The label becomes `Copied` for 1.5 seconds. If the clipboard API rejects, the label
  becomes `Copy failed` and the action uses the danger colour; retrying is possible.
- The action is keyed by the result so a previous confirmation cannot appear beside a
  new answer. It is not rendered while the result line is empty or showing an error.
- Copy requires a secure context and clipboard permission; failures are visible rather
  than silent.

### Verification

- `npm run build` succeeds.
- Headless Chrome pass with a clipboard stub captured `32.75`, confirmed the `Copied`
  label and confirmed the action disappears when the result is cleared.

### Combined check

Before the PRs were opened, the four branches were merged locally in the order
#1 → #2 → #3 → #4 with no conflicts. The combined branch built successfully and a
headless Chrome scenario covered typing `(3/4)+2^5`, evaluating, copying, undo/redo by
button and keyboard, restoring/inserting from history, clearing history and a legacy
history entry.

---

## v0.14.1 — documentation synced for the core-editing set (2026-12-20)

Documentation only; no application code changed.

### PRD

- Added the three new usage scenarios (undo/redo, restoring and inserting from history,
  copying a result) and extended the screen inventory, core features, interface
  elements and success metrics.
- Corrected the current storage model: the expression is a tree of rows; a history
  entry stores `tree`, `text`, `result` and `timestamp`, and legacy entries without a
  tree are documented as answer-only.
- Replaced the planned per-node component tree with the actual module layout, including
  `EditControls.jsx` and `useUndoableEditor.js`.
- Added persistence checks and a section of tests for undo/redo, history restore/clear,
  legacy entries and copying.
- Logged v0.11–v0.14 with the corresponding PRs and marked the old "history stores no
  tree" simplification as superseded.
- Corrected the "Read this first" note at the start of the log, which still claimed the
  structured editor had not been started.

### Design system

- Added the empty/evaluated/history-cleared states and the new element order, with the
  Undo/Redo strip between display and mode switch.
- Added the `text-action` and `action-disabled` colour roles and the `action-label`
  typography level (14 levels total).
- Added component tokens for the edit, result and history actions plus the history
  hint (41 components total).
- Documented secondary actions as text actions rather than keys: no fill at rest, no
  primary blue, 12px labels, 30px Undo/Redo and 22px Copy/Clear heights.
- Updated the danger role to cover Clear history and Copy failed, and documented the
  two history targets and the legacy fallback.

### Verification

- Strict YAML parsing: 5 token groups, 14 typography levels, 41 components, 24 colour
  tokens, **96 references all resolving**, expected heading order, no duplicate
  headings.
- The PRD JSON example parses as valid JSON; all code fences are balanced.
- `git diff` touches only `docs/PRD.md` and `docs/DESIGN.md`.

---

## v0.15 — constants, nth root and absolute value (2026-12-20)

Merged in PR #6 (`feature/scientific-extensions`), with three commits.

### What changed

- **Constants.** Added a `constant` node with `name: 'pi' | 'e'`. It is inserted as an
  atom (not merged into a neighbouring number), renders as `\pi` / `e` through KaTeX,
  evaluates with `Math.PI` / `Math.E`, and is multiplied implicitly when adjacent to
  another operand (`2π`). The Scientific keypad gained `π` and `e`.
- **nth root.** Added an `nthRoot` structure with `index` and `radicand` rows. Pressing
  `ⁿ√` with an operand on the left wraps that operand as the degree and focuses the
  radicand; an empty expression focuses the degree slot first. Degree and radicand are
  separate click targets; up/down moves between them. Degree is required to be a
  positive integer; odd roots of negative radicands are calculated and even roots of
  negative radicands are rejected.
- **Absolute value.** Added an `absolute` structure with a `content` row, rendered as
  `\left|…\right|`. It evaluates through `Math.abs`, supports nesting, and its bars size
  themselves. The key is labelled `|x|`.
- **Keypad.** Scientific mode now has two rows of four teal keys: `π e √ ⁿ√` and
  `x² |x| ( )`. Constants and the new structures use the existing tree edit path, so
  undo/redo, history restoration, persistence and copy-result work without special
  cases. No letter or punctuation shortcuts were added for the scientific keys.

### Verification

- `npm run build` succeeds.
- Node checks for the three features: **12** constant assertions, **21** nth-root
  assertions, **14** absolute-value assertions, plus a **12**-check combined pass
  covering JSON history round-trip, KaTeX rendering, `|3-8|`, `∛8` and invalid degrees.
- Headless Chrome pass: enabled Scientific mode, built
  `|π-3|+∛8 = 2.14159265359`, checked the two-row key order, undo/redo across the new
  structures, copy result, history restoration, and the `e` key.

---

## v0.15.1 — documentation synced for scientific extensions (2026-12-20)

Documentation only; no application code changed.

### PRD

- Added the constants/nth-root/absolute-value usage scenario, extended the screen
  inventory, core features, interface elements and scientific-layout description.
- Removed π, e, nth roots and absolute-value bars from the deferred list; variables and
  the remaining advanced structures stay deferred.
- Added `constant`, `nthRoot` and `absolute` to the expression-model table and noted
  that they need no storage migration. Added decisions, test cases and success metrics
  for the three features.
- Logged v0.15 and this v0.15.1 documentation sync.

### Design system

- Added nth-root, absolute-value, constant and Scientific-mode states, plus the
  two-row scientific key sequence.
- Documented the scientific panel's two-row grid, its place in the element order and
  the extended scientific key list.
- Added a rule that constants and new structures are KaTeX mathematics, not chrome,
  and updated the typesetting Do's.
- No new design tokens were needed; the existing scientific key role covers all eight
  scientific keys.

### Verification

- Strict YAML parsing: 5 token groups, 14 typography levels, 41 components, 24 colour
  tokens, **96 references all resolving**, expected heading order, no duplicate
  headings.
- The PRD JSON example parses as valid JSON; all code fences are balanced.
- `git diff --check` is clean and the change touches only `docs/PRD.md` and
  `docs/DESIGN.md`.

---

## v0.15.2 — arbitrary power key and keyboard e (2026-12-20)

Follow-up to v0.15 after review feedback: an nth-root key existed, but there was no
button for a general power, and e could not be typed from the keyboard.

### What changed

- The Scientific panel now shows three rows of three keys: `π √ x²` / `e ⁿ√ xⁿ` /
  `|x| ( )`. The grid uses three columns so nine full-size keys stay balanced; the main
  keypad remains four columns.
- Added the `xⁿ` key. It invokes the existing empty-power operation (`^`), so typing the
  exponent continues in the raised slot; `x²` still pre-fills 2.
- The keyboard handler now inserts e for the Latin letter `e`, the Cyrillic letter `е`
  and the physical `KeyE` position, regardless of the active keyboard layout. The e key
  title shows the shortcut.
- The PRD and design system were updated in the same change: release notes, interface
  list, scientific-panel order, decisions, tests, success metrics and the new log entry.

### Verification

- `npm run build` succeeds.
- Headless Chrome pass confirmed the nine-key order, built `2^10 = 1024` with the `xⁿ`
  key, and confirmed that pressing `e` inserts Euler's number
  (`2.71828182846` after Enter).
- The e shortcut was checked with the Latin character, Cyrillic `е` and the physical
  `KeyE` code.

---

## v0.16 — live result preview (2026-12-20)

### What changed

- `App` derives a non-committing preview from the current tree with `useMemo`. Evaluation
  errors (incomplete structures, division by zero, invalid degrees and so on) simply
  mean there is no preview.
- `Display` typesets the preview as `≈ result` in the answer line. A committed `=`
  result takes precedence and keeps the Copy action; the preview has no Copy. The
  22px answer line and the result typography are reused, so the card does not grow.
- Preview is only provisional:

  - it creates no history entry;
  - it is not written to localStorage;
  - it cannot be copied;
  - invalid input shows no live `Error`; pressing Enter still reports `Error`.

- Editing a committed expression clears its `=` answer and returns to the preview.
  Memory recall (`MR`) now also clears the committed result before inserting its value,
  so it cannot leave a stale answer beside the changed expression.
- The PRD and design system were updated in the same change.

### Verification

- `npm run build` succeeds.
- Headless Chrome checks confirmed that a preview appears only for complete valid
  expressions, that `2+3` previews `≈ 5` without history or Copy, that Enter produces
  `= 5` with Copy and a history entry, and that editing returns to preview.
- Additional browser checks covered division by zero (no preview, then `Error` on
  Enter), memory recall returning to preview, and `|π-3|+∛8` previewing
  `≈ 2.14159265359` before Enter.

---

## v0.17 — mock accounts and per-account history (2026-12-20)

### What changed

- Added a quiet account bar above the calculator card. A guest sees `Sign in`; a signed-in
  user sees `Signed in as <name>` and `Sign out`. The calculator itself stays usable
  without an account.
- Added `components/AuthControls.jsx`: a Mantine modal with **Sign in / Create account**
  modes, username, password, password confirmation, inline errors and a loading state.
  A fresh browser defaults to Create account; surviving accounts default to Sign in.
- Added `lib/mockAuth.js`: local accounts under `calculator.users`, PBKDF2-SHA-256
  password hashes with per-account random salts and 100,000 iterations, a session id
  under `calculator.session`, and per-account history keys under
  `calculator.history.<userId>`. Guest history remains under `calculator.history`.
- `App` keeps the current account and its history in one React state object, writes the
  previous profile's history before switching, and loads the next profile's history.
  Signing in from guest mode keeps the current expression; signing out clears the
  expression, result, error, memory and undo/redo stacks before guest history returns.
  Signing out does not delete the account or its saved history.
- Keyboard shortcuts are ignored while focus is inside the auth dialog or any form
  control, so typing a password cannot edit the calculator. The open dialog also blocks
  Enter/Backspace/Escape from reaching the calculator's key handler.
- The modal is explicitly local and demo-only. Passwords are not stored as plain text,
  but all account data is still readable and alterable in browser storage.

### Verification

- `npm run build` succeeds.
- Node checks: 21 auth/reset assertions covering username/password validation, duplicate
  accounts, wrong password, hashed storage without plaintext, session persistence,
  distinct history keys and the undo-stack reset.
- Headless Chrome checks covered registration, session and history after reload, sign-out
  clearing the editor and undo stack, guest history under its own key, Bob not seeing
  Alice's or guest history, wrong-password feedback, and keyboard input inside the
  dialog not reaching the calculator.
- The PRD and design system were updated in the same change. The mock has no server:
  clearing site data removes accounts, sessions and histories, and there is no password
  recovery or cross-device sync.
- Documentation validation: 5 token groups, 14 typography levels, 41 components, 24
  colour tokens, 96 references resolving, both PRD JSON blocks valid, and code fences
  balanced. The account bar and dialog reuse existing tokens, so no new design token was
  required.

---

## v0.18 — automated tests, CI/CD and GitHub Pages (2026-12-20)

### What changed

- Added a Vitest 5 test suite with React Testing Library and jsdom. The tests cover the
  app smoke state, preview → Enter commit → edit, structured fraction/power input,
  division-by-zero error timing, evaluator edge cases, local account hashing, session
  behavior and separate per-account history keys. It also drives the account modal:
  register, commit a calculation, sign out (editor cleared), then sign in through the
  wrong-password error and a successful retry. Test count: 14 in 3 files.
- Added `npm test` (single run) and `npm run test:watch`; added the Vitest configuration
  and shared jsdom/Crypto setup to `vite.config.js` and `src/test/setup.js`.
- Added `.github/workflows/ci-cd.yml`: on pull requests and pushes to `main` it installs
  with `npm ci`, runs the tests and builds with `npm run build`. On `main` (and manual
  dispatch from `main`) it uploads the verified `calculator-react/dist` artifact and
  deploys it to GitHub Pages. The workflow / `github-pages` environment is the CD path.
- Production builds now use relative asset URLs (`base: './'`) for the repository
  subpath; local development still uses `/`.
- Enabled GitHub Pages with GitHub Actions as the source at
  https://gsukhanov.github.io/ux-design-calculator/ and made the repository public, as
  required for the course delivery.
- Added a root `README.md` with the live link, local setup, test commands, mock-account
  limitations and CI/CD description. The product PRD and this log were updated; the
  design system needed no change because delivery infrastructure adds no visual token.

### Verification

- `npm test` passes: 3 files, 14 tests.
- `npm run build` succeeds and emits relative asset URLs for the Pages subpath.
- The Vitest suite runs with the `threads` pool and jsdom; Mantine's browser dependencies
  (matchMedia, ResizeObserver, scrollIntoView) are stubbed in the test setup, and a Node
  Web Crypto fallback is used when jsdom has no SubtleCrypto.
- The workflow is configured to make the upload/deploy steps depend on `npm test` and
  `npm run build`; the PR check run and the post-merge Pages deployment are the
  end-to-end verification of the pipeline.
