---
type: Rule
title: "Conformed dimensions"
description: "One entity has one dimension."
---

# Conformed dimensions

How to do it: [modeling-conventions](../skills/modeling-conventions/SKILL.md).

One entity, one dimension. `dim_customers` lives in `models/marts/core/`, carries the definitions every mart shares (who is a test account, who counts as a reportable customer), and every mart that needs a customer attribute joins it. A mart that rebuilds the customer from staging gets its own definition, and its numbers drift from everyone else's.

- Mark each shared dimension in its YAML with `config: meta: {conformed: true, entity: [shop.customers]}`. `entity` names the source tables (`<source>.<table>`) or seeds the entity comes from; the checker uses it to tell a mart that rebuilds the dimension from one that only reads another entity the dimension also uses.
- Put the flag a report filters on in the dimension (`is_reportable`), not a `where` clause copied into each mart.
- Test every fact's key against it with `relationships`, so a fact whose customer is missing fails the build (section 2 of **modeling-conventions** shows one).
- Describe the shared key once in a doc block and reuse it with `{{ doc('customer_id') }}` (section 5 of **modeling-conventions**).

*Measured*: `customers_by_segment` rebuilt from `stg_shop__customers` built and passed its tests, and counted 5 customers against the dimension's 4, with the test account c5 back in enterprise. [references/check_conventions.py](../skills/modeling-conventions/references/check_conventions.py) reports any mart that is not a shared dimension and reads a staging model built from the same source as one: `BYPASSES_DIMENSION model.model_shop.customers_by_segment reads model.model_shop.stg_shop__customers, built from the same source as the conformed model.model_shop.dim_customers, model.model_shop.dim_customers_history: read the dimension instead`. It still did when `stg_shop__customers` was ephemeral.

The check is limited to the entity's sources. *Measured*: with `first_order_at` added to `dim_customers` from `stg_shop__orders`, and a `daily_revenue` mart reading `stg_shop__orders`, the check reported 0 findings: orders are not the customer entity. A conformed dimension without `entity` is reported (`NO_ENTITY model.model_shop.dim_customers is conformed but its meta has no entity`), and so is a name it is not built from (`ENTITY_NOT_UPSTREAM model.model_shop.dim_customers declares entity shop.customer, which it is not built from`), so a typo cannot switch the check off.

A team that truly needs a different concept (tax revenue as reported to the authority) gets a model with a different name and a different glossary term (**data-modeling-docs**), not `finance_customers` beside `marketing_customers`.
