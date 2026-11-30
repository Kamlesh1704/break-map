---
description: Check the current changes against the project rules (structure, reusability, security, performance, tests)
---

Review the current uncommitted changes (`git diff` and `git diff --staged`) against every file in
`.claude/rules/`. Do not edit anything. Report as a checklist with file:line references:

1. **Structure**: files in the right feature folder, naming, size limits, no cycles, public API only.
2. **Reusability**: duplicated logic, components that should be compound/headless, hardcoded values.
3. **Security**: walk the checklist at the end of `.claude/rules/security.md`. Delegate to the `security-reviewer` agent if the change touches input, files, network, HTML output, auth, or dependencies.
4. **Performance**: accidental O(n^2), repeated ts-morph Project creation, sync I/O, unnecessary re-renders or bundle weight.
5. **Quality**: strict typing (no `any`/casts), error handling, tests present and meaningful.
6. **Process**: conventional-commit-ready scope, change is small and focused, no new unapproved dependency.

End with a short verdict (ready / needs changes) and the top fixes in priority order.
