# Acceptance criteria

| id | target | kind | range (period, condition) | expected | tolerance | source of the expected value | check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC1 | {{table.column}} | {{a kind below}} | | | | {{a sentence of the requirement, a report of the source system}} | {{file name, filled after the build}} |

## Kinds and their checks

| kind | check |
| --- | --- |
| grain | `grain.sql` of **quality-watch** |
| row count | `reconcile.sql` of **quality-watch**, with `1 as amount` on both sides |
| total | `reconcile.sql` of **quality-watch** |
| equal per key | `compare-definitions.sql` of **definition-grill** |
| share of nulls | `null-rate.sql` of **quality-watch** |
| range of values | `accepted-range.sql` of **quality-watch** |
| content of the newest period | `freshness.sql` of **quality-watch** |
| age of the newest load | `age.sql` of **quality-watch** |
| sudden change in volume | `volume.sql` of **quality-watch** |
| logic of one model | a dbt unit test, **test-first-data** |
| shape of the columns | a model contract, **schema-diff** |
| rerun | two builds compared with `same-result.sql` of **sql-unslop** |
| personal data | `check_classification.py` of **data-protection** |
| cost | the dry run of **cost-check** |

- Take the expected value from the requirement or the source data, never from the new query's output.
- Compare with a layer near the source, not with the neighbour.
- A total is not enough for an amount that matters. +100 and -100 cancel in it, so add "equal per key".
- Break the data once on purpose and see the check fail, an empty table included.

## As a dbt test

dbt fails a test that returns rows. Every check of **quality-watch**, and `same-result.sql`, returns one row with the verdict in `ok`. Wrap the filled check:

```sql
select * from (
{{filled check}}
) as checked
where ok <> 1
```

`compare-definitions.sql` has no `ok`. It returns a row for each kind of difference, and no row when both sides are empty. This form fails on any difference, and when both sides are empty:

```sql
select * from (
select
  coalesce(sum(row_count), 0) as compared_keys,
  coalesce(sum(case when difference <> 'same' then row_count else 0 end), 0) as different_keys
from (
{{filled compare-definitions.sql}}
) as classes
) as checked
where different_keys > 0 or compared_keys = 0
```

It misses a key that repeats on one side, so add `check-keys.sql` of **definition-grill** as a second test. That one returns rows only when it fails and needs no wrapping.

A test written by hand passes on an empty table unless it looks for one, because it then returns no rows.
