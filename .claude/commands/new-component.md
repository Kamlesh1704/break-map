---
description: Scaffold a reusable compound React component following the project pattern
argument-hint: <component-name> (e.g. accordion, tabs, dialog)
---

Create a reusable component named `$ARGUMENTS` following `.claude/rules/frontend-components.md`.

First explain the plan briefly (parts, props, state ownership, a11y pattern). Then create, in
`components/ui/$ARGUMENTS/`:

- Root, parts, context (with a guarded `use...Context` hook), and a headless `use-$ARGUMENTS.ts` hook
- `index.ts` exporting the compound component (`Object.assign(Root, { Item, ... })`)
- Controlled and uncontrolled support, `asChild`/`as` where useful, ref forwarding, `className` merging
- WAI-ARIA keyboard behaviour and focus management
- Tests (Testing Library + axe): keyboard, controlled/uncontrolled, hostile-string rendering

Do not add any dependency without asking first. Keep it domain-agnostic.
