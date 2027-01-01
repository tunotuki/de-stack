---
type: Rule
title: "Checks that can fail"
description: "Which checks every table gets, and what makes a check worthless."
---

# Checks that can fail

How to do it: [quality-watch](../skills/quality-watch/SKILL.md).

Every feature gets a grain check. Every layer boundary that a feature's numbers cross gets a reconciliation against the layer below it, not only against its neighbour: a reconciliation between two wrong tables passes. A feature with a deadline gets a freshness check, and a check of the newest period's age against the clock when readers have a deadline. Every check fails on an empty table, because a check over no rows proves nothing. A null amount fails a reconciliation, because `sum()` skips it.

Tolerance is 0 for integer amounts. For a floating-point amount, state the tolerance and why in the check's feature file. A failing check on the project's own data is a finding. Report it. Never raise a tolerance, add a filter, or delete a check to make the run pass.

Every source gets an age check on its load column. A freshness check between two layers still passes when neither layer receives rows, so it never finds a stopped source.
