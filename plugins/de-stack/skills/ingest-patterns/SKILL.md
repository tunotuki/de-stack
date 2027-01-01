---
name: ingest-patterns
description: "Build an incremental load that survives reruns, duplicates, late rows, deletes, and source schema changes: pick the dbt incremental strategy, write the is_incremental() filter with a lookback or on the load time, keep the latest row per key, apply a change feed with tombstones ordered by its sequence, set on_schema_change, quarantine rows that cannot load in a dead-letter table and replay them once fixed, find the days a load missed with compare-periods.sql, and backfill them in bounded batches with a done-partitions log. Use when writing or changing an incremental model or a load from a source system, when a table holds duplicates, misses late rows, or keeps deleted rows, when one bad row stops a load or is dropped without a trace, before a backfill, or for /ingest-patterns."
---

# Ingest patterns

The rules say what a load must guarantee: [rerun-safely](../../rules/rerun-safely.md), [backfill-on-purpose](../../rules/backfill-on-purpose.md), [contract-the-schema](../../rules/contract-the-schema.md), and [state-the-freshness](../../rules/state-the-freshness.md). This skill is how to build it with dbt incremental models, and how to check each guarantee with a query.

**Where this skill starts.** It starts at the raw table: a table the loader wrote and this skill reads. How the data left the source, which extraction pattern fits, what the loader keeps between runs, and what the raw layer records about each delivery (receipts, extraction evidence, missing and repeated deliveries) belong to the **source-landing** skill, and its checks run before the model here is built. A hole in the raw table cannot be fixed by any filter in this skill.

Every behavior marked *measured* ran on dbt Core 1.12.7 with dbt-duckdb 1.11.1 in `tests/dbt/ingest_scenarios.py`, on synthetic feeds, and the quoted output is what that run printed. The models are in [models.md](references/models.md). BigQuery statements come from Google's and dbt's documentation and are in [bigquery.md](references/bigquery.md); none of them ran on BigQuery.

## Before writing the model

If the raw table has no receipts per delivery, or nobody can say how the source is extracted, stop and use the **source-landing** skill first. The five facts below are read from the raw table that skill sets up.

Write down five facts about the source. Each one decides a step below.

| fact | example | decides |
| --- | --- | --- |
| **Key**: what names one row of the target | `order_id` | `unique_key`, the de-duplication partition |
| **Order column**: what says which version of a key is newer | a change sequence, else an update time | the de-duplication order |
| **Load column**: when the loader wrote the row | `_loaded_at` | the incremental filter |
| **Delete signal**: how a delete reaches you | an `op` column, a deleted flag, or nothing | tombstones, or a periodic full extract to compare against |
| **Lateness**: how long after its event time a row can arrive | the largest load time minus event time in the source so far | the lookback window, how long tombstones stay |

Never order versions by arrival. Two changes to one key can arrive in the opposite order of their commits.

If the table is small enough to rebuild on every run within its cost and time budget, materialize it as a `table` and stop here. A full rebuild has no filter to miss rows, no batch to hold duplicates, and no schema drift to ignore. Make it incremental when the rebuild costs too much.

## Pick the strategy

Follow [incremental-strategy](../../rules/incremental-strategy.md): which incremental strategy fits what the source gives.

## Write the filter

Follow [incremental-filter](../../rules/incremental-filter.md): which column an incremental filter uses, and how wide it reads.

Then prove the incremental build equals a rebuild. Build the model incrementally over several deliveries, build it again from scratch into another schema (a second target, or `--full-refresh` on a copy), and compare the two with sql-unslop's [same-result.sql](../sql-unslop/references/same-result.sql). *Measured*: a `merge` model with no de-duplication passed its rerun, but its rebuild held one row the incremental build did not, an older version of `o1`:

```
before_rows  after_rows  rows_only_in_before  rows_only_in_after  ok
4            5           0                    1                   0
```

To test the incremental branch's logic on fixed rows, override `is_incremental` in a dbt unit test (test-first-data's [dbt.md](../test-first-data/references/dbt.md)).

## Keep the latest row per key

Follow [latest-row-per-key](../../rules/latest-row-per-key.md): how a batch and the stored rows resolve to one row per key.

## Apply a change feed

Follow [change-feed](../../rules/change-feed.md): how changes are ordered, stale ones dropped, and deletes kept.

## Find the rows a load missed

[compare-periods.sql](references/compare-periods.sql) compares the keys of a source and a target per period and returns one row per period with `missing_rows`, `extra_rows`, `repeated_rows`, and `ok`. The failing periods are the backfill window. *Measured* on the lookback model after four deliveries, with a row nine days late (first two periods shown):

```
period      source_keys  target_rows  missing_rows  extra_rows  repeated_rows  ok
2026-03-01  2            1            1             0           0              0
2026-03-02  2            2            0             0           0              1
```

