---
type: Rule
title: "Partition and cluster"
description: "How a large table's partition and clustering columns are chosen."
---

# Partition and cluster

How to do it: [modeling-conventions](../skills/modeling-conventions/SKILL.md).

Partition a table when queries filter on one date column, the table is large enough that scans cost money (**cost-check**), or you need partition-level operations (expiration, overwriting one day). BigQuery partitions on one column only, and the choice is fixed at creation: changing it means rebuilding the table ([partitioned tables](https://cloud.google.com/bigquery/docs/partitioned-tables)).

**The column.** Partition on the date readers filter on, usually the event's date (`ordered_at`, `event_date`), not the load time. An incremental model that reads its source by load time still writes a table readers filter by event date (**ingest-patterns** covers both filters). Before choosing, run [references/partition-profile.sql](../skills/modeling-conventions/references/partition-profile.sql) on each candidate: it returns the row count, rows with no date (they land in the `__NULL__` partition), days and months (the partition count at each granularity), the busiest day, and rows before 1960-01-01 or after 2159-12-31 (they land in `__UNPARTITIONED__`). *Measured* on a feed with a null and a 1900 timestamp: `null_rows` 1, `out_of_range_rows` 1, `days` 3, `months` 3.

**The granularity**, per the BigQuery page:

- Day is the default and fits data spread over many dates and added continuously.
- Month (or year) when each day holds little data but the table spans a wide range, or when updates touch more than about 500 dates; cluster on the partition column too.
- Hour only for high volume over a short range (under about six months).
- A table has at most 10,000 partitions; partitions under about 10 GB add metadata, and the page suggests clustering instead. Divide the table's bytes by `days` from the profile. *Ran on BigQuery*: 400 days of events made 400 partitions by day and 14 by month in `INFORMATION_SCHEMA.PARTITIONS`, and `partition-profile.sql` ran unedited on the same events (`days` 400, `months` 14).

**Clustering.** Cluster on the columns queries filter or join on most, in that order, up to four ([clustered tables](https://cloud.google.com/bigquery/docs/clustered-tables)). Tables or partitions under 64 MB gain little, and a clustered table's cost shows only after the query runs; partitioning is what gives a dry-run estimate.

**`require_partition_filter`.** Set it on large fact tables that people query by hand, so a query without a date filter is refused instead of billed (`Cannot query over table ... without a filter over column(s) 'event_date' that can be used for partition elimination`). Everything that reads the table then needs a filter on the partition column, dbt included. *Ran on BigQuery* (each run in [references/bigquery.md](../skills/modeling-conventions/references/bigquery.md)):

- a generic dbt test fails with that error, and passes once it has a `where` config on the partition column (`config: where: "event_date >= '2000-01-01'"`);
- a downstream model that reads the table without a date filter fails to build;
- an `is_incremental()` filter that reads `select max(event_date) from {{ this }}` fails on the model's second run, because that subquery has no partition filter. Use a fixed lookback instead (`where event_date >= date_sub(current_date(), interval 3 day)`), or filter the subquery's partition column too (not run);
- an incremental `merge` is **not** refused: the second run succeeded and read the whole destination (5.4 MiB of a 5.4 MiB table). The setting does not protect a merge's cost. Add `incremental_predicates` on the destination's partition column: with `["DBT_INTERNAL_DEST.event_date >= '2026-01-01'"]`, a literal covering 35 of 400 days, the same merge read 3.0 MiB and kept every row. In a real model the bound is relative to today (`date_sub(current_date(), interval 30 day)`; not run). A predicate narrower than the days the new rows can update inserts duplicates instead of updating (**ingest-patterns**, late rows).

**Filters that prune.** *Ran on BigQuery*, dry runs on a day-partitioned table of 400 days: a constant filter on one day read 1,200 bytes of 480,000 (1/400), and `date_trunc(event_date, month) = '2025-06-01'` read one month (36,000). Refused under `require_partition_filter`: a filter on another column alone, the partition filter `OR`-ed with another column, `format_date('%Y-%m', event_date) = '2025-06'`, and `event_date = (select max(event_date) from ...)`. The functions that keep pruning are listed on [querying partitioned tables](https://cloud.google.com/bigquery/docs/querying-partitioned-tables); a filter not on that list, or computed by a subquery, does not count. Dry-run a query on a partitioned table and read the bytes before you run it.

In dbt-bigquery:

```sql
{{ config(
    materialized='table',
    partition_by={'field': 'event_date', 'data_type': 'date', 'granularity': 'day'},
    cluster_by=['customer_id'],
    require_partition_filter=true
) }}
```
