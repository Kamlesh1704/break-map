# CLAUDE.md

## Project purpose

Breakmap is a TypeScript CLI (and later a GitHub Action) that detects breaking changes between two OpenAPI specs, then uses ts-morph to trace which React components and hooks use the changed fields. The design source of truth is the Notion "Breakmap" space (PRD, TDD, ADRs).

Pipeline: spec loader -> diff engine -> type mapper -> reference tracer -> impact graph -> fix suggester -> reporters.

## Folder structure

```
packages/
  core/   @breakmap/core  pure library: all the logic
  cli/    breakmap        thin CLI on top of core (depends on core via workspace:*)
```

Planned later (not created yet): `packages/action`, `packages/report-ui`, `apps/demo-app`, `fixtures/`.

Root files: `tsconfig.base.json` (strict, extended by each package), `eslint.config.js`, `.prettierrc.json`, `commitlint.config.js`, `.husky/` (git hooks).

## Commands

```bash
pnpm install
pnpm build                              # build all packages
pnpm test                               # run all tests
pnpm lint                               # eslint
pnpm typecheck                          # tsc --noEmit in each package
pnpm format                             # prettier --write
pnpm --filter @breakmap/core test       # one package
```

Git hooks: pre-commit runs lint-staged (lint + format), commit-msg runs commitlint, pre-push runs typecheck + tests.

## Coding conventions

- TypeScript strict mode; no `any` (use `unknown` and narrow).
- ESM only; relative imports include the `.js` extension.
- Keep `core` pure: small functions, no hidden global state, no I/O outside loaders.
- Use custom error classes for expected failures (e.g. `SpecLoadError`).
- Tests live next to the source as `*.test.ts` (Vitest).
- Formatting is Prettier's job; don't hand-format.

## Conventional commits

Format: `type(scope): description`. Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`. Scopes: `core`, `cli`, `repo`. Example: `feat(core): detect likely renames`.

## Rules for Claude

- Explain your approach before writing any core logic (diff engine, tracer).
- Never write the diff engine or the reference tracer without me asking.
- Ask before adding any new dependency, and pin exact versions.
- Keep changes small and focused.
