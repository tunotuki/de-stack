---
type: Rule
title: "Change plan"
description: "When a change needs a written plan, what the plan holds, and the order it is filled in."
---

# Change plan

How to do it: [de-mode](../skills/de-mode/SKILL.md).

Write a plan when the change does any of these: it alters a table others read, it recomputes history, it changes what a metric means, or it touches two or more models. Adding one column to one model that nothing reads needs no plan.

- **The plan is the most important document of the change.** A mistake found here costs a sentence. The same mistake found after the build costs a backfill.
- **Fill it in this order: specification, then design and implementation, then the test plan.** A test plan written from the implementation tests what was built, not what was asked.
- Start from [change-plan.md](../templates/change-plan.md). Keep it at `docs/plans/<issue>-<slug>.md`. Leave no section blank: write `none` and the reason.
- Name what the change does not do: the tables and the **periods** it leaves alone.
- Write every acceptance criterion with its target, kind, range, expected value, tolerance, source of the expected value, and check. A criterion that lacks one of the seven is an open requirement, so go back and ask. Form and kinds: [acceptance-criteria.md](../templates/acceptance-criteria.md).
- Mark each step that reaches a stop point with its id. An approved plan lifts no stop point ([stop-points](stop-points.md)).
- Time is not fixed by this rule. Expect planning and its review to take a larger share of the work than writing the SQL, and let the size of the change decide.
