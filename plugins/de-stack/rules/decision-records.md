---
type: Rule
title: "Decision records"
description: "When to write a decision record, its OKF format, and how one is superseded."
---

# Decision records

How to do it: [data-modeling-docs](../skills/data-modeling-docs/SKILL.md).

Write a record only when all three are true:

1. **Hard to reverse.** Changing it later costs a migration, a backfill, or a contract break.
2. **Surprising without context.** A later reader would wonder why it was done this way.
3. **A real trade-off.** There were genuine alternatives, and one was picked for stated reasons.

Grain, partition key, retention, layering, history type, contract strictness, backfill method, and the time basis of a metric often qualify. Adding a column, renaming a model, or fixing a filter does not.

## Format and place

- `docs/decisions/NNNN-<slug>.md`, numbered in order. With several domains, `domains/<domain>/docs/decisions/`. A repository that already keeps records elsewhere stays there.
- The form is [OKF](https://github.com/open-knowledge-format/open-knowledge-format/blob/main/SPEC.md) v0.3: Markdown with YAML frontmatter in which `type` is required. Use `type: Decision Record`. `docs/decisions/index.md` carries `okf_version: "0.3"` and the list.
- The body has context, options, decision, consequences, and when to look again. Template: [decision.md](../templates/decision.md).
- "As it is now" is one of the options. Each option gets its cost in numbers where a number can be had.

## Status

| state | `status` | set by |
| --- | --- | --- |
| proposed | `draft` | the author |
| in force | `stable` | the pull request in which the decider agreed |
| replaced | `deprecated` and `superseded_by` | the pull request that puts the new record in force |
| dropped, nothing in its place | `deprecated` | the same, with the reason added at the end |

- OKF has no `superseded` status. A missing `status` reads as `stable`, so always write `draft` on a proposal.
- Write `verified` with `human:<id>` only when that person agreed. A review by an agent is `process:<name>`.
- A `draft` may be tried in development. The first production write stops anyway ([stop-points](stop-points.md), S1): show the record with that question.
- A record is reviewed before the build that depends on it: premises with a source, real alternatives, grain and history, consequences for readers, backfill, cost, and personal data, a way back, no conflict with a record in force, and a way to check that it is kept.

## When a decision changes

1. Write a new record with a new number. Its context links the old one and says which premise no longer holds.
2. The old record stays in force while the new one is `draft`.
3. The pull request that makes the new one `stable` sets `status: deprecated` and `superseded_by: NNNN-<slug>.md` on the old one.
4. Do not rewrite the old body, and do not delete the file.
5. To change part of a decision, write the part that stays into the new record and replace the whole. No record is half in force.
6. The same pull request corrects every rule, metric entry, and model description that cites the old record. Recomputing history is a plan of its own.
