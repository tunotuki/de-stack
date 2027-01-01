---
type: Rule
title: "Retries and timeouts"
description: "Which failures are retried, and how retries are bounded."
---

# Retries and timeouts

How to do it: [pipeline-ops](../skills/pipeline-ops/SKILL.md).

Retry a step only if it is safe to run twice ([rerun-safely](rerun-safely.md)), and only for a failure that can go away by itself. A deterministic failure fails again, spends bytes again, and delays the alert.

| failure | example | retry |
| --- | --- | --- |
| transient service error | BigQuery `backendError`, `internalError`, `rateLimitExceeded`, `jobRateLimitExceeded`, a dropped connection | yes: 2 or 3 times, with exponential backoff |
| permission, missing object, bad SQL | `accessDenied`, `notFound`, `invalidQuery` | never: page the owner |
| a limit you set | `bytesBilledLimitExceeded`, `quotaExceeded` from a custom quota | never: the guard worked; the runbook says who may raise it |
| a failing data test or contract | `FAIL 1 unique_...`, a contract error | never: it is the finding |

Bound the whole: retries times the timeout, plus the backoff, must end before the freshness threshold, or the retries eat the time to repair. Set each task's timeout from its history, about twice its slowest normal run, not from a default: dbt-bigquery's job timeout defaults to a day.

- dbt: `dbt retry` reruns only the nodes that failed or were skipped. *Measured*: after the repeated key was removed, `dbt retry` ran `unique_stg_orders_order_id`, `fct_daily_orders`, and the test on it, and did not rebuild `stg_orders`, which had passed.
- dbt-bigquery: `job_retries` (default 1) and `job_execution_timeout_seconds` in the profile. What the adapter retries and what ran is in [bigquery.md](../skills/pipeline-ops/references/bigquery.md).
- Airflow: `retries`, `retry_delay`, `retry_exponential_backoff`, and `execution_timeout` on each task ([tasks](https://airflow.apache.org/docs/apache-airflow/stable/core-concepts/tasks.html)). Not run here.

Order the run by data, not by clock offsets: the loader, then the freshness gate, then the build, then the watch, each starting when the one before succeeded. Two schedules twenty minutes apart build yesterday's data on the day the loader runs late. Test the DAG the way the scheduler documents ([Airflow best practices](https://airflow.apache.org/docs/apache-airflow/stable/best-practices.html)); no DAG test ran here.
