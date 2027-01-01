---
type: Rule
title: "Semantic model authority"
description: "Where a metric is computed when people and agents ask in words, and what the vocabulary around it may hold."
---

# Semantic model authority

How to do it: [data-modeling-docs](../skills/data-modeling-docs/SKILL.md).

- **One executable definition per metric**, in the dbt model or the semantic layer. The glossary explains which metric a word means. It holds no formula, because a formula written twice drifts, and a query that ignores the written one still runs.
- References go one way: glossary to metric. The metric's definition does not read the glossary.
- Check the references by machine. A term that points to a metric that does not exist fails the build.
- Keep the kinds of relation few and fixed: `is_a`, `part_of`, `measures`, `derived_from`. Add a kind when a real question needs it.
- Do not add a graph database or an ontology platform for a few hundred relations. Files in Git are enough until two platforms must share one vocabulary, or questions that cross several relations come up in real use.
- A word with no metric behind it gets the answer "not defined", never an improvised calculation.
- A catalog describes and does not enforce. Access is enforced where the data is read ([ai-data-access](ai-data-access.md)).