Run it over a window longer than the lookback, so it reaches the rows the filter no longer reads, and add it to the pipeline's checks (the **quality-watch** skill). Fill the source side after its de-duplication, so a re-sent row counts once. No rows at all means the window holds no data on either side, which is a failure, not a pass.

## Quarantine rows that cannot load (dead letter)

Follow [dead-letter](../../rules/dead-letter.md): which rows are quarantined, which are not, and what an entry holds.

### Reprocess

An entry is **open** until something resolves it. The open view lists one row per record, with `attempts`, and drops a record when a later load of the same content or of the same key passed every rule, or when a person wrote it into a discards table. Work through the open entries by reason:

1. **Our rule was wrong** (`returned` is a real status): change the rule in the checking view. *Measured*: a rule fix alone changed nothing. `o5` stayed out of the table and stayed open, because the clean model reads only rows loaded since its newest one, and its delivery was older.
2. **Replay**: write the quarantined originals into the landing table again with a new load time, for one reason at a time (the replay statement in [models.md](references/models.md#replay-the-open-entries-of-one-reason)). The rows take the normal path: the same checks, ranking, and stored-row check as any delivery. *Measured*: after the fix, replaying `status is not allowed` put `o5` in the table as `returned 500`, left no new entry, and closed it. A replay changes the landing table only by appending.
3. **The producer sends a corrected row**: it loads as any row does. *Measured*: `o4` resent with amount `400` landed, and its entry closed by the key.
4. **Nothing can fix it** (the row with no key): write its `record_id` and the reason into the discards table. It leaves the open view and stays in the dead-letter table. *Measured*: the open view then held 0 entries and the table still held the row.

Replay only after the cause is fixed. *Measured*: replaying `amount is not an integer` with nothing fixed added an attempt, not an entry to the open list (`o4` at 2 attempts, still 2 open entries, not 3), and failed the budget below, because the whole replay delivery was rejected. A replay that trips the budget says the fix did not work.

Limits (read from the models; not run):

- An entry closes on any later row of the same key that passes the rules, so a resend of an old version (new `_loaded_at`, old `updated_at`) closes it too. The open view does not check that `orders` took the row.
- The dead-letter table is append-only and its filter starts from `coalesce`, so emptying it or deleting its newest `_loaded_at` makes the bad rows still in landing come back with a new `failed_at`. Purge only after the same rows have expired from landing.
- `--full-refresh` rebuilds the table and sets every `failed_at` again, so the original failure times are lost.

### Watch the count, and set a limit

Follow [dead-letter-limits](../../rules/dead-letter-limits.md): the share and the cap that stop a build.

## Set on_schema_change

Follow [on-schema-change](../../rules/on-schema-change.md): the on_schema_change setting every incremental model has.

## Backfill

A backfill rewrites a bounded window of history on purpose ([backfill-on-purpose](../../rules/backfill-on-purpose.md)). For a microbatch model:

1. **Set the window**: the first and last failing period from compare-periods, or the periods the change affects.
2. **Price it**: rows per period in the source; on BigQuery the dry-run bytes (the **cost-check** skill).
3. **Open the log** before the first batch, at `docs/backfills/<model>-<first period>.md`:

   ```
   | period | command | source_keys | target_rows | ok | checked_at |
   | --- | --- | --- | --- | --- | --- |
   ```

4. **Run one period**: `dbt run --select <model> --event-time-start 2026-03-01 --event-time-end 2026-03-02`. Run compare-periods for it, and write its row in the log. *Measured*: this command ran exactly the batch for 2026-03-01 (`batch_results` in `target/run_results.json`), and that day then matched while 2026-03-09 stayed missing.
5. **Run the rest in bounded commands**, a week or a month each, and log each period after its check. If the run stops, the log says which periods are done and verified.
6. **Rebuild the readers** for the same window: `--select <model>+` with the same flags.

Facts that change the plan:

- A microbatch model's `lookback` counts back from the current time, not from the newest data (dbt's microbatch page). *Measured*: a plain run built only batches near today, and two late March rows stayed missing until the backfill. A late row older than the lookback always needs a backfill.
- `--event-time-start` and `--event-time-end` go together, in UTC (dbt's microbatch page).
- Set `full_refresh: false` on a microbatch model, as dbt recommends. *Measured*: with it, `dbt run --full-refresh` ran the plain batches instead of rebuilding the table.
- dbt documents `dbt retry` to rerun only the failed batches. It did not run here.

For a model that is not microbatch, the tested backfill is a rebuild (`dbt run --select <model> --full-refresh`), which equals the incremental build when the checks above pass. Use it when the table is small enough; otherwise make the model microbatch before the backfill.

## Final response

- The five source facts, and the strategy and filter they led to.
- For a dead letter: the rules, the open entries by reason before and after, and the limits chosen.
- The rebuild comparison's row (same-result) and the compare-periods rows that failed, before and after.
- For a backfill, the log path and the periods done.
- What did not run: anything on BigQuery, and any claim you took from documentation.
