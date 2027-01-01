---
type: Rule
title: "Data retention"
description: "How retention is decided and enforced, and what outlives a delete."
---

# Data retention

How to do it: [data-protection](../skills/data-protection/SKILL.md).

Write each table's retention as a decision (**data-modeling-docs**, the retention line of a decision record), then enforce it: `partition_expiration_days` on event tables, `expiration_timestamp` on one-off tables, a dataset default for scratch datasets. **pipeline-ops** has the commands and what they did on BigQuery.

Deleted rows outlive the delete. BigQuery keeps them readable through time travel for the dataset's window, 7 days by default and 2 days at the least (`max_time_travel_hours = 48`), and then 7 more days in fail-safe, which only Google support can read. Set the window when the dataset is created: a change is refused within an hour of the last one, and creating the dataset counts.
