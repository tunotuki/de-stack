---
type: Rule
title: "Freshness promise"
description: "What a freshness promise must state, and the column it is measured on."
---

# Freshness promise

How to do it: [pipeline-ops](../skills/pipeline-ops/SKILL.md).

A freshness target without a measurement, a definition of a miss, and someone to tell is a wish. Fill this form in the runbook, one per promise:

| field | what to write |
| --- | --- |
| What is measured | the age of the newest row by the column the loader writes (`_loaded_at`), never the event time, and the check that measures it |
| How often | the watch's schedule |
| Threshold | the largest age readers accept: their deadline minus the time to repair |
| A miss | one measurement above the threshold, or a measurement that could not run |
| Objective | how many misses are allowed in a window, such as 7 of 720 hourly measurements in 30 days |
| When the objective is spent | what the owner stops doing until the cause is fixed |
| Who is told | who is paged on a miss, and when the readers are told |
| dbt freshness | `warn_after` and `error_after` on the source, matching the threshold |

Measure the load column. An event-time measurement calls a source stale when old events arrive late, and calls it fresh when a backfill rewrites last month. A measurement that could not run is a miss, because nobody was watching.
