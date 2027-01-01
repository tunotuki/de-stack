---
name: modeling-conventions
description: "Lay out a dbt project so every model has one obvious place and one obvious job: the staging, intermediate, and marts layers with what each may do and read, a type 2 dimension with a dbt snapshot and the test that no key has two current rows, the partition column, granularity, clustering, and require_partition_filter on BigQuery, conformed dimensions that every mart shares, and a minimum standard for model and column descriptions, with a checker for layers, dimensions, and descriptions. Use when starting a dbt project or a new mart, when adding a model and unsure which layer it belongs to, when a dimension must keep history, before partitioning a BigQuery table, when two marts disagree on what a customer is, when dbt docs is empty, or for /modeling-conventions."
---

# Modeling conventions

A junior engineer who opens an empty `models/` folder invents a layout, and the next one invents another. This skill fixes the layout and the habits that are expensive to change later: which layer a piece of logic goes in, how a dimension keeps its history, how a large table is partitioned, how marts share one definition of a customer, and what every model and column must say about itself.

Behavior marked *measured* ran on dbt Core 1.12.7 with dbt-duckdb 1.11.1 in `tests/dbt/model_scenarios.py`, on the `tests/fixtures/model-shop` fixture, and the quoted output is what that run printed. BigQuery behavior is in [references/bigquery.md](references/bigquery.md), each statement marked with whether it ran on BigQuery.

A new project starts on the version in [dbt-version](../../rules/dbt-version.md). Record a convention you pick that a later reader could question (the partition column, the history type of a dimension, a departure from the layers below) as a decision record (**data-modeling-docs**).

## 1. Layers

Follow [model-layers](../../rules/model-layers.md): what each layer may do and read.

dbt enforces none of this. *Measured*: a mart reading a source, a staging model reading another staging model, an intermediate model reading a snapshot, a model outside every layer folder, and a staging model without the `stg_` prefix each built with `dbt build --select` (exit 0), and `dbt docs generate` exited 0. Check the layout with [references/check_conventions.py](references/check_conventions.py), which reads `target/manifest.json` and `target/catalog.json`:

```bash
dbt build && dbt docs generate
python check_conventions.py .
```

It prints one line per finding and exits 0 when there is none, 1 when there are findings, and 2 when an artifact is missing, is not valid JSON, or the catalog is empty. It checks the project's own models, snapshots, and sources, not those of installed packages. *Measured*: a model from a local package (`dbt deps`), outside every layer folder and without a description, was skipped, and the check exited 0. *Measured*, one variant at a time on the fixture:

- `LAYER model.model_shop.revenue_by_segment (marts) reads source.model_shop.shop.orders (source)`
- `LAYER model.model_shop.stg_shop__orders (staging) reads model.model_shop.stg_shop__customers (staging)`
- `LAYER model.model_shop.int_orders__segment_at_order (intermediate) reads snapshot.model_shop.snap_shop__customers (snapshot)`
- `NO_LAYER model.model_shop.order_counts is not under staging/, intermediate/, or marts/`
- `NAMING model.model_shop.shop_order_ids is in staging and does not start with stg_ or base_`

Run it in CI after `dbt docs generate`, next to the build (**data-delivery**). An existing project that does not pass is moved one model at a time, each with **schema-diff** and **lineage-impact**, not renamed in one pull request.

## 2. Keep history: a type 2 dimension

Follow [dimension-history](../../rules/dimension-history.md): when a dimension keeps history, and how the snapshot is configured.

**The models on top.** A staging model renames the snapshot's columns (`dbt_valid_from as valid_from`, `dbt_valid_to as valid_to`, `dbt_valid_to is null as is_current`), and a mart exposes it as `dim_<entity>_history`. A fact takes the version valid when it happened:

```sql
left join history
    on history.customer_id = orders.customer_id
    and orders.ordered_at >= history.valid_from
    and (history.valid_to is null or orders.ordered_at < history.valid_to)
```

*Measured*: o10 was placed while c1 was smb and o20 after c1 became enterprise. Joined this way, `revenue_by_segment` gave smb 300; joined to the current dimension instead, smb 200 and enterprise 600: the current join restated last month's revenue by this month's segments. Put the attribute as of the fact on the fact (`segment_at_order`) and name it so.

**The current dimension** is the latest version of every key from the history, deleted keys included with an `is_deleted` flag, not the current source table. *Measured*: built from the current source, `dim_customers` lost c4 after the delete, and `dbt build` exited 1 on the `relationships` tests from `fct_orders` and `dim_customers_history` to it (`FAIL 1`); built from the history, c4 stayed as `is_deleted = true, is_reportable = false` and every test passed.

## 3. Partition and cluster a BigQuery table

Follow [partition-and-cluster](../../rules/partition-and-cluster.md): how a large table's partition and clustering columns are chosen.

## 4. Conformed dimensions

Follow [conformed-dimensions](../../rules/conformed-dimensions.md): one entity has one dimension.

## 5. Describe every model and column

Follow [describe-models](../../rules/describe-models.md): what every model and column description says.

*Measured*, on the fixture after `dbt docs generate`: every model, snapshot, and source was described, as was every declared column (12 models and snapshots, counting the run's two comparison snapshots, and 2 sources), and the check reported 0 findings. Then, one at a time:

- a model without a description: `UNDESCRIBED_MODEL model.model_shop.customers_by_segment`;
- a description without its grain: `NO_GRAIN model.model_shop.revenue_by_segment: the description does not say "one row per ..."`;
- a column added in SQL without YAML: the build exited 0, the manifest did not list `tax` and the catalog did, and the check printed `UNDESCRIBED_COLUMN model.model_shop.fct_orders.tax`;
- a model declared but not built: `NOT_IN_CATALOG`; an empty catalog exited 2 with `EMPTY_CATALOG`, a truncated one exited 2 with `INVALID_JSON`, and a missing one exited 2 with `MISSING`.

On BigQuery, set `+persist_docs: {relation: true, columns: true}` for marts in `dbt_project.yml`, so the descriptions reach the tables people browse in the console. *Ran on BigQuery*: with it, `bq show` listed the model's and every column's description from the YAML; the same YAML on a model without it left the table and its columns without a description (see [references/bigquery.md](references/bigquery.md)).

## 6. Hand over

The project follows the conventions when:

- [ ] every model is under `staging/`, `intermediate/`, or `marts/` with its layer's prefix, and `check_conventions.py` exits 0 in CI after `dbt docs generate`;
- [ ] each dimension that must keep history has a snapshot on the source with a tested source key, `hard_deletes` set, and `scd2-checks.sql` as a singular test, and facts join it at the time of the fact;
- [ ] each large BigQuery table has a partition column chosen with `partition-profile.sql`, a granularity, clustering, and `require_partition_filter` where people query it, its tests, downstream models, and incremental filters work with that filter, and its incremental `merge` has `incremental_predicates`;
- [ ] each entity has one dimension marked `conformed: true` with its `entity`, and every fact's key has a `relationships` test to it;
- [ ] every model states its grain, every column is described, and shared keys use doc blocks;
- [ ] the partition column, history type, and any departure from these layers are recorded as decisions.
