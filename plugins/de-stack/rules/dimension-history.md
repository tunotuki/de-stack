---
type: Rule
title: "Dimension history"
description: "When a dimension keeps history, and how the snapshot is configured."
---

# Dimension history

How to do it: [modeling-conventions](../skills/modeling-conventions/SKILL.md).

Decide per dimension whether reports must show an attribute as it was when a fact happened, or as it is now; **requirements-grill** asks, and the answer is a decision record. If as it was, keep a type 2 history; once a source row is overwritten, the old value is gone, and no backfill brings it back.

**The snapshot.** Snapshot the source table, not a staging model, so the history does not change when staging logic does. Configure it in YAML ([dbt snapshots](https://docs.getdbt.com/docs/build/snapshots), dbt 1.9 and later):

```yaml
snapshots:
  - name: snap_shop__customers
    relation: source('shop', 'customers')
    config:
      schema: snapshots
      unique_key: customer_id
      strategy: timestamp
      updated_at: updated_at
      hard_deletes: invalidate
```

- **`strategy: timestamp`** when the source has an `updated_at` that moves on every change. The new version's `dbt_valid_from` and the old one's `dbt_valid_to` are the source's `updated_at`. *Measured*: c1 moved from smb to enterprise with `updated_at` 2026-11-02 09:00; the snapshot held two versions, the first ending at `2026-11-02 09:00:00`, where the second started.
- **A change that does not move `updated_at` is missed.** *Measured*: c3's country changed from us to ca with `updated_at` unchanged; the timestamp snapshot kept one version with country `us`, while the source said `CA`. When the source's `updated_at` cannot be trusted, use `strategy: check` with the columns that matter in `check_cols`. *Measured*: a check snapshot recorded the move to ca, but its version was valid from the time the snapshot ran, not from when the country changed, because the check strategy uses the run's timestamp when no `updated_at` is configured.
- **Only the states a run sees exist.** *Measured*: c2 went smb to mid at 09:00 and mid to enterprise at 15:00, both between two runs; the snapshot held smb and enterprise, and mid never appeared. Run the snapshot at least as often as the attribute changes in a way reports care about, or load the source's change feed instead (**ingest-patterns**, change data capture).
- **`hard_deletes: invalidate`** closes a deleted key's last version; the default, `ignore`, leaves it current forever. *Measured*: after c4 was deleted from the source, the `invalidate` snapshot closed c4's version, with `dbt_valid_to` the time the snapshot ran, and an `ignore` snapshot kept c4 current. (`new_record` adds a row with `dbt_is_deleted`, per the dbt page; not run here.)
- **Test the source's key before the snapshot.** A source that sends a key twice gives that key two current rows. *Measured*: with c1 sent twice, `dbt snapshot` alone exited 0 and left two current rows for c1 (`mid` and `smb`). With `unique` and `not_null` on the source column, `dbt build` ran the source test first, it failed (`source_unique_shop_customers_customer_id`), the snapshot was skipped, and the build exited 1. Run snapshots through `dbt build`, not a bare `dbt snapshot`. *Ran on BigQuery*: an existing key sent twice made `dbt snapshot` fail (`UPDATE/MERGE must match at most one source row for each target row`), but a new key sent twice was inserted twice, the run exited 0, and the key had two current rows.
- **Check the history itself** with [references/scd2-checks.sql](../skills/modeling-conventions/references/scd2-checks.sql): it returns one row per key with more than one current row, and per pair of a key's versions whose ranges overlap. Fill it as a dbt singular test (the fixture's `tests/assert_snap_shop__customers_scd2.sql` is the filled template), with `{{ ref('snap_shop__customers') }}` as the history. *Measured*: no row after each day's changes; after the duplicate above, `more than one current row` and `overlapping ranges` for c1. It ran unedited on BigQuery too, and reported the new key sent twice.
- A snapshot cannot be rebuilt: dbt ignores `--full-refresh` for it, per the dbt page. Keep it in its own schema, back it up like a source, and never drop it to "fix" it.
