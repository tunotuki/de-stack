---
type: Rule
title: "Human review depth"
description: "How closely a person reviews a change, by what the change can damage."
---

# Human review depth

How to do it: [de-mode](../skills/de-mode/SKILL.md).

A person reviews after the agents' findings are settled, never in their place. The depth follows the damage a mistake would do, not the size of the diff.

| depth | when | the person reads |
| --- | --- | --- |
| full | personal data, access, money or a figure that leaves the company, a metric another team reads, a backfill, anything that cannot be undone | the plan, the diff, the evidence, and one number checked by hand against its source |
| normal | a new or changed mart with known readers | the plan's summary, the impact table, the reconciliation rows |
| light | an internal model with no reader, documentation, a refactoring that returns the same rows | the summary and the check results |

- When two rows fit, take the deeper one.
- Hand over the smallest set that lets the person decide: what changes for readers, the numbers before and after, what is unproven, and the question.
- A light review does not remove a stop point.
