---
type: Rule
title: "Scan budget"
description: "Where the scan budget comes from and what a query over it must wait for."
---

# Scan budget

How to do it: [cost-check](../skills/cost-check/SKILL.md).

**Gate it on the budget.** The budget is the first that exists of the user's statement for this task, `maximum_bytes_billed` in the dbt profile, and a `scan budget:` line in the project's `.claude/rules/de-stack/cost.md` ([rule-files](rule-files.md)). With none of them, ask once, and write the answer to that line of `cost.md`. A query whose estimate is over budget does not run without the user's word. A scheduled query pays its scan on every run, so compare the scan per run times runs per month against the budget.
