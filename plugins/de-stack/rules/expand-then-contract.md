---
type: Rule
title: "Expand Then Contract"
description: "Apply when renaming, retyping, or removing a column, or replacing a table that others read. Add the new, migrate the readers, then delete the old."
tags: [principle]
---

# Expand Then Contract

Change a shared schema in three steps. Expand by adding the new column or table next to the old one, filled by the same pipeline. Migrate every reader to the new one and confirm that none still read the old. Contract by deleting the old one in the same wave that finishes the last migration.

Do not leave both indefinitely. Find the readers first with the **lineage-impact** skill, including the ones a text search misses (BI extracts, scheduled queries, views, other repos).

Do not rename a column only to fit a naming rule. The rule is for new columns.

The test: can you list every reader of the old column, and the date each one moved?
