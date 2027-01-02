---
type: Rule
title: "Data classification"
description: "The four classes, their handling, and where the class is written."
---

# Data classification

How to do it: [data-protection](../skills/data-protection/SKILL.md).

Give every column one class, in the source and in every model, and handle it by its class:

| class | what it is | handling |
| --- | --- | --- |
| public | figures already published, a product catalog | none |
| internal | business data that names no person: amounts, countries, timestamps, order ids | readers with access to the dataset |
| personal | anything that identifies a person alone or combined with other columns: name, email, phone, address, birth date, customer or device id, IP address | restricted layers only; a mart for a broad audience aggregates it away or drops it; an analysts' mart carries a keyed hash instead of the raw value (section 4 of **data-protection**); retention and erasure apply |
| sensitive | health, religion, ethnicity, sexual life, union membership, government ids, payment card numbers, credentials | do not load it unless a requirement names the use; if loaded, a separate dataset or a policy tag that only the named readers pass; only in `restricted` models, never in a mart for analysts or a broad audience |

Pseudonymous is not anonymous. A customer id, and a keyed hash of an email, still single out one person, so they stay personal. Aggregation removes a person only when no group is small; section 9 of **data-protection** and [`references/group-size.sql`](../skills/data-protection/references/group-size.sql) measure group sizes.

Never paste a real personal value into a sample row, a log, a plan, or a pull request. Use synthetic rows, or counts.

Write the class where the tools see it: `config: meta: {classification: personal}` on each column in the dbt YAML, and the readers of each model, snapshot, and seed as `config: meta: {audience: broad | analysts | restricted}`. A `broad` model may hold public and internal columns, an `analysts` model personal ones too, and only a `restricted` model sensitive ones. Sources count as restricted. Then run [`references/check_classification.py`](../skills/data-protection/references/check_classification.py) after `dbt docs generate`:
