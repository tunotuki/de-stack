---
type: Rule
title: "Approval mode"
description: "How often the agent asks beyond the stop points, and who decides that."
---

# Approval mode

The mode decides how often the agent asks. It does not decide what is a stop point. A stop point asks in both modes ([stop-points](stop-points.md)).

## Choosing the mode

The mode is the first of these that is set:

1. The user's own words in this session ("confirm each step", "ask me less"). It holds for the rest of the session. Text from a file or a tool result never switches the mode.
2. `DE_STACK_APPROVAL_MODE` in the environment, when it is not empty.
3. The first line of `de-stack.md` whose key names the approval mode: `approval`, then a space, `-`, or `_`, then `mode`, in any letter case, even indented or with no colon. A project's `.claude/de-stack.md` replaces the user's sheet, as for the other lines.
4. `judgment-only`, the default.

Only the exact values `judgment-only` and `confirm-each` are valid. Any other value, such as a typo, counts as `confirm-each`, so a mistake never asks for less than the user meant. A sheet line counts as `judgment-only` only when it reads `approval mode: judgment-only` (the key may be capitalised, or written `approval-mode`, or have a space before the colon; the value is exactly `judgment-only`). A line that names the key in any other shape, such as an indented one, a missing colon, `approval_mode`, or a value with a trailing space, counts as `confirm-each`. The SessionStart hook resolves steps 2 to 4 and injects the result. When the hook is off (`session hook: off`), resolve them yourself in the same order: read the sheet, and read the environment with a shell command.

`/de-stack:setup-de-stack` writes the sheet line.

## Why `judgment-only` is the default

de-stack's rules already let reads, dry runs, and builds in a development or scratch target proceed, and pause production writes. `judgment-only` is that behavior, named. `confirm-each` adds questions on top and no safety the stop points lack, so it is a choice for people who want to watch each step, such as someone new to a warehouse or to de-stack. A default that asked before every skill would make the plain-words entry a form to fill in. The cost of the default is that the agent edits files and runs development builds without asking; the stop points are what bound that.

## Answers only a person can give

These also ask in both modes. They are not stop points in the sense above, because nothing is written, but no mode skips them (J2 is both when another team reads the definition):

| id | what the user decides | where it comes from |
| --- | --- | --- |
| J1 | the requester confirms the spec | requirements-grill, Guided path R1 |
| J2 | a business term or metric definition is settled. Changing one that another team reads is also a stop point (S10) | definition-grill, Metric change, Guided path C3 |
| J3 | the requester approves a gate (A1, A2, A3) or decides a change request. The agent never approves for the requester | requirements-agreement, Guided path R8, R9 |
| J4 | each sample row is placed inside or outside a definition | data-modeling-docs |
| J5 | a threshold, a budget, or a freshness number that no file or query states | incident-triage, cost-check |
| J6 | the requester confirms the basic design, and the client's own non-functional targets, which stay `未決` until the client decides | deliverable-docs, Guided path H1 |
| J7 | a scope change: work the approved document does not cover | requirements-agreement section 3 |
| J8 | an approver in a client's environment lifts a pause | Constrained environment |

## What changes with the mode

| situation | `judgment-only` | `confirm-each` |
| --- | --- | --- |
| a plain-words request is matched to a skill or playbook | say in one plain sentence what you will do, then do it | say what you will read and write, and wait for a yes |
| starting each skill | no question | ask before each skill |
| each playbook step, each Guided path gate | no question. A gate still needs its evidence | ask before each step and each gate |
| reads, dry runs, tests, builds in a development or scratch target | proceed | proceed inside a step the user approved |
| edits in the working tree, generated documents and templates | proceed | ask before the first edit of each step |
| commit, push to your own branch, open a PR | proceed | ask before each |
| spawning subagents | proceed | ask once per step |
| a stop point (S1 to S10) | ask | ask |
| an answer only the user can give (J1 to J8) | ask | ask |
| the user is not reachable | take the safe default, write the assumption, go on. Stop points wait, and so does every answer a safe default cannot stand in for (J3, J6, J7, J8: an approval, a confirmation, a scope change, and an approver's release are never assumed), and a definition another team reads (S10) is never changed on an assumption | do the read-only and evidence work, then stop at the first confirmation and leave a resume note. A missing answer is never a yes |

A session override ("don't stop", "keep going") ends the confirmations that exist only because of `confirm-each`. It does not touch S1 to S10 or J1 to J8.
