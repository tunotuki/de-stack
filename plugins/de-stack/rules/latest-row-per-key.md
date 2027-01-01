---
type: Rule
title: "Latest row per key"
description: "How a batch and the stored rows resolve to one row per key."
---

# Latest row per key

How to do it: [ingest-patterns](../skills/ingest-patterns/SKILL.md).

`merge` resolves a key against the target, not inside the batch. *Measured*: a key new in the batch and delivered twice was inserted twice, and the `unique` test failed. On DuckDB a plain `MERGE` with two source rows for one existing target row updated it from one of them without an error. BigQuery fails such a `MERGE` with `UPDATE/MERGE must match at most one source row for each target row` (BigQuery DML reference).

So rank the batch and keep the first row per key, ordered by the order column with a tiebreaker ([sql-style](sql-style.md) rule 15):

```sql
row_number() over (partition by order_id order by updated_at desc, _loaded_at desc) as version_rank
```

and `where version_rank = 1`. Do not use `DISTINCT`: two versions of a key differ in some column, so `DISTINCT` keeps both. The first run reads the whole history through the same ranking, which is why the ranked model's incremental build equals its rebuild (*measured*: `ok` 1, 5 rows each, every order at its latest version).

Ranking fixes the batch, not the batch against the table. A full-row feed (every change sent as the whole row, at least once) needs two more rules, each a defect *measured* when broken:

1. **Filter on the load column, not on the order column.** Filtered on `updated_at` with no lookback, the model missed `o6`, a new order whose update time was older than the newest one in the table when it arrived. The rebuild held it.
2. **Join the batch to `{{ this }}` on the key, and keep a row only when it is newer than the stored row**, by the same order as the ranking: a greater order column, or an equal one with a later load. Filtered on the load column without this check, a re-sent file rolled `o1` back to `placed` after it had shipped, and the incremental build no longer equaled the rebuild.

With both, the incremental build equals its rebuild after a re-sent file and after a late new key (*measured*: `ok` 1 for each). The model is the first one in [models.md](../skills/ingest-patterns/references/models.md). The check compares only with the stored row, so the table must keep the order column and the load column.

When several models read the same raw feed, de-duplicate once in a staging model ([define-once](define-once.md)), and still rank inside each incremental model's batch.
