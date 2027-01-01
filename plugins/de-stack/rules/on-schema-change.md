---
type: Rule
title: "on_schema_change"
description: "The on_schema_change setting every incremental model has."
---

# on_schema_change

How to do it: [ingest-patterns](../skills/ingest-patterns/SKILL.md).

Set `on_schema_change: fail` on every incremental model, in `dbt_project.yml` (`+on_schema_change: fail`) or the model's config. When the model's columns change, an incremental run then stops with:

```
The source and target schemas on this incremental model are out of sync!
```

and changes nothing (*measured*, exit 1). The default, `ignore`, depends on the strategy. *Measured* on dbt-duckdb, after adding a column to the model: with `delete+insert` the run exited 0, loaded the batch, and dropped the new column without a word; with `merge` it failed with

```
Binder Error: Table "orders" does not have a column with name "coupon_code"
```

dbt's documentation describes `ignore` as the silent case. Do not rely on either.

When the change is intended, run it as an expand step ([expand-then-contract](expand-then-contract.md)): switch the model to `append_new_columns` for the run that adds the column, or rebuild it with `--full-refresh`. `append_new_columns` fills the new column only for rows written from then on. *Measured*: rows written before the change held null. Backfill them when readers need the value. `sync_all_columns` also removes and retypes columns, which breaks readers; run the **schema-diff** skill first.
