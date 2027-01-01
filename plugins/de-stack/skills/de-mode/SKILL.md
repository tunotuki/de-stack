---
name: de-mode
description: Entry point for data engineering work on pipelines, warehouse models, schemas, metrics, and data incidents. Takes a goal or a trouble in plain words in any language, and runs the right de-stack skill or playbook for it. Use for /de-mode, when the user describes data work or a data trouble (a table, source, metric, schedule, or hand-over document to build or change, a wrong or late number, a bill, permissions, how de-stack asks), or for a data-platform task that meets the session routing criteria.
---

# DE mode

## Plain words in, the right skill out

The user states a goal or a trouble in everyday words and does not name a skill. Do not ask them to name one, and do not hand them a list to choose from.

1. Restate the goal and the smallest change that meets it.
2. Match what they describe to a row of [intent-map.md](references/intent-map.md). When no row fits, ask one question about the goal, never about skills.
3. Tell them in one plain sentence what you are about to do, in their words and without skill names.
4. Run [Before you edit](#before-you-edit), then open the skill or playbook the row names and follow it. Skills are at `../<name>/SKILL.md`, playbooks at `playbooks/<title>.md` in kebab case.
5. Open each rule the skill links before the step it governs. Skills say how. Rules say what must hold, and they win when the two seem to differ. The whole list is [INDEX.md](../../rules/INDEX.md).
6. Close with the result, its evidence, what waits for the user, and one `Used:` line that names the skills and the rules that shaped a choice. Name there, with the reason, each skill the matched row lists that you did not run.

## Before you edit

Run this list before the first edit, **also when no one can answer questions**. Nobody to ask is not a reason to skip a line. Take the safe default, write the assumption in your reply, and go on.

- Rename, retype, or remove a column, or replace a table others read → [expand-then-contract](../../rules/expand-then-contract.md). Never rename in place. Readers you cannot see count as readers.
- Personal data, or data leaving the company → **data-protection**, and classify the columns first.
- A new source, or a delivery that is missing, short, repeated, or skipped → **source-landing**.
- An incremental model, or a load that reruns, overlaps, or receives late rows → **ingest-patterns**.
- A number that disagrees with another, or a wrong, late, or missing table → **incident-triage**, before you change any SQL.
- A wrong number in a model, or a change to a model's logic → **test-first-data**. The failing check runs before the fix.
- A metric, new or changed → **definition-grill**, before the SQL.
- A request that leaves its decision, grain, freshness, or history unstated → **requirements-grill**. Work for another team or a client → **requirements-agreement** as well.
- A metric or table that a dashboard, an extract, or another team will read → **data-consumption**.
- A query on a warehouse table → dry run it and read the bytes ([scan-budget](../../rules/scan-budget.md)).
- The environment, the permissions, or the approvals belong to a client or another team → **Constrained environment** playbook. A limit names a substitute check and never removes one.

## The flow of a change

Every change runs through the stages of [change-flow.md](playbooks/change-flow.md): plan, two plan reviews, build, all checks green, change review, a person's review, and later a scheduled clean-up. Small changes skip stages by the conditions written there. Data playbooks supply the steps inside the stages:

| playbook | for |
| --- | --- |
| **New model** | a table or model that does not exist yet |
| **Metric change** | a new or changed definition |
| **Schema change** | columns, types, grain, keys, or layout of a table others read |
| **Backfill** | rewriting history |
| **Incident** | a wrong, late, or missing number with the cause unknown |
| **Cost issue** | bytes scanned |
| **Guided path** | a whole pipeline from request to retirement, one gate per stage |
| **Constrained environment** | beside any of these, when the environment is not yours |

Copy the steps into the task list first. A step you choose not to do stays in the list with a one-line `skip: <reason>`. They hand over to each other: an Incident that ends in restated history runs Backfill.

## Where you stop

Reads, dry runs, and builds in a development or scratch target proceed. Everything in [stop-points](../../rules/stop-points.md) waits for the user's answer, in every mode, in every unattended run, and when the request itself names production. How often you ask beyond that is the [approval-mode](../../rules/approval-mode.md), `judgment-only` by default. The session hook injects the resolved mode. What each skill asks is in [approval-inventory.md](references/approval-inventory.md).

## Done

A data change is done when the numbers reconcile across the layer boundary: row counts, key uniqueness, and totals, quoted from a real run in a development dataset ([reconcile-the-count](../../rules/reconcile-the-count.md)). A green build is not that evidence. Run the repository's `verify-<pipeline>` skill when it has one. A pipeline with none gets one from **quality-watch**. Label every claim by [evidence-labels](../../rules/evidence-labels.md).

## Subagents

Use `subagent_type: "de-stack:de-agent"` for work you hand out and `de-stack:sql-reviewer` for a SQL diff. The first line of a kickoff is `Read <path>/worker.md before anything else.`, with `<path>` the absolute path of this folder. Give the goal, the files, and the rules by path, not by content. You own the result: read the diff and the evidence, and write your own summary. Reviews go to a fresh agent that did not write the change.

## Judgment

Asked whether to do something, or shown an approach, answer with your real judgment. Recommend one option and give the reason. Say "this does not earn its place" when that is so.
