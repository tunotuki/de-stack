---
type: Rule
title: "Least privilege"
description: "Which role each principal gets, at which scope."
---

# Least privilege

How to do it: [data-protection](../skills/data-protection/SKILL.md).

Grant roles to groups and service accounts, never to individuals, on the smallest scope that works:

| principal | role | scope |
| --- | --- | --- |
| the pipeline's service account | BigQuery Job User | the project its jobs run in (Job User cannot be granted below a project) |
| | BigQuery Data Viewer | each source dataset |
| | BigQuery Data Editor, plus `bigquery.tables.setIamPolicy` if it applies dbt `grants` (a custom role; Data Owner also has it) | each dataset it writes; `bigquery.rowAccessPolicies.create`, `.update`, `.delete`, and `.setIamPolicy` too where it creates row access policies, and `.list` and `.get` to read them back (Data Owner has them) |
| the watch (**pipeline-ops**) | Job User and Data Viewer | the tables it checks, read-only |
| readers | Data Viewer | the mart dataset, or an authorized view's dataset; Job User where their queries run |
| people | no standing write to production | changes go through the pipeline |

Never give a pipeline project-level Data Editor, Data Owner, or Admin: it then reads and rewrites every dataset in the project. Create its datasets ahead of time, so it does not need `bigquery.datasets.create`.

Express table grants as dbt `grants`, so they are reviewed with the model and reapplied on every run:

```yaml
models:
  my_project:
    marts:
      +grants:
        roles/bigquery.dataViewer: ["group:analysts@example.com"]
```

Applying grants needs more than Data Editor. dbt-bigquery applies them with `GRANT` and `REVOKE` statements, which need `bigquery.tables.setIamPolicy` on a table or view and `bigquery.datasets.update` on a dataset ([DCL](https://cloud.google.com/bigquery/docs/reference/standard-sql/data-control-language)); Data Editor has neither, and Data Owner has both ([BigQuery roles](https://cloud.google.com/iam/docs/roles-permissions/bigquery)). Give the account that runs dbt a custom role, Data Editor's permissions plus `bigquery.tables.setIamPolicy`, on the datasets whose models carry `grants`, rather than Data Owner, which can also rewrite the dataset's own access list and delete it. Whoever can set a table's IAM policy can grant anyone any role on that table, so review `grants` changes like code changes. Not run: the sandbox account owned its datasets, so it had every permission; a Data Editor-only account was not tried.

dbt makes the grants on each node with a `grants` config match the config, revoking the rest; a node without one is left alone, and an empty list revokes every grantee of that role. On BigQuery it never sees, and so never revokes, a grant to the account that runs dbt (see [bigquery.md](../skills/data-protection/references/bigquery.md)); keep the pipeline's own access out of `grants`. Read grants back with `INFORMATION_SCHEMA.OBJECT_PRIVILEGES` for tables and `bq show` for a dataset's access list.
