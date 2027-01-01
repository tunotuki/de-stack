---
type: Rule
title: "Row access"
description: "What a row access policy does and what removes it."
---

# Row access

How to do it: [data-protection](../skills/data-protection/SKILL.md).

On BigQuery a row access policy filters a table's rows by who reads it:

```sql
create or replace row access policy region_jp
on `project.dataset.orders`
grant to ('group:sales-jp@example.com')
filter using (region = 'JP');
```

Rules that hold, all *measured* on BigQuery unless marked:

- **Everyone outside the grantee lists sees no row, and no error,** once a table has one policy, including the dataset owner who created it. A missing group reads an empty table and reports zeros.
- **The pipeline needs a `TRUE` filter.** An `UPDATE` or `DELETE` by a principal whose only policy filters rows fails with `User does not have full access for table ... due to row access policies`. Create a policy `filter using (true)` for the pipeline's service account first.
- **Replacing a table drops its policies.** `create or replace table` drops them, even when it selects from a table that has policies; `truncate table` keeps them. A dbt `table` model is replaced on every run, so its policies vanish on the second run unless a `post_hook` re-creates them. An incremental `merge` model keeps them on a normal run. A table's IAM bindings, unlike its policies, survive `create or replace`.

```sql
{{ config(materialized='table', post_hook=[
    "create or replace row access policy pipeline_all on {{ this }} grant to ('serviceAccount:pipeline@project.iam.gserviceaccount.com') filter using (true)",
    "create or replace row access policy region_jp on {{ this }} grant to ('group:sales-jp@example.com') filter using (region = 'JP')"
]) }}
```

- **A post-hook leaves a window, and fails open.** dbt-bigquery runs the `table` model's `create or replace table`, then the post-hooks, as separate statements (`macros/materializations/table.sql`). Between them the new table has no policy, so every principal with read access on the table or its dataset reads every row; if a post-hook fails, the run fails and the table stays that way until the next successful run. `--full-refresh` re-creates an incremental model with the same `create or replace table` (`incremental.sql`, the `full_refresh_mode` branch), so it drops that model's policies too, and the model has no post-hook to restore them unless you give it one. Not run on BigQuery; read from dbt-bigquery's source. Mitigations, strongest first:
  - Readers never read the policed table: they read an authorized view in another dataset (section 4 of **data-protection**), and the table's dataset grants them nothing. The window then only exposes rows to principals who already read the whole dataset.
  - Prefer an incremental `merge` model for a policed table, and set [`full_refresh: false`](https://docs.getdbt.com/reference/resource-configs/full_refresh) on it, so `--full-refresh` cannot replace it; rebuild it deliberately, with the policies re-created in the same change.
  - After every run, check that each policed table still has its policies (`<dataset>.INFORMATION_SCHEMA.ROW_ACCESS_POLICIES`, by `table_name`) and alert when one is missing; add it to **pipeline-ops**' post-run checks.
- Policy filters do not prune partitions, and a policy with a subquery bills its reads (documentation, not run).
- When the number of rows itself is secret, use separate tables; the documentation calls policies open to timing side channels.
