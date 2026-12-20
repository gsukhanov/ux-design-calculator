# UX Design Calculator

[![CI/CD](https://github.com/gsukhanov/ux-design-calculator/actions/workflows/ci-cd.yml/badge.svg)](https://github.com/gsukhanov/ux-design-calculator/actions/workflows/ci-cd.yml)

A small structured calculator built with React, Vite, Mantine and KaTeX. It edits
two-dimensional mathematical expressions: fractions stack, powers rise, radicals and
absolute-value bars grow with their content, and the expression stays editable after it
is evaluated.

- **Live version:** https://gsukhanov.github.io/ux-design-calculator/
- **Repository:** https://github.com/gsukhanov/ux-design-calculator
- **CI/CD:** https://github.com/gsukhanov/ux-design-calculator/actions/workflows/ci-cd.yml

## What it does

- Typing or clicking builds a structured expression; it is not a plain text field.
- Live preview (`≈`) while editing; Enter commits the answer (`=`), adds it to History
  and offers Copy.
- Fractions, powers, square and nth roots, absolute value, brackets, π and e.
- Memory keys, Undo/Redo, history restore, insert-answer and Clear.
- History persists in localStorage, with five entries per profile.
- Optional local demo accounts: guest history uses `calculator.history`, while each
  account uses `calculator.history.<userId>`.
- Keyboard input, including Ctrl/Cmd+Z and Ctrl/Cmd+Shift+Z, works throughout the
  calculator; shortcuts are suspended while you type in the account form.

## Run locally

Requirements: Node.js 22.12 or newer (or Node.js 24+ / 26) and npm.

```bash
cd calculator-react
npm ci
npm run dev
```

Open http://127.0.0.1:5173/.

## Tests

The automated suite uses Vitest 5, React Testing Library and jsdom.

```bash
cd calculator-react
npm test          # single run, used by CI
npm run test:watch
```

The tests cover the app smoke state, live preview and commit, structured fraction/power
input, division-by-zero handling, evaluator edge cases, local mock-account registration
and the account form's sign-in/sign-out behavior. There are 14 tests in 3 files.

## Build and preview

```bash
cd calculator-react
npm run build
npm run preview
```

The production build uses relative asset URLs so it can be served from a GitHub Pages
subpath.

## Accounts and data

The account form is a **local demo**, not real authentication. Accounts, password
hashes and history live in this browser's localStorage. Passwords are hashed with
PBKDF2-SHA-256 and a per-account random salt, but anyone with browser storage access can
inspect or alter the data. Do not use a real password.

- Signing out keeps the account's history but clears the current expression, result,
  memory and undo stack.
- Guest history is separate from account history and is not copied automatically.
- Clearing site data removes accounts, sessions and histories.
- There is no server, password recovery or cross-device sync.

## CI/CD

`.github/workflows/ci-cd.yml` runs on pull requests, pushes to `main` and manual dispatch:

1. `npm ci`
2. `npm test`
3. `npm run build`

On `main`, the verified build is uploaded as a GitHub Pages artifact and deployed to the
`github-pages` environment. The deployed site is
https://gsukhanov.github.io/ux-design-calculator/.

## Documentation

- [Product requirements and implementation log](docs/PRD.md)
- [Design system](docs/DESIGN.md)
