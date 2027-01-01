---
type: Rule
title: "Schema change impact"
description: "What each kind of schema difference breaks."
---

# Schema change impact

How to do it: [schema-diff](../skills/schema-diff/SKILL.md).

| change | impact | why |
| --- | --- | --- |
| `column_removed`, `table_removed` | `breaks_readers` | Every query that names the column or table fails. A rename shows up as one removed and one added column. |
| `type_changed` | `breaks_readers` | Readers compare, join, cast, and extract with the old type. A widening such as `INT64` to `NUMERIC` can still break a join key or an extract. Clear it only with lineage-impact's proof. |
| `became_nullable` | `breaks_readers` | Readers that assume a value (a join key, a sum, a `not_null` test downstream) now see nulls. |
| `became_required` | `breaks_writers` | Loads that write a null now fail. Readers are unaffected. |
| `partitioning_changed`, `clustering_changed` | `changes_cost` | Results are the same. Scans that pruned on the old column read more. Run **cost-check** on the main readers. |
| `position_changed` | `breaks_positional` | Only readers that use position: `select *` into a contracted table, `insert ... select *`, extracts read by column index. |
| `column_added`, `table_added` | `additive` | Safe for readers that name columns. Positional readers still see the new column. |

A breaking row is a reason to change the plan, not to stop. Ship it in the order of [expand-then-contract](expand-then-contract.md). Add the new column beside the old one, move the readers, then remove the old one in a later change, so each step's diff is `additive` until the last. Give the user the readers and the date each moved before the removal.
