---
type: Rule
title: "Scheduled refactoring"
description: "What a periodic, unattended clean-up may change and how it proves that nothing moved."
---

# Scheduled refactoring

How to do it: [sql-unslop](../skills/sql-unslop/SKILL.md).

Clean up on a schedule, in small steps, with the tests as the net. It may run at night without anyone watching, inside these limits.

- Start only when every check passes on the unchanged code. With a red check, fix that or stop.
- Change structure, never results. Every rewritten query returns the same rows before and after, shown with **sql-unslop**'s `same-result.sql`.
- One kind of clean-up per pull request: a duplicate removed, a model split, a name aligned, a missing test added.
- A model without tests gets its tests first, as its own pull request.
- Work in development and scratch targets. An unattended run never crosses a stop point and never merges ([stop-points](stop-points.md)). It leaves a pull request and a short report: what changed, the proof, what it skipped and why.
- A difference in the rows is a finding. Report it, and do not adjust the check.
