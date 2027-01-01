---
type: Rule
title: "Definition conflicts"
description: "How two definitions of one term are settled, and what a definition session may change."
---

# Definition conflicts

How to do it: [definition-grill](../skills/definition-grill/SKILL.md).

A conflict is settled by rows, never by preference.

- Every query in this skill is read-only. Dry-run warehouse queries and read the bytes before running them. Use a development dataset or a sample window.
- Editing the ledgers is in scope. Changing the implementing model, a dashboard, or a definition another team already reads waits for the user, per [stop-points](stop-points.md). Record the gap between the settled definition and the current model in your report, as the next task.
