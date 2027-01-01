---
type: Rule
title: "Source schema change"
description: "What the load does when the source changes its columns."
---

# Source schema change

How to do it: [source-landing](../skills/source-landing/SKILL.md).

*Design rule, not run*, except where it names a check from another skill.

1. **Land without breaking.** The raw table takes the new column or keeps the old shape; it must never reject a delivery because of a column. Land as text, or in a semi-structured column when the loader supports it, so a retyped column still lands.
2. **Notice it.** Compute `columns_hash` of each delivery and compare it with the previous delivery of the entity. A different hash opens a schema change item for the entity. The **schema-diff** skill classifies a built table's schema, and its classes (added, removed, retyped) are the vocabulary to use.
3. **Do not let it pass silently downstream.** ingest-patterns sets `on_schema_change` on every incremental model, and the staging model selects columns by name. A new column then waits for a decision instead of a quiet drop (ingest-patterns measured this on dbt-duckdb).
4. **Ask the producer, in writing.** Name the owner of the source (from the spec) and ask for notice before a change. That agreement is a producer contract, and de-stack has no template for one.
5. **A removed or renamed column** shows as a column that is all null from some delivery on. The staging model's `not_null` or volume checks (**quality-watch**) catch it only when the column is in them. Record which raw columns the models read, so a removal is traced to its readers (**lineage-impact**).
