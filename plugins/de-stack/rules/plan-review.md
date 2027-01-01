---
type: Rule
title: "Plan review"
description: "Who reviews a plan before the build, from which viewpoint, and when the review is over."
---

# Plan review

How to do it: [de-mode](../skills/de-mode/SKILL.md).

A plan is reviewed before the build, by fresh agents that did not write it. Each gets one viewpoint, because a reviewer asked for everything finds the easy things.

| pass | viewpoint | asks |
| --- | --- | --- |
| 1 | specification | Does the plan answer the request? Which decision, grain, freshness, or history is assumed and not stated? |
| 1 | design | Is the grain right on both sides of every join? Is history kept where a later question needs it? Which reader, backfill, cost, or personal column is missing from the impact? |
| 1 | implementation | Can each step be built and undone in this order? Does a rerun leave the same rows? |
| 2 | test coverage, by an agent that does nothing else | Which acceptance criterion has no check? Which broken input would every planned check pass? Cover an empty table, a duplicate key, a null key, a late row, a repeated delivery, and two errors that cancel in a total. |

- Pass 2 starts after the findings of pass 1 are settled, so the tests are judged against the final design.
- Give a reviewer the plan, the product page, the rules, and the decision records in force. Leave out the conversation that led to the plan.
- A finding changes the plan or gets a written reason. Findings use the priorities of [change-review](change-review.md), and the build starts at zero P0 and zero open P1.
- When no second agent can run, say so, and do the passes one after another yourself, each labelled as a self-review. A self-review is never reported as an independent one.
