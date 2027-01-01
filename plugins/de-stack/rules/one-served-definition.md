---
type: Rule
title: "One served definition"
description: "A reader gets the implementing model's column, never a second calculation."
---

# One served definition

How to do it: [data-consumption](../skills/data-consumption/SKILL.md).

A metric is defined once ([define-once](define-once.md)): its `METRICS.md` section names the one model that implements it. Serving it means a reader gets that model's column, not a new calculation of it. Every other place that computes the same word is a second definition, which is the failure **definition-grill** exists to find.

Where the consumers' tool keeps its own copies of definitions (workbooks, saved reports), the search of **definition-grill**'s "Before the first round" covers them; list each one found and its owner, and do not edit a consumer's report without that owner.
