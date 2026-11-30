# Coding standards

Complements the "Coding conventions" in the root CLAUDE.md. Where they overlap, CLAUDE.md wins.

## TypeScript

- Strict mode is on, including `noUncheckedIndexedAccess` and `exactOptionalPropertyTypes`. Never weaken tsconfig to make code compile.
- No `any`, no `@ts-ignore`. `@ts-expect-error` only with a one-line reason and only in tests.
- No non-null assertions (`!`) and no `as` casts on external data. Narrow with type guards or validate with a schema.
- Data crossing a trust boundary (files, network, argv, env, parsed YAML/JSON) is `unknown` until validated.
- Prefer `readonly` and immutable data. Do not mutate function arguments.
- Prefer discriminated unions over optional-field bags: `{ kind: 'removed' } | { kind: 'renamed'; to: string }`.
- Exhaustive `switch` on unions with a `never` check in the default branch.
- Use `import type` for type-only imports (`verbatimModuleSyntax` is on).
- Export types from the file that owns them. Do not duplicate a type; derive it (`ReturnType`, `Pick`, `z.infer`).

## Functions and design

- Small, pure, single-purpose functions. Inject dependencies (file reader, clock, logger) instead of importing globals.
- No hidden global state, no module-level mutable variables, no singletons.
- Expected failures: throw a custom error class that extends a package base error (`SpecLoadError`), with a stable `code` and a safe message. Unexpected failures propagate.
- Never swallow errors (`catch {}`). Either handle meaningfully or rethrow with `cause`.
- Never use `console.log` in `core`. Accept a logger interface or return data.
- Magic numbers and strings become named constants in the module that owns them.
- Comments explain why, not what. Delete commented-out code. TODOs need an owner or issue reference.
- Public functions and exported types get a short TSDoc comment.

## Dependencies

- Ask before adding any dependency. When approved, pin the exact version (no `^` or `~`).
- Before proposing one, check: can the standard library do it? Is it maintained, small, and widely used? Does it have known advisories? What does it add to install size and startup time?
- Dev-only tools go in `devDependencies`. Shared dev tooling lives in the root `package.json`.

## Workflow rules specific to this project

- Explain the approach before writing any core logic. Never write the diff engine or the reference tracer unless asked.
- Keep changes small and focused: one concern per change, no drive-by refactors.
- Do not hand-format. Prettier and ESLint own style. Run `pnpm lint` and `pnpm format` instead of arguing about it.
- Follow existing patterns in neighbouring files before introducing new ones.
