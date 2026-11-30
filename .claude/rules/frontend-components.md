---
paths:
  - 'packages/report-ui/**'
  - 'apps/**'
  - '**/*.tsx'
---

# Frontend and reusable component rules

Applies to every React/UI file. Goal: components that can be dropped in anywhere and customized
without editing their source.

## Reusability principles

1. **Compose, don't configure.** Prefer the compound component pattern over a prop-per-feature API.
2. **Headless logic, swappable UI.** Put behaviour (state, keyboard, ARIA) in a hook or context. Styling stays separate.
3. **Controlled and uncontrolled.** Support both (`value`/`onValueChange` and `defaultValue`).
4. **Polymorphism.** Allow an `asChild` or `as` prop so consumers choose the element without losing behaviour.
5. **No business logic in primitives.** Primitives know nothing about OpenAPI or Breakmap. Domain components compose primitives.
6. **Forward refs and spread remaining props** (`...rest`) onto the root element; merge `className`; compose event handlers (call the consumer's handler, then ours).
7. **No hardcoded copy, colors, or sizes.** Take text via props/children, style via design tokens (CSS variables).
8. **Rule of three.** Extract a shared component on the second or third real use, not speculatively. But anything that is clearly a UI primitive (Accordion, Dialog, Tabs, Tooltip, Badge, Button) is built reusable from day one.

## Layers and folders

```
src/
  components/
    ui/                       generic primitives, zero domain knowledge
      accordion/
        accordion.tsx         root + context + compound parts
        accordion-item.tsx
        accordion-trigger.tsx
        accordion-content.tsx
        use-accordion.ts      headless state/keyboard logic
        accordion.test.tsx
        accordion.module.css
        index.ts              exports { Accordion } with parts attached
    domain/                   built from ui/ primitives (ImpactTree, ChangeBadge)
  features/                   feature slices (impact-explorer/, diff-summary/) with own components, hooks, types
  hooks/                      generic reusable hooks (useControllableState, useMediaQuery)
  lib/                        framework-agnostic helpers (format-path.ts)
  styles/                     tokens.css, globals.css
```

Dependency direction: `features` -> `components/domain` -> `components/ui` -> `hooks`/`lib`. Never upward.

## Compound component pattern (reference implementation)

Every multi-part component follows this shape:

```tsx
// accordion/index.ts
export const Accordion = Object.assign(AccordionRoot, {
  Item: AccordionItem,
  Trigger: AccordionTrigger,
  Content: AccordionContent,
});

// usage: works for single/multiple, controlled/uncontrolled, any content
<Accordion type="single" collapsible defaultValue="a">
  <Accordion.Item value="a">
    <Accordion.Trigger>Breaking changes</Accordion.Trigger>
    <Accordion.Content>...</Accordion.Content>
  </Accordion.Item>
</Accordion>;
```

- State lives in the root and is shared through a typed context; a custom `useAccordionContext()` throws a clear error when used outside the root.
- Parts are independently stylable and orderable. Consumers can wrap or replace any part.
- The same approach applies to Tabs, Dialog, Menu, Select, Tree, Card, and so on.

## Component quality bar

- Function components + hooks only. Props typed with an exported interface; extend native element props (`ComponentPropsWithoutRef<'button'>`).
- A component does one thing. Over ~150 lines or more than ~7 props means split it.
- Side effects in `useEffect` only when syncing with external systems. Derive state during render instead. Always clean up subscriptions.
- Lists use stable ids as `key`, never array index for reorderable data.
- Error and loading and empty states are designed, not afterthoughts. Wrap feature roots in an error boundary.
- Prefer CSS variables and CSS Modules (or the chosen styling system) over inline styles. No `!important`.

## Accessibility (required, not optional)

- Semantic HTML first (`button`, `nav`, `main`, `ul`), ARIA only to fill gaps.
- Full keyboard support and visible focus. Follow the WAI-ARIA Authoring Practices pattern for each widget (roles, `aria-expanded`, `aria-controls`, roving tabindex, Escape to close).
- Manage focus for dialogs (trap and restore). Respect `prefers-reduced-motion` and `prefers-color-scheme`.
- Color is never the only signal. Meet WCAG 2.2 AA contrast.
- Every interactive element has an accessible name. Images have `alt`.

## Frontend security (see also security.md)

- No `dangerouslySetInnerHTML`, no `innerHTML`. Treat all spec-derived strings as untrusted text.
- Validate link schemes before rendering `href`. Add `rel="noopener noreferrer"` on external links.
- No secrets in client code. Do not store tokens in `localStorage`.

## Testing components

- Test behaviour through the DOM with Testing Library: roles and accessible names, not class names or implementation details.
- Cover: keyboard interaction, controlled and uncontrolled modes, a11y (axe), and one malicious-string render (`<img onerror>` stays inert).
