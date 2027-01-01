---
type: Rule
title: "Audit trail"
description: "Which access questions must be answerable, and from which log."
---

# Audit trail

How to do it: [data-protection](../skills/data-protection/SKILL.md).

Decide, and write in the runbook, what must be answerable, by whom, and for how long:

- **Who read or changed this table, from the projects you search,** for the last 180 days: [`references/table-access-log.sql`](../skills/data-protection/references/table-access-log.sql) on `INFORMATION_SCHEMA.JOBS`. A read through a view is listed under the view's base tables, and a cached result is not listed. It counts query jobs only, so an export to Cloud Storage (an `EXTRACT` job, a real way out for data) and a `COPY` job are not listed, and a write through a partition decorator (`table$20261201`) is not matched as a write. Ran on BigQuery, in one project.
  It is not a complete answer. `INFORMATION_SCHEMA.JOBS` holds only the jobs run in the project you query it in, in one region, so a reader that runs its queries from another project (a BI tool, another team, a scheduled query elsewhere) is missing (the same limit as in **lineage-impact**, step 3). Reads that make no query job are missing too: the BigQuery Storage Read API (Spark, Dataflow, pandas and BI connectors read tables this way), `tabledata.list`, and the console's table preview. To widen it, run the query in every project that may read the table; or, with `bigquery.jobs.listAll` on the organization, against `INFORMATION_SCHEMA.JOBS_BY_ORGANIZATION`, which covers the organization's projects but not projects in other organizations and has no `query` column. For a complete answer use the Data Access audit logs below: they record each read of the table whichever project ran it: query reads as `TableDataRead` events on the dataset, and Storage Read API v1 `ReadRows` calls on the table (the older v1beta1 and v1beta2 `ReadRows` write no audit log). Report which projects and region you searched. The organization view and the audit logs were not run.

- **Every reader, beyond 180 days, or reads outside BigQuery jobs:** Cloud Audit Logs. BigQuery's Data Access logs are on by default and cannot be turned off; the `_Default` bucket keeps them 30 days, so route them to a bucket or sink with the retention the audit requirement names (documentation, not run).
- **Which policies exist now:** `INFORMATION_SCHEMA.ROW_ACCESS_POLICIES` and `OBJECT_PRIVILEGES`. Policy creation and deletion are audit-logged without their filter.
