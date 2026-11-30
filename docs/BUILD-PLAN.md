# Breakmap build plan

This is the single source of truth for **what we build, in what order, and how far we are**. It is derived from the Notion Breakmap space (PRD milestones, TDD, ADRs, Risk Register). If this file and Notion disagree, tell Kamlesh and fix whichever is stale.

## How to use this file

- Claude reads this file at the start of every prompt (see CLAUDE.md), says where we are and what is next, and ticks boxes when a step is finished and verified.
- A step is **done** only when its "Done when" check passes. Tick it in the same commit that finishes it.
- Steps marked 🔒 are **core logic** (diff engine, tracer and things built on them). Per CLAUDE.md, Claude explains the approach first and does not write them until Kamlesh asks.
- Steps marked 📦 need a **new dependency**. Claude asks first and pins an exact version.
- One step = one small branch and PR (`type/short-name`). Keep changes small.

## Where we are

**Current phase:** Phase 0, finishing foundations
**Last finished step:** 0.8 (repo pushed to GitHub)
**Next step:** 0.9 (confirm CI is green), then Phase 1
**Last updated:** 2026-11-30

## Phase 0. Foundations

Goal: a clean repo where every change is checked automatically.

- [x] 0.1 pnpm workspaces monorepo: `packages/core` (`@breakmap/core`) and `packages/cli` (`breakmap`)
- [x] 0.2 Strict TypeScript (`tsconfig.base.json`), ESLint flat config, Prettier
- [x] 0.3 Vitest in core with a placeholder test
- [x] 0.4 Husky + lint-staged + commitlint (pre-commit, commit-msg, pre-push)
- [x] 0.5 `CLAUDE.md`, `README.md`, `.claude/` rules and skills
- [x] 0.6 GitHub Actions CI workflow (lint, format, typecheck, test, build)
- [x] 0.7 Personal SSH key and git identity for this repo
- [x] 0.8 Repo pushed to `Kamlesh1704/break-map`
- [ ] 0.9 First CI run is green on GitHub. **Done when:** the Actions tab shows a passing run on `main`
- [ ] 0.10 Branch protection on `main`: PR required, `check` job required. **Done when:** a direct push to `main` is rejected
- [ ] 0.11 Decide Node support. The PRD says Node 20 and 22, but `engines` is `>=24`. **Done when:** PRD and `package.json` agree (see Decisions)

## Phase 1. Prove the core idea (risk R10, TDD section 14)

Goal: find out early whether ts-morph's `findReferencesAsNodes()` is reliable enough for this product, **before** building the CLI or UI. If it fails, the design changes.

- [ ] 1.1 📦 Add `ts-morph` to core (exact version, Kamlesh approves)
- [ ] 1.2 `fixtures/` with small React + TypeScript projects, one per pattern: direct access, optional chaining, destructuring, destructured props, custom hook, TanStack Query hook, one level of props, `any`-typed value. Each has an `expected.json` listing the usages that must be found
- [ ] 1.3 🔒 Throwaway proof-of-concept script: for `User.phone`, list every reference ts-morph finds. **Done when:** a written result says which fixture patterns pass and which fail
- [ ] 1.4 Record the outcome in `docs/poc-results.md` and add an ADR in Notion if the design changes
- **Gate:** only continue to Phase 3 tracing work if the proof of concept holds, or after the design is adjusted

## Phase 2. Shared types and errors (v0.1 groundwork)

Goal: agree the data shapes once, so every later piece fits together.

- [ ] 2.1 Types in core from TDD section 5: `Severity`, `ChangeKind`, `ApiChange`, `Usage`, `ImpactNode`, `ImpactEdge`, `ImpactResult`, `ImpactReport`
- [ ] 2.2 Custom error classes: `SpecLoadError`, `ConfigError`, `TypeMappingError`
- [ ] 2.3 Exit-code constants (0 pass, 1 breaking impact, 2 tool error) and a small test for them

## Phase 3. Spec diffing (milestone v0.1: US-01, US-02)

Goal: `breakmap check --base old.yaml --head new.yaml` lists and classifies every API change.

- [ ] 3.1 📦 Add `@apidevtools/swagger-parser` (exact version, Kamlesh approves)
- [ ] 3.2 Spec loader: parse YAML/JSON, resolve `$ref`, turn 2xx responses into a `SchemaNode` tree with stable paths like `GET /users/{id} → 200 → address.city`. Keep the schema component name on each node. Invalid spec gives `SpecLoadError`
- [ ] 3.3 🔒 Diff engine (written from scratch, ADR-006): walk both trees, match by path, produce `ApiChange`s
- [ ] 3.4 🔒 Classification table from PRD 7.2: removed, type changed, optional/nullable, enum added/removed, endpoint removed, field added, became required
- [ ] 3.5 🔒 Rename detection: removed + similar new sibling of the same type, name similarity (word tokens + Levenshtein), confidence score
- [ ] 3.6 Tests for each change type, using small spec pairs. Cross-check a few against `oasdiff` as a reference only
- [ ] 3.7 CLI `check` command (commander): `--base`, `--head`, exit codes. 📦 Add `commander`
- [ ] 3.8 Terminal reporter: grouped by endpoint, coloured by severity, respects `NO_COLOR`
- [ ] **Milestone v0.1 done when:** US-01 and US-02 acceptance criteria in the PRD pass, including exit code 2 for an invalid spec

## Phase 4. Impact tracing (milestone v0.2: US-03, US-10)

Goal: for each breaking change, show which components and hooks use the field.

