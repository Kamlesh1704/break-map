# Testing, quality, and git

## Testing

- Vitest. Tests live next to the source as `*.test.ts(x)`.
- Write the test with the code, not after. A bug fix starts with a failing test that reproduces it.
- Test behaviour through the public API of a feature, not private helpers.
- Cover: happy path, edge cases (empty, huge, malformed, duplicate), error paths, and security cases (traversal, oversized input, hostile strings).
- Use small fixtures with a clear purpose. Name tests as sentences: `it('flags a removed required field as breaking')`.
- Deterministic and isolated: no real network, no real clock, no shared mutable state, no test-order dependence.
- Prefer real objects and in-memory fakes over mocks. Mock only at process boundaries (fs, network).
- Pure logic in `core` should be near fully covered. Coverage is a floor, not a goal; do not write assertion-free tests to raise it.

## Definition of done (before saying a task is finished)

1. `pnpm typecheck`, `pnpm lint`, and `pnpm test` pass. Show real output if anything fails; never claim success otherwise.
2. New logic has tests, including edge and security cases.
3. Security checklist in `security.md` reviewed.
4. No `any`, no leftover `console.log`, no commented-out code, no stray TODOs.
5. Public API changes are exported deliberately and documented (TSDoc, README when user-facing).
6. Change is small and focused; unrelated cleanups are left out and mentioned instead.

## Git

- Conventional commits: `type(scope): description`. Types: `feat`, `fix`, `docs`, `test`, `refactor`, `chore`. Scopes: `core`, `cli`, `repo`.
- Subject in imperative mood, lowercase, under 72 characters, no trailing period.
- One logical change per commit. Commit only when the user asks.
- Never commit secrets, `.env*`, build output, or large generated files. Never force-push, rewrite shared history, or skip hooks (`--no-verify`) unless explicitly told to.
- Branch off `main` for work; do not commit directly to `main` when asked to open a PR.

## Documentation

- Keep the README accurate for anything user-facing (CLI flags, config, output).
- Record significant decisions as short ADR notes where the team keeps them (Notion "Breakmap" space). Mention to the user when a decision deserves one.
- Error messages say what happened and what to do next, and never leak secrets or internal paths.
