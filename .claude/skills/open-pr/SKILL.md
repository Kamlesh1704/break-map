---
name: open-pr
description: Ship finished work in the Breakmap repo as a PR - pick the branch (new or existing), pull main first, split the changes into one Conventional Commit per task, run lint/typecheck/tests, push, and open the PR against main, assigned to Kamlesh. Use only when the user types /open-pr.
disable-model-invocation: true
---

# Open PR

Ship the work in this checkout as a pull request. Extra instructions from the user: $ARGUMENTS

Fixed facts for this repo:

| What               | Value                                                                                   |
| ------------------ | --------------------------------------------------------------------------------------- |
| Repo               | the `origin` remote (find it with `gh repo view --json nameWithOwner`)                  |
| Default base       | `main`                                                                                  |
| Protected branches | `main` - never commit or push to it                                                     |
| Assignee           | `@me` (the signed-in `gh` user)                                                         |
| Reviewer           | none, unless the user names one in `$ARGUMENTS` (`--reviewer <login>`)                  |
| Issue links        | optional. Use a GitHub issue (`#12`) or a Notion link only if the user gives one        |
| Branch name format | `<type>/short-kebab-description`, e.g. `feat/core-diff-engine`                          |
| PR title format    | `type(scope): subject`, the same as the main commit                                     |
| Commit scopes      | `core`, `cli`, `repo` (see CLAUDE.md)                                                   |

Work through the steps in order. Stop and ask the user (one clear question) whenever a step says so. Never guess on branch or base choice when the evidence is mixed.

## 1. Check the remote

```bash
git remote -v
gh auth status
```

If there is no `origin` remote, or `gh` is not signed in, stop and tell the user. Don't create a repository, add a remote or change its visibility yourself.

## 2. Look at where things stand

Run these and read the output before deciding anything:

```bash
git fetch origin --prune
git status
git branch --show-current
git diff --stat; git diff --cached --stat
git log --oneline origin/main..HEAD            # commits on this branch not in main
gh pr list --head "$(git branch --show-current)" --state all --json number,state,baseRefName,title
```

If there is nothing to ship (clean tree and no unpushed commits), say so and stop.

## 3. Decide the branch

**A. On `main`** → a new branch is needed (step 4).

- If there are local commits on `main` that aren't on `origin/main`, they belong to this work: create the new branch from the current `HEAD` so the commits come along. Then ask the user before resetting local `main` back to `origin/main` (`git branch -f main origin/main` while not on it).

**B. On some other branch** → work out whether this branch _is_ the branch for this work:

- It **is** this work's branch when its name clearly describes this change and it has no merged or closed PR. This includes a branch the user created up front, which may have zero commits ahead of its base. → **Stay on it.** Skip step 4.
- It is **another piece of work's** branch when the name points to a different topic, or its PR is already merged or closed. → A new branch is needed (step 4); the uncommitted changes move with you.
- If it's mixed (some commits on the branch belong to this work, some don't, or you can't tell), show the user what you found and ask.

## 4. Create the branch (only when a new branch is needed)

The base is `main`. Use another branch as the base only when the user says so, or when this work needs that branch's unmerged code (a stacked PR). If you'd pick that, say why. If unsure, ask.

```bash
git stash push -u -m "open-pr: carry work"     # only if there are uncommitted changes
git checkout main
git pull --ff-only origin main
git checkout -b <type>/short-description
git stash pop                                  # only if you stashed
```

- If `git pull --ff-only` fails (local `main` has diverged), stop and tell the user. Don't merge or reset it yourself.
- If `stash pop` conflicts, stop, show the conflicting files, and leave the stash in place (`git stash list`). Don't drop it.
- Branch type follows the main change: `feat`, `fix`, `chore`, `refactor`, `docs`, `test`, `perf`.

When staying on an existing branch (3B), do not rebase or merge `main` into it unless the user asks.

## 5. Commit: one commit per task

