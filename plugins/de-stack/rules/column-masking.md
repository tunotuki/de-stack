---
type: Rule
title: "Column masking"
description: "How a column is restricted, in order of preference."
---

# Column masking

How to do it: [data-protection](../skills/data-protection/SKILL.md).

In order of preference:

1. **Drop the column** from every model whose readers do not need it.
2. **A keyed hash for a join key.** Readers who join on a person but need not know who get `sha256(key || value)` with the key in a table only the pipeline reads. *Measured*: an unkeyed `sha256` of the emails was reversed for all 5 of 5 emails by hashing a list of 50 candidate addresses; the keyed tokens matched none of them, and with the key the same list matched all five. Keep the key out of SQL text: BigQuery keeps every query's text in `INFORMATION_SCHEMA.JOBS` for 180 days, readable by anyone with `bigquery.jobs.listAll`. The keyed token is still personal (section 1 of **data-protection**).
3. **An authorized view** in its own dataset that selects only the allowed columns or the keyed hash; readers get Data Viewer on the view's dataset and nothing on the source. Measured on BigQuery: authorizing the view and reading the access entry back.
4. **Policy tags and dynamic data masking** (column-level access control): a taxonomy of policy tags, Fine-Grained Reader for who sees the raw value, masking rules (SHA-256, nullify, default value, email mask, last four characters) for who sees a masked one. dbt sets a column's tag with `policy_tags` and needs `persist_docs: {columns: true}`. Not run: the sandbox account cannot create taxonomies or data policies.
