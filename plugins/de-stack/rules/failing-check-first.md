---
type: Rule
title: "Failing check first"
description: "Where expected values come from, which checks are worth having, and what may not be done to make one pass."
---

# Failing check first

How to do it: [test-first-data](../skills/test-first-data/SKILL.md).

Derive the expected rows from the requirement, never from running the model. Write the requirement as a comment above the test. An expected value the current SQL produced proves nothing.

A uniqueness test passes on a table whose sums are wrong. de-stack's own test project builds green with `unique` on the order key while every order with more than one line counts its shipping fee once per line. Write the check that measures the bug, not the one that is easy to write.

When no development target can build the model, or the logic lives outside SQL (a BI calculated field, a script), use the closest executable check. A query against a development build that returns the wrong rows, and returns none after the fix, is a regression check. So is a reconciliation query with its output kept.

Prefer no new check over a bad one. A bad check compares a table to itself, takes its expected value from the code under test, runs on an empty window, or needs production data to run.

- Do not change a check to match a wrong model.
- Do not weaken an existing data test or contract unless the requirement changed and you say why.
- Keep the fixed input rows small and named for the case they cover.
- Unit tests run on fixed rows and need no production run. Exclude them from production builds (dbt's `--exclude-resource-type unit_test`).