1. Read the whole change: `git diff`, `git diff --cached`, and every untracked file (`git status --porcelain`). Describe what the diff does, not what was intended. If something in the diff looks unrelated or accidental, ask before committing it.
2. Group the changes into separate tasks, one commit per task. A test goes in the same commit as the code it tests. A dependency change goes with the feature that needs it.
3. Stage each group by explicit path: `git add <file> <file>`. Never `git add -A` or `git add .`.
   - If one file holds two tasks, split it: write the hunks for one task to a patch file in the scratchpad and stage them with `git apply --cached <patch>`. If a clean split isn't possible, put the file in the commit of its main task and mention it in the PR's Additional notes.
4. Never commit: `.env*` files, `.claude/settings.local.json`, `.DS_Store`, `node_modules`, `dist`, scratch or log files. Leave other untracked files under `.claude/` (plans, scripts, skills) alone unless they are part of this work. If something unwanted is untracked and in the way, leave it and tell the user.
5. Message format (enforced by the commitlint hook): `type(scope): subject`.
   - Types: `build chore ci docs feat fix perf refactor revert style test`. For dependency changes use `chore(deps)`.
   - Scopes: `core`, `cli`, `repo`. Use `repo` for root tooling, docs and config.
   - Subject in the imperative, lowercase start, no trailing period. Add a body explaining _why_ when it isn't obvious.
   - If the user gave an issue number, add it at the end of the subject, like `(#12)`.
   - End the message with the commit attribution line this session was given. Pass the message from a file in the scratchpad: `git commit -F <file>`.
6. Hooks: pre-commit runs lint-staged (ESLint + Prettier) and may fail or reformat. Fix the problem, re-stage, and commit again. **Never use `--no-verify`.**
7. New dependencies: CLAUDE.md says to ask before adding one and to pin exact versions. If the diff adds or changes a dependency the user didn't approve, stop and ask before committing it.
8. Core logic: CLAUDE.md says never to write the diff engine or the reference tracer unless the user asked. If the diff contains either and the user didn't ask for it, stop and ask.

## 6. Check before pushing

Run these from the repo root and record what actually passed. That feeds the PR's checkboxes:

```bash
pnpm lint
pnpm typecheck
pnpm test
pnpm format:check
```

Add `pnpm build` when packages, `tsconfig` files or `package.json` exports changed. If something fails, fix it (as its own commit, or in the commit it belongs to if not yet pushed) or stop and report.

## 7. Push

```bash
git push -u origin <branch>
```

The pre-push hook runs typecheck and tests. Never push to `main`. Never force-push unless the user asks; if they do, use `--force-with-lease`. If the pre-push hook fails on unresolved imports, dependencies are out of date: run `pnpm install` and retry.

## 8. Open the PR

**Title:** `type(scope): subject`, taken from the main commit. Keep it under about 70 characters.

**Body:** write it to a scratchpad file using this layout. Delete any section that has nothing in it:

```markdown
## Summary

<What this PR does and why, in plain words. One short bullet per task when there are several.>

Related: <issue or Notion link, only if the user gave one>

## Testing performed

- [x] `pnpm lint` passes
- [x] `pnpm typecheck` passes
- [x] `pnpm test` passes
- [x] `pnpm format:check` passes
- [ ] `pnpm build` passes
- [ ] Added or updated tests for new or changed logic

## Additional notes

<Follow-ups, known limitations, new dependencies, risky bits.>
```

- Tick a box only for what really ran. Add a short note after an unticked box saying what was done instead.
- Anything risky (a new dependency, a dependency upgrade, a change to hooks or CI) gets its own line under Additional notes.
- End the body with the PR attribution line this session was given.

**Create it:**

```bash
gh pr create --base main --head <branch> \
  --title "<title>" --body-file <scratch>/pr-body.md \
  --assignee @me
```

Add `--reviewer <login>` only if the user named one.

**If a PR is already open for this branch**, update it instead:

```bash
gh pr edit <n> --title "<title>" --body-file <scratch>/pr-body.md
```

## 9. Report and stop

Tell the user:

- the PR link,
- the base and branch, and whether the branch was new or existing (and why),
- the list of commits,
- what was and wasn't verified.

Don't wait for CI, and never merge the PR.
