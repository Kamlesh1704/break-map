# CLAUDE.md

## Project purpose

Breakmap is a TypeScript CLI (and later a GitHub Action) that detects breaking changes between two OpenAPI specs, then uses ts-morph to trace which React components and hooks use the changed fields. The design source of truth is the Notion "Breakmap" space (PRD, TDD, ADRs).

Pipeline: spec loader -> diff engine -> type mapper -> reference tracer -> impact graph -> fix suggester -> reporters.

## Folder structure

```
packages/
  core/   @breakmap/core  pure library: all the logic
  cli/    breakmap        thin CLI on top of core (depends on core via workspace:*)
docs/
  BUILD-PLAN.md   the build plan and progress tracker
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

## Build plan (read this first, every prompt)

The step-by-step plan and our progress live in `docs/BUILD-PLAN.md`.

- At the start of every prompt, read `docs/BUILD-PLAN.md` and check it against the repo (`git log`, `git status`, the code).
- Begin your reply with one short line: the current phase, the last finished step, and the next step. Skip it only for trivial questions that have nothing to do with the build.
- If the user's request is not the next step, do what they asked, then say how it fits the plan (or that it is off-plan).
- When a step is finished and its "Done when" check passes, tick it in the plan and update "Where we are" in the same commit.
- If the plan and reality disagree (a ticked step that is broken, or work done that is not in the plan), tell the user and fix the plan.
- Steps marked 🔒 are core logic and 📦 need a new dependency. The rules below still apply to them: explain first, wait to be asked, ask before adding dependencies.

## Rules for Claude

- Explain your approach before writing any core logic (diff engine, tracer).
- Never write the diff engine or the reference tracer without me asking.
- Ask before adding any new dependency, and pin exact versions.
- Keep changes small and focused.

## Engineering rules (always apply)

Detailed rules live in `.claude/rules/`. Read and follow them on every task:

@.claude/rules/architecture.md
@.claude/rules/coding-standards.md
@.claude/rules/security.md
@.claude/rules/performance.md
@.claude/rules/testing-and-quality.md

`.claude/rules/frontend-components.md` loads automatically for UI files (reusable compound components, accessibility).

Non-negotiables: security first (all external input is untrusted), reusable by default, performance-aware, feature-first folders, tests with every change. If a request conflicts with these rules, say so before proceeding.

Helpers: `/review-standards` audits current changes, `/new-component <name>` scaffolds a reusable component, and the `security-reviewer` agent does a focused security pass.
