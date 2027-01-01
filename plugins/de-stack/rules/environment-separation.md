---
type: Rule
title: "Environment separation"
description: "Which target writes where, with which credential."
---

# Environment separation

How to do it: [data-delivery](../skills/data-delivery/SKILL.md).

| target | writes to | who runs it | credential | reads |
| --- | --- | --- | --- | --- |
| `dev` | one schema (BigQuery dataset) per developer, such as `dbt_<name>`, in a development project | a developer | the developer's own login | sources, or a development copy of them |
| `ci` | one schema per pull request, `ci_pr_<number>`, in a CI project or CI datasets | the CI workflow | a CI service account: write to its own datasets, read production | production, through `--defer` |
| `stg` (optional) | a copy of the production schemas in a staging project | a staging deploy job | a staging deploy service account | sources, or a staging copy of them |
| `prod` | the production schemas | the deploy workflow and the scheduled run | a deploy service account; no person holds standing write | sources |

The separation is the credentials, not the target names. A developer who can write production writes it the day a profile, a macro, or a `--target` flag is wrong, so give people no write on production and let only the deploy service account hold it. *Measured*: with production attached read-only to the `ci` target, a statement on that target that wrote production failed with `Cannot execute statement of type "CREATE" on database "prod" which is attached in read-only mode!`; on BigQuery the same line is the CI service account having Data Viewer, not Data Editor, on production datasets. When you cannot tell which target a command will use, treat it as production.

**Staging.** The per-pull-request `ci` schema is where a change is checked before production, so most dbt projects need no long-lived `stg`. Add one when something outside dbt must be tried against the next release before production gets it: a dashboard or an application that reads the tables, an export to another system, or a check that needs a full build on production-sized sources, which a `state:modified+` CI build does not do. Then the deploy has two jobs on the same commit: build `--target stg` with the staging service account and run the verify skill against it, and only when that job passes, build `--target prod` (a second job with `needs:` and its own `production` environment). Each environment publishes its own manifest. The deploy template has the production job only; the staging job is described here, not templated or run. A `stg` that nobody reads before production is a second production to keep loaded and paid for; leave it out.

Keep each target's location in the profile and read the per-person and per-run part from an environment variable, as [references/profiles.yml](../skills/data-delivery/references/profiles.yml) does, so nobody edits the shared profile to get their own schema. A missing variable stops dbt before it connects: *measured*, `Env var required but not provided: 'DELIVER_PROD_DB'`, exit 2.

Check custom schemas before the first build. dbt's default `generate_schema_name` prefixes a model's custom schema with the target's schema. A common override that returns the custom schema alone sends every target to production's schema. *Measured* with `+schema: marts` on the marts:

| `generate_schema_name` | dev | ci | stg | prod |
| --- | --- | --- | --- | --- |
| dbt's default | `dev_marts` | `ci_pr_7_marts` | `analytics_marts` | `analytics_marts` |
| returns `custom_schema_name` alone | `marts` | `marts` | `marts` | `marts` |
| calls `generate_schema_name_for_env` | `dev` | `ci_pr_7` | `analytics` | `marts` |
| custom schema alone when `target.name in ['stg', 'prod']` | `dev_marts` | `ci_pr_7_marts` | `marts` | `marts` |

(`stg` and `prod` are in different projects, so the same schema name in both does not collide.) If production must use the custom schema alone, override it with dbt's built-in `generate_schema_name_for_env`, which does that only when the target is named `prod`. With a `stg` that must have production's layout, name both targets in the override instead, as the last row does, and keep dbt's default for the rest:

```sql
{% macro generate_schema_name(custom_schema_name, node) -%}
  {%- if custom_schema_name and target.name in ['stg', 'prod'] -%}{{ custom_schema_name | trim }}
  {%- else -%}{{ default__generate_schema_name(custom_schema_name, node) }}{%- endif -%}
{%- endmacro %}
```

Confirm the result with `dbt ls --target <target> --resource-type model --output json --output-keys name schema` for every target before anyone builds.
