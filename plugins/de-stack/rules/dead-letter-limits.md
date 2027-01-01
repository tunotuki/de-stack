---
type: Rule
title: "Dead letter limits"
description: "The share and the cap that stop a build."
---

# Dead letter limits

How to do it: [ingest-patterns](../skills/ingest-patterns/SKILL.md).

The `dead_letter_budget` test ([models.md](../skills/ingest-patterns/references/models.md#dead-letter-budget)) returns a row for each limit that is broken, so `dbt build` exits 1:

- **Share**: the newest delivery sent more than a set share of its rows to the dead letter. Pick the limit from the largest share your normal deliveries show, plus a margin; the scenario uses 0.25 on a normal 3 of 15.
- **Cap**: more entries are open than the cap. A cap is for triage: a growing open list is work nobody is doing. Raising it is not a fix.

*Measured*: with the cap set to 2, the 3 open entries failed the build (`FAIL 1 dead_letter_budget`, `Got 1 result, configured to fail if != 0`), and a delivery of 5 rows that all failed the rules failed it at the default share (the test returned 5 rejected of 5 received). In both, the entries were already written, and in the second the clean table still held the 16 keys it held before, so the load is not what stops. The failing build is the alert.

A share breach is almost never 5 bad rows. It means the producer or a rule changed. Do not replay. Find the change (the **schema-diff** skill on the landing table), fix the rule or have the producer resend, then replay the reason. The share is measured per `_loaded_at`; if the loader writes one delivery under several load times, group by a delivery id instead (not run).

The dead-letter table holds raw rows, so it holds whatever the feed holds. Classify it, set its retention, and include it in erasure with the **data-protection** skill; purge resolved and discarded entries on a schedule, never in the model run.
