---
name: jira-ticket
description: Create or fill in any Jira ticket (bug, story, task, sub-task, epic) in project PM on sp18.atlassian.net from something the user describes, a chat thread, or a screenshot. Picks the issue type, or asks when it is not clear, and writes a plain-language description for a tester or product person with no code, file, table or function names. Use when the user says "file a bug", "create a ticket", "make a story/epic/task for this", "add the description to PM-xxx", or pastes a discussion and asks for a ticket.
---

# Jira ticket

Turn a request into a ticket anyone on the team can read. The reader is a tester or a product person, not a developer.

Project `PM` ("Project tracker- TCR") has exactly five issue types: **Epic, Story, Task, Sub-task, Bug**. There is no "Feature" type; a feature request is a Story (small) or an Epic (large).

## Rules

1. **Behaviour only. No code.** Do not mention file paths, function or RPC names, table or column names, migrations, policies, or a root-cause analysis. Say what a person sees and does on screen. Technical cause and fix belong in the PR, not the ticket.
2. **Use the product's own words** for screens and buttons: the sidebar item, button label and toggle text exactly as shown (for example "Matches", "Watchlist", "GI Requests", "Request IR metrics from this company").
3. **Name the role** wherever behaviour differs by role (fund, founder, admin).
4. **Keep the reporter's words.** If the ticket already has a description, keep its first line and add to it. Never delete what the reporter wrote.
5. **Do not guess.** If something needed by the template is not in the conversation, ask one short question instead of inventing it.
6. **Short.** A few lines per section. Leave out any section with nothing under it.

## Choose the type

| Type         | Use when                                                                                                               | Example                                              |
| ------------ | ---------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------- |
| **Bug**      | Something that used to work, or should work, behaves wrongly                                                           | "Company sharing IR data does not show in Watchlist" |
| **Story**    | A user-visible capability or change, written from the user's point of view; one team can deliver it in a sprint or two | "Founder can export their data room as a zip"        |
| **Task**     | Needed work with no direct user-visible behaviour: setup, config, clean-up, research, data fix, ops                    | "Rotate the email provider keys"                     |
| **Sub-task** | A small step that is part of a named parent ticket                                                                     | "Write the copy for the empty state"                 |
| **Epic**     | A large goal that will be split into several stories, tasks or bugs; delivered over more than one sprint               | "Pitch deck intake"                                  |

If two types fit, or the size is unclear (Story or Epic, Task or Story), **ask once**, offering the two likely types with a one-line reason each. A Sub-task needs a parent ticket key; if none is given, ask for it. If the user names a type, use it.

## Templates

Always start with a one-line summary of the ask in the user's words, then the sections for the type.

### Bug

```
## Problem
<what the user sees that is wrong, and where>

## Steps to reproduce
1. <Role>: <action>
2. <Role>: <action>
3. <Role>: <what to check>

## Actual result
- <what happens>

## Expected result
<what should happen>

## Notes
<only if useful: role or test account used, happens every time or sometimes, screenshot attached>
```

### Story

```
As a <role>, I want <capability> so that <benefit>.

## Context
<why this is needed, who asked, what happens today>

## Acceptance criteria
- <observable outcome a tester can check>
- <observable outcome>

## Out of scope
<only if there is something people might assume is included>
```

### Task

```
## What needs to be done
<the work, in plain words>

## Why
<the reason or what it unblocks>

## Done when
- <how we know it is finished>
```

### Sub-task

```
<the one step, in one or two lines>

## Done when
- <how we know it is finished>
```

The parent ticket carries the context; do not repeat it.

### Epic

```
## Goal
<the outcome the team wants, in plain words>

## Why it matters
<who benefits and how>

## Scope
- <main piece of work>
- <main piece of work>

## Out of scope
<only if useful>

## Success looks like
- <observable result>
```

An epic lists areas of work, not tasks. Do not create the child tickets unless the user asks.

## Steps

1. Gather the facts from the message, any pasted chat and any screenshot. Read screenshots for exact on-screen labels.
2. Choose the type (see above), asking once if unclear.
3. Fill the template. Ask one question only if a needed fact is missing.
4. **New ticket:** show the draft (type, summary, description) in the reply and wait for a go-ahead, then create it with the Atlassian tools. Load `createJiraIssue` with ToolSearch if it is not loaded. Use cloud site `sp18.atlassian.net`, project `PM`, the chosen type, a short "Area - Page - Feature" style summary (for example "Companies - Funding - Matches"), and the description in markdown. Leave the assignee alone unless the user names one. For a Sub-task set the parent; for a Story or Task under an Epic, set the parent only if the user names the epic.
5. **Existing ticket** (the user names a key such as PM-209): read it first with `getJiraIssue` (fields `*all`, markdown), keep the reporter's first line, then write the description with `editJiraIssue` and `contentFormat: "markdown"`. Do not change the type unless asked. Rewriting the description removes any screenshot embedded in the text; say the image is still on the ticket as an attachment.
6. Reply with the ticket link and one line on what was written. Do not paste the whole description back.

## Example (Bug)

```
Share IR relations data is not working. (Screenshot attached.)

## Problem
On the fund side, Matches shows "Company sharing IR metrics with you" with the toggle on, but the company does not appear in the fund's Watchlist. The toggle also cannot be switched off from Matches.

## Steps to reproduce
1. Fund: go to Matches, open a company, click "Request IR metrics from this company".
2. Founder: open "GI Requests" in the sidebar, open the firm, click Approve.
3. Fund: go back to the same match and refresh.

## Actual result
- Matches shows "Company sharing IR metrics with you" (toggle on).
- The company is missing from the Watchlist.
- The toggle on Matches is disabled, and the Watchlist is the only place sharing can be turned off, so it cannot be turned off anywhere.

## Expected result
A company that is sharing IR metrics should appear in the Watchlist so the fund can see it and stop tracking it from there.
```
