---
type: Rule
title: "Audited publish"
description: "When tables are audited before readers see them, and who owns each check."
---

# Audited publish

How to do it: [data-delivery](../skills/data-delivery/SKILL.md).

The deploy in section 4 of **data-delivery** builds in production and checks afterwards: a wrong table is already what readers see. Where that is not acceptable (a table that feeds a report, an export, or another team), use audit-write-audit-publish: audit the inputs, write the changed tables to a staging schema, audit what was written, and replace the production tables only when both audits passed. Copy [references/dbt-deploy-awap.yml](../skills/data-delivery/references/dbt-deploy-awap.yml) in place of `dbt-deploy.yml` (not beside it, or two workflows deploy), [references/awap_gate.py](../skills/data-delivery/references/awap_gate.py) to `scripts/`, and [references/awap_publish.sql](../skills/data-delivery/references/awap_publish.sql) to `macros/`. Add the `awap` target of [references/profiles.yml](../skills/data-delivery/references/profiles.yml): its schema is `DBT_AWAP_SCHEMA`, one value per run.

**Who does what.** The gate runs the checks other skills define; it adds none of its own.

| concern | owner | in the gate |
| --- | --- | --- |
| The checks (age, volume, accepted range, grain, reconcile) and the `ok = 1` contract | **quality-watch** | its templates, filled for the sources, are `audit/input/*.sql`; the project's `verify-<pipeline>` checks are the output audit. Watching production on a schedule stays there (its section 8 of **data-delivery**). |
| dbt tests and contracts on the models | **test-first-data** | they run inside the staging build: a failing test fails `Write to staging` and nothing is audited or published |
| Counts agree across layers and with the source | [reconcile-the-count](reconcile-the-count.md) | a reconcile check in the output audit, against the layer below, not the neighbour |
| A breaking change to a contracted model | **schema-diff**, section 5 | decided on the pull request; the staging build still enforces the contract |
| Severity, paging, the runbook | **pipeline-ops** | a blocked deploy is a failed deploy and goes through its alert routing and runbook; this skill defines neither |

Observing is quality-watch's job and runs after a change is live; enforcing is the gate's, and runs before. A check that only reports does not stop a publish.