- [ ] 4.1 🔒 Type mapper: map a changed field to a TypeScript property. Order: generated types (`openapi-typescript`), then same-name interface or alias, then `typeMap` config override. Follow nested paths like `address.city`
- [ ] 4.2 🔒 Reference tracer: load the project once, find the property, call `findReferencesAsNodes()`, record file, line, column, snippet
- [ ] 4.3 🔒 Container classification: walk up to the enclosing function and label it component (PascalCase + returns JSX), hook (`use*`) or function
- [ ] 4.4 🔒 "Could not trace": list usages typed `any`, `unknown` or cast with `as`
- [ ] 4.5 Missing type: report "type not found" and suggest `typeMap`; never crash
- [ ] 4.6 Fixture suite (from 1.2) wired into Vitest with expected results
- [ ] 4.7 Accuracy script: precision and recall across fixtures. **Target:** precision ≥ 90%, recall ≥ 85%
- [ ] 4.8 Add impact output to the CLI `check` command and the terminal reporter
- [ ] **Milestone v0.2 done when:** US-03 and US-10 acceptance criteria pass and the accuracy targets are met

## Phase 5. Reports, graph and GitHub Action (milestone v0.3: US-04, US-05)

Goal: the result shows up on every pull request, and CI can block a bad merge.

- [ ] 5.1 🔒 Impact graph builder: nodes (field, hook, component, function), edges (`usedBy`, `calledBy`, `rendersChild`), BFS with a visited set and max depth 3, hooks followed to the components that call them
- [ ] 5.2 JSON reporter following the `ImpactReport` schema (`--json`, `--out`)
- [ ] 5.3 Markdown reporter with the hidden `<!-- breakmap -->` marker
- [ ] 5.4 `failOn` levels (`breaking`, `potentially-breaking`, `never`) and exit code 1
- [ ] 5.5 📦 `packages/action`: reads the base spec with `git show origin/<base>:<path>`, runs the CLI, posts or updates one PR comment through Octokit. Permissions `contents: read`, `pull-requests: write` only
- [ ] 5.6 Try the Action on a test PR. **Done when:** a second push updates the same comment instead of adding a new one
- [ ] **Milestone v0.3 done when:** US-04 and US-05 acceptance criteria pass

## Phase 6. Fix suggestions, report UI and demo app (milestone v0.4: US-06, US-07)

- [ ] 6.1 Rule-based fix suggester: rename, removal, type change, nullable, enum added (TDD 4.5)
- [ ] 6.2 📦 `apps/demo-app`: React + Vite + TanStack Query + MSW, with real breakages we can demo
- [ ] 6.3 📦 `packages/report-ui`: Vite + React + React Flow, loads an `ImpactReport` JSON. Graph view and list view, light and dark, keyboard accessible
- [ ] 6.4 `breakmap report [report.json]` opens the visual report
- [ ] **Milestone v0.4 done when:** US-06 and US-07 acceptance criteria pass

## Phase 7. Config, polish and release (milestone v1.0: US-08, US-09)

- [ ] 7.1 📦 `breakmap.config.ts` validated with zod: `project`, `include`, `exclude`, `failOn`, `ignore`, `typeMap`, `ai`
- [ ] 7.2 `breakmap init` creates a starter config; zero-config works on a standard project
- [ ] 7.3 Performance: under 10 s on the demo app, under 60 s on about 500 TS files (benchmark)
- [ ] 7.4 End-to-end tests: run the built CLI against fixtures and check exit codes
- [ ] 7.5 Coverage: at least 80% lines in `core`
- [ ] 7.6 Docs: README usage, config reference, known limitations
- [ ] 7.7 📦 Release setup: Changesets, npm publish with provenance, Action tagged `v1`
- [ ] **Milestone v1.0 done when:** all Must and Should user stories pass and the package is published

## Phase 8. Trial and handover

- [ ] 8.1 Trial on one real team project (internal results only, no company code in the public repo, risk R7)
- [ ] 8.2 Collect results: at least 3 real catches, under 10% false positives, 3 or more teammates tried it
- [ ] 8.3 Brown bag demo with a recorded backup video (risk R8)
- [ ] 8.4 Retrospective: what worked, what to change

## Decisions and open questions

| #   | Decision or question                                                                 | Status                                                           |
| --- | ------------------------------------------------------------------------------------ | ---------------------------------------------------------------- |
| D1  | Name is Breakmap (`@breakmap/core`, `breakmap`), not API Guardian                    | Decided                                                          |
| D2  | TypeScript pinned to 6.0.3 because typescript-eslint 8.74 supports only below 6.1    | Decided. Revisit when typescript-eslint supports 7               |
| D3  | Node 24 in `.nvmrc` and `engines`, while the PRD says Node 20 and 22                 | Open (step 0.11)                                                 |
| D4  | Personal repo with SSH alias `github-personal`; work repos use `kamlesh-sp18`        | Decided                                                          |
| Q1  | Do our projects have OpenAPI specs, and are they kept up to date? (ADR-005, risk R2) | Open, answered by discovery. If no, build schema inference first |
| Q2  | Are API types generated from the spec or hand-written?                               | Open, answered by discovery                                      |
| Q3  | Should CI fail by default or only warn for the first trial?                          | Open, ask the lead                                               |
| Q4  | Which team project is the week-8 trial target?                                       | Open, ask the lead                                               |

## Risks to watch (from the Notion Risk Register)

- **R3 scope creep in tracing:** stay inside the supported patterns (PRD 7.3). Document limits instead of chasing them.
- **R5 shallow understanding:** explain before core code, and write a Learnings page for each concept.
- **R6 false positives:** the fixture accuracy tests are the safeguard. Do not skip them.
- **R10 untested core idea:** this is why Phase 1 comes before the CLI and UI.
