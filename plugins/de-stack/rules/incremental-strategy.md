---
type: Rule
title: "Incremental strategy"
description: "Which incremental strategy fits what the source gives."
---

# Incremental strategy

How to do it: [ingest-patterns](../skills/ingest-patterns/SKILL.md).

| the source gives | strategy | note |
| --- | --- | --- |
| Rows that change, with a key | `merge` with `unique_key` | Updates the key's row, inserts a new key. dbt-bigquery's default. |
| The same, where `merge` is not supported | `delete+insert` with `unique_key` | Deletes the batch's keys, then inserts them. |
| Whole periods recomputed together (a day of events, a daily aggregate) | `microbatch` on a reliable event time, or `insert_overwrite` on BigQuery | Replaces each period wholesale, so a rerun of a period is safe. DuckDB has no `insert_overwrite`; dbt-duckdb's `microbatch` deletes and inserts each batch. |
| A change feed with operations and a sequence | `merge` with tombstones | See [change-feed](change-feed.md). |
| Rows that never change and are never re-sent | `append` | Only when a duplicate is impossible or harmless, and the model says why. A rerun of `append` adds the batch again. |

dbt-duckdb 1.11.1 accepts `append`, `delete+insert`, `merge`, and `microbatch` (its `valid_incremental_strategies`). dbt-bigquery accepts `merge`, `insert_overwrite`, and `microbatch` (dbt's incremental strategy page).
