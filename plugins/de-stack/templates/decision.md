---
type: Decision Record
title: "{{what was decided, as a sentence}}"
description: "{{the decision and its reason in one sentence}}"
tags: [{{grain | partitioning | history | retention | layering | backfill | metric}}]
status: draft
generated: { by: "{{who or what wrote this}}", at: "{{YYYY-MM-DDThh:mm:ss+09:00}}" }
sources:
  - resource: "{{URL or path of a measurement, an official page, or the requirements document}}"
---

# Context

{{the problem, the constraints, the numbers measured, each with its source}}

# Options

| option | for | against | numbers (cost, rows, migration) |
| --- | --- | --- | --- |
| A (chosen) | | | |
| B | | | |
| as it is now | | | |

# Decision

{{one to three sentences}}

# Consequences

- Tables and readers that change:
- Backfill needed:
- Drawbacks accepted:
- How to undo it, or why it cannot be undone:
- How we check that it is kept: {{a test, a checker, or "in review"}}

# Look again when

{{what would change this decision, such as a number of rows in a day}}
