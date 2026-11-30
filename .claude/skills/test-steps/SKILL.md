---
name: test-steps
description: Give manual testing steps, in short simple bullet points, for the work just finished in this chat. Reads the whole chat (what was built, changed, fixed, discussed, decided) plus the Jira ticket if one is mentioned, then lists every scenario to test - happy path, wrong input, empty states, permissions, edge cases, regressions. Use when the user says "test steps", "how do I test this", "give me testing steps", "what should I test", or "/test-steps" at the end of a task.
---

# Test steps

The user finishes a feature, fix or task in the chat, then calls this skill. Output: a manual test checklist for exactly what was done. Nothing else.

## 1. Gather context (do this first, silently)

- Read the whole chat: what was asked, what files and screens changed, what was decided, what was dropped, what was left for later.
- Run `git status` and `git diff` (and `git diff master...HEAD --stat` if commits exist) to confirm what really changed. The diff is the truth; the chat explains the why.
- If a Jira key (like PM-241) appears in the chat or the branch name, fetch it with the Atlassian `getJiraIssue` tool (ToolSearch to load it first). Use its description and acceptance criteria. If the fetch fails, carry on without it and say so in one line.
- Note which roles are touched (admin, fund, founder, anonymous) and which screens, buttons, emails, notifications or database writes are involved.

## 2. Write the steps

Rules for the output:

- Bullet points only. Simple English. Short lines (one action or one check each).
- No code, file names, table names or function names. Write what a person sees and clicks: "Open Matches page", "Click Request introduction".
- Say who to log in as when it matters ("Log in as a fund owner").
- Each step says the expected result: "Click Save -> toast says Saved".
- Cover every base. Include only groups that apply to this change, but do not skip one that applies.
- Do not invent features that were not built. If something was discussed but not built, list it under "Not built / skip".

Groups to cover (use as section headings, in this order):

- **Setup**: what data or account is needed before testing.
- **Happy path**: the main flow works start to end.
- **Each changed screen / button / field**: one by one.
- **Wrong or missing input**: empty, too long, wrong format, special characters, spaces only, duplicates.
- **Empty and loading states**: no data, slow load, API failure message.
- **Permissions**: each role that should work, each role that should be blocked (member vs owner, other company, logged out, admin without that permission).
- **Data checks**: saved value shows after refresh; other pages that show the same data are updated; nothing else changed by mistake.
- **Repeat and race**: double click, same action twice, two tabs, back button, refresh mid-way.
- **Emails and notifications**: sent to the right person, right text, not sent when they should not be.
- **Edge cases**: dates, currency, long names, many items (paging), merged or deleted records.
- **Regression**: nearby features that could break. Name them.
- **Mobile / small screen** and **dark/light** only if the UI changed.
- **Not built / skip**: things discussed but out of scope, so nobody tests them by mistake.

## 3. Format

Start with one line: what is being tested (feature name, ticket key if any).

Then the sections as headings with bullets under each. Keep it scannable. End with one line listing anything you could not confirm (for example "Ticket not readable - steps based on chat only").

Do not add a long intro, a summary of the code, or advice. Just the test steps.
