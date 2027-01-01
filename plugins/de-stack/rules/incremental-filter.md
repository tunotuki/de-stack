---
type: Rule
title: "Incremental filter"
description: "Which column an incremental filter uses, and how wide it reads."
---

# Incremental filter

How to do it: [ingest-patterns](../skills/ingest-patterns/SKILL.md).

`is_incremental()` is true only when the table exists, the run has no `--full-refresh`, and the model is materialized `incremental` (dbt's incremental models page). The model must be valid SQL both ways, and the run without the filter, the first run or a rebuild, must give the same table as the incremental runs.

- **Filter on the load column when the source has one**: `where _loaded_at >= (select max(_loaded_at) from {{ this }})`. A row that arrives late carries a late load time, so it is read. *Measured*: this model caught a row nine days late that the lookback below missed. A re-sent file carries a late load time too, so a full-row feed also needs the stored-row check in "Keep the latest row per key".
- **Filter on the event time only with a lookback** at least as long as the lateness: `where event_date >= (select {{ dbt.dateadd('day', -3, 'max(event_date)') }} from {{ this }})`. A row later than the window is missed without an error. *Measured*: with no lookback, a row three days late was missed; with three days, it landed, and a row nine days late was missed.
- **Use `>=`, not `>`, and only with a key.** `>=` rereads the rows at the newest value, which catches a row that arrived later with the same timestamp. `merge` and `delete+insert` make the reread harmless. `append` writes it again. *Measured*: an `append` model with a `>=` filter, rerun with no new data, appended `o3` a second time and failed its `unique` test:

  ```
  FAIL 1 unique_orders_order_id
  ```
