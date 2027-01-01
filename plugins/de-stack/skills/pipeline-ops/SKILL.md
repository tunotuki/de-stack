---
name: pipeline-ops
description: "Prepare a data pipeline to run in production: name its owner, write its freshness promise as an SLO, schedule quality-watch's checks read-only against production with a severity and a route for each, write a runbook with a first step per alert, set retries and timeouts by failure class, gate the build on source freshness, and put cost guards on a schedule (bytes billed per day, custom quotas, budget alerts, partition expiration). Use before a pipeline's first scheduled production run, when an alert has no owner or no runbook, when a source stopped and a reader found it first, when a job retries forever or never, when a bill surprised someone, or for /pipeline-ops."
---

# Pipeline ops

A pipeline that passed every check before merge still stops, loads half a day, and fails at 3 a.m. This skill writes what has to exist around it before its first scheduled run in production: an owner, a freshness promise, a watch that runs the checks against production, a severity and a route for every alert, a runbook, a retry and timeout policy, and cost guards. The [state-the-freshness](../../rules/state-the-freshness.md), [rerun-safely](../../rules/rerun-safely.md), and [price-the-scan](../../rules/price-the-scan.md) say what each one protects.

Behavior marked *measured* ran on dbt Core 1.12.7 with dbt-duckdb 1.11.1 in `tests/dbt/ops_scenarios.py`, against the synthetic pipeline in [`references/example/ops-shop/`](references/example/ops-shop/), and the quoted output is what that run printed. BigQuery behavior is in [references/bigquery.md](references/bigquery.md), each statement marked with whether it ran on BigQuery.

Scheduling a job in production, changing a quota, a budget, or a table's expiration, and granting a role are production changes. Write them down for the user to apply. [stop-points](../../rules/stop-points.md) pauses production writes, IAM changes, and deploys; treat a schedule, a quota, and a budget the same way.

## 1. Name the owner

Follow [pipeline-owner](../../rules/pipeline-owner.md): every pipeline and every table a reader uses has one owner.

## 2. Write the freshness promise

Follow [freshness-promise](../../rules/freshness-promise.md): what a freshness promise must state, and the column it is measured on.

## 3. Watch production

The production watch is quality-watch's generated `verify-<pipeline>` skill with a `watch` command: its checks, run read-only against the production target on a schedule. Section 8 of **quality-watch** writes it. [`references/example/ops-shop/`](references/example/ops-shop/) is a complete one: `watch.yml`, five checks, `scripts/watch.py`, and `RUNBOOK.md`.

Follow [production-watch](../../rules/production-watch.md): which checks run against production, with which credential.

## 4. Severity and routing

Follow [alert-severity](../../rules/alert-severity.md): block, page, or ticket, and what an alert line must name.

## 5. Write the runbook

Write `RUNBOOK.md` beside the pipeline in the format of [references/runbook-format.md](references/runbook-format.md): the pipeline's facts, the freshness promise, and one section per alert, named exactly as the alert, with its first step. The first step is one read-only query or command whose answer tells which branch of "Then" to take. *Measured*: the example's `source-stopped` first step, run against the stopped pipeline, returned the last six load hours with the newest five hours ago.

Before handing over, run every first step once against production. A first step that errors at 3 a.m. is worse than none.

## 6. Retries and timeouts

Follow [retries-and-timeouts](../../rules/retries-and-timeouts.md): which failures are retried, and how retries are bounded.

## 7. Cost guards on a schedule

Follow [cost-guards](../../rules/cost-guards.md): the guards that hold spending without anyone asking.

Commands, permissions, and what ran on BigQuery: [bigquery.md](references/bigquery.md).

## 8. Hand over

The pipeline is ready for production when:

- [ ] the owner is written in dbt, `watch.yml`, and the runbook;
- [ ] the freshness promise is filled in, and `dbt source freshness` matches its threshold;
- [ ] the watch ran once against production and exited 0, and its schedule is written down for the user to create;
- [ ] every alert in `watch.yml` has a runbook section, and every first step ran once against production;
- [ ] every scheduled task has a retry count, a backoff, and a timeout, and their sum fits inside the threshold;
- [ ] the cost guards are set, or listed with who must set them.

A watch that never ran against production is a draft.
