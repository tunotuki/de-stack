---
type: Rule
title: "Secrets out of the repository"
description: "Where credentials live and where they never do."
---

# Secrets out of the repository

How to do it: [data-delivery](../skills/data-delivery/SKILL.md).

- No key files and no keys in `profiles.yml`, `dbt_project.yml`, DAG code, or CI settings. On BigQuery use `method: oauth`: a developer's application-default login, and in CI and deploy a short-lived credential from Workload Identity Federation (the `google-github-actions/auth` step in both templates). No service account key exists to leak.
- A value that must be a secret (a password, an API key) comes from an environment variable whose name starts with `DBT_ENV_SECRET_`, set from the CI's secret store or Secret Manager. *Measured*: such a variable referenced in a model was refused at parse (`Secret env vars are allowed only in profiles.yml or packages.yml`); used in a profile's credential field it was printed as `'*****'` by a macro that logged the profile, and appeared in no output, no `target/*.json` artifact, and not in `logs/dbt.log`.
- dbt hides the value in its logs, not wherever you put it. *Measured*: the same variable used as a profile's `schema` was written into `target/manifest.json`, which the deploy workflow uploads to the state bucket and every CI run downloads. Use secret variables only in credential fields.
- Turn on the repository's secret scanning and push protection; do not count on review to catch a key.
