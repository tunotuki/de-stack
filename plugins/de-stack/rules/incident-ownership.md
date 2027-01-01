---
type: Rule
title: "Incident ownership"
description: "Which cause goes to which owner, and where a fix belongs."
---

# Incident ownership

How to do it: [incident-triage](../skills/incident-triage/SKILL.md).

| cause | evidence | goes to |
| --- | --- | --- |
| ingestion | the source table already differs from the system it copies | the owner of the load. Check the source system's own count first. |
| transform | a model's SQL changes the quantity when it should not | **test-first-data**: a test that fails on the rows you named, then the fix |
| definition | both numbers are right under different definitions | **definition-grill**. Nothing in the pipeline changes until the definition is settled. |
| BI | the warehouse number is right and the tool's calculation or filter changes it | the dashboard owner, with both numbers |
| permissions | the number differs by who reads it, or a job fails on access | the dataset's owner. Do not grant access yourself. |
| freshness | a layer's newest period lags its source, or its job has not run | the schedule or the failing job, and the freshness check in section 6 of **incident-triage** |

A fix in the layer where the number surfaced, such as a filter in the mart for rows a staging model should never have produced, is not a fix. Repairing the history after the fix is a backfill. It goes through [backfill-on-purpose](backfill-on-purpose.md) and waits for the user before it writes.
