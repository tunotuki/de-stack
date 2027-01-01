---
type: Rule
title: "Production watch"
description: "Which checks run against production, with which credential."
---

# Production watch

How to do it: [pipeline-ops](../skills/pipeline-ops/SKILL.md).

Which checks to schedule:

- **The age of the newest load against the clock**, on every source, from quality-watch's `age.sql`. A freshness check between two layers still passes when neither layer receives rows. *Measured*: with no load for five hours, the age check failed with `age_minutes` 319 against a threshold of 180, and the layer check between `stg_orders` and `fct_daily_orders` passed.
- **Grain** on every table a reader uses (`grain.sql`), and **layer freshness** (`freshness.sql`) on every mart, for a build that did not run.
- **Volume** (`volume.sql`): the newest complete period's row count against the average of the periods before it. *Measured*: a day that stopped loading at 10:00 had 20 rows against an average of 48; every dbt test and the grain, freshness, and range checks passed, and only the volume check failed. A day loaded twice under new ids (96 rows) failed it too, while the grain check passed. Its bounds are inclusive: 24 rows against 48 with `min_ratio` 0.5 passes.
- **Accepted range** (`accepted-range.sql`) on amounts readers sum: a value no order can have.

Run the watch with a credential that can only read, never with the pipeline's own, and never let it build: `dbt show` selects and writes no model. On BigQuery, set `maximum_bytes_billed` in the watch's profile and price each check with **cost-check**, times the runs per day.

Run `dbt source freshness` before the build, as its gate. `dbt build` does not check source freshness. *Measured*: on a source five hours stale, `dbt source freshness` exited 1 with `ERROR STALE freshness of raw.orders`, and `dbt build` exited 0, rebuilding the same rows. On BigQuery, freshness from table metadata (no `loaded_at_field`) measures the last write, not the load time in the rows; set `loaded_at_field` (see [bigquery.md](../skills/pipeline-ops/references/bigquery.md)).
