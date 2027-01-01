---
type: Rule
title: "Describe models"
description: "What every model and column description says."
---

# Describe models

How to do it: [modeling-conventions](../skills/modeling-conventions/SKILL.md).

The minimum, checked by [references/check_conventions.py](../skills/modeling-conventions/references/check_conventions.py):

- every source table, model, and snapshot has a `description`;
- a model's description starts by stating its grain: "One row per order, ..." (the check looks for `one row per`);
- every column the warehouse built for a model or a snapshot has a description, apart from the columns dbt adds to snapshots (`dbt_valid_from` and the rest are exempt on snapshots only; a model's column with the same name needs a description, *measured*: `UNDESCRIBED_COLUMN model.model_shop.fct_orders.dbt_valid_from`).

A useful column description says what the value means in business words, its unit (yen, seconds), its time zone, and what null means ("null while it is current"). Do not repeat the column name. A key that appears in many models is described once in a `{% docs %}` block in a `.md` file under `models/`, and each YAML uses `description: "{{ doc('customer_id') }}"`. *Measured*: the doc block's text was resolved into `target/manifest.json` for `fct_orders.customer_id`.
