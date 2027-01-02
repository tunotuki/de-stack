---
type: Rule
title: "Model layers"
description: "What each layer may do and read."
---

# Model layers

How to do it: [modeling-conventions](../skills/modeling-conventions/SKILL.md).

Each model sits in a folder that names its layer, and the folder decides what it may do and read:

| layer | folder and name | does | may read | builds |
| --- | --- | --- | --- | --- |
| staging | `models/staging/<source>/stg_<source>__<entity>s` | one model per source table: rename, cast, convert units, categorize. No joins, no aggregation | sources, seeds, snapshots, base models | views |
| staging, base | `models/staging/<source>/base/base_<source>__<entity>s` | combines source tables that only make sense together (a table and its deletes table), for the one staging model that reads it | sources, seeds, snapshots | views |
| intermediate | `models/intermediate/int_<entity>s__<verb>` | joins, reshaping, and logic several marts reuse; never read by people | staging, intermediate | views or ephemeral |
| marts | `models/marts/<area>/` named by the entity (`fct_orders`, `dim_customers`, `revenue_by_segment`) | one entity or event per row at a declared grain; what readers and dashboards read | staging, intermediate, marts | tables or incremental |
| snapshots | `snapshots/snap_<source>__<entity>s` | type 2 history of a source table (section 2 of **modeling-conventions**) | sources, seeds, ephemeral staging | snapshot tables |

The rules a reviewer can check:

- Only staging models and snapshots read `source()`. A mart that reads a source skips the renames and casts every other model relies on.
- A staging model reads one source table. When two must be combined before anything can use them (a table and its deletes table), do it in a `base_` model under the staging folder, read it from the staging model, and say so in the description. Only staging models read base models. *Measured*: with `base_shop__customers` reading the source and `stg_shop__customers` reading it, both built and the checker reported 0 findings; a mart that read the base model was reported as `LAYER model.model_shop.customer_countries (marts) reads model.model_shop.base_shop__customers (base)`.
- Readers read marts only. Grant access on the marts' datasets, not on staging (**data-protection**).
- A mart reads other marts when it changes the grain (customers summarizing orders). Two marts that build the same concept for two teams are one mart with two names; see section 4 of **modeling-conventions**.
- Set the materialization per folder in `dbt_project.yml` (`staging: +materialized: view`, `marts: +materialized: table`), so a new model gets its layer's default. *Measured*: `stg_shop__orders` and `int_orders__segment_at_order` built as `VIEW`, and `fct_orders` and `dim_customers` as `BASE TABLE`.
- Another domain reads only the marts a domain publishes, never its staging or intermediate models. Inner models change without notice.
- A model is one `select`. Writes, grants, and calls to other systems live in its configuration or in the loader, where a reviewer looks for them.
