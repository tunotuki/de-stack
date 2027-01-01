---
type: Rule
title: "Cost guards"
description: "The guards that hold spending without anyone asking."
---

# Cost guards

How to do it: [pipeline-ops](../skills/pipeline-ops/SKILL.md).

**cost-check** prices one query. A pipeline also needs guards that run without anyone asking:

- **Per query:** `maximum_bytes_billed` in the pipeline's and the watch's profiles.
- **Per day:** [`references/bytes-billed-today.sql`](../skills/pipeline-ops/references/bytes-billed-today.sql) as a ticket check in the watch: the bytes billed today by the pipeline's service account against a daily budget. A custom quota (`QueryUsagePerUserPerDay` for the service account, `QueryUsagePerDay` for the project) is the hard stop behind it.
- **Per month:** a Cloud Billing budget with alert thresholds. A budget alerts and does not stop spending.
- **Storage:** partition expiration on tables whose history readers do not need, a dataset default for scratch datasets, and the stored bytes per table on a schedule.
