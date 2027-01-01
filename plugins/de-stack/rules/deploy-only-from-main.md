---
type: Rule
title: "Deploy only from main"
description: "Who may act as the deploy service account."
---

# Deploy only from main

How to do it: [data-delivery](../skills/data-delivery/SKILL.md).

Only a run on `main` may act as the deploy service account. The template's job names `environment: production`, but that alone limits nothing: the job's token has the subject `repo:<owner>/<repo>:environment:production`, which carries no branch ([GitHub's OIDC reference](https://docs.github.com/en/actions/reference/security/oidc)), and an environment accepts every branch until you restrict it, so anyone who can push a branch could add a workflow that names the environment and deploy from it. Close both sides:

- In GitHub, restrict the `production` environment to `main` (Settings > Environments > production > Deployment branches and tags > Selected branches and tags). On a private repository this needs GitHub Pro, Team, or Enterprise ([deployment branches and tags](https://docs.github.com/en/actions/reference/workflows-and-actions/deployments-and-environments#deployment-branches-and-tags)); without it, the next point is the only guard.
- In Google Cloud, let the deploy service account trust only tokens whose subject names the environment and whose `ref` is `refs/heads/main`. A principal belongs to its pool, not to the provider that admitted it, so put that condition on a provider in a pool of its own: [references/iac.tf](../skills/data-delivery/references/iac.tf) has a `github-deploy` pool whose provider admits only those tokens, and the deploy template authenticates through it (`GCP_WIF_DEPLOY_PROVIDER`). Not applied; written from the [Workload Identity Federation](https://cloud.google.com/iam/docs/workload-identity-federation-with-deployment-pipelines) page.

The fetch step treats only a manifest that does not exist yet as "build everything". A denied read or an unset `DBT_STATE_BUCKET` fails the job instead: *measured* with the stand-in `gcloud`, both stopped the deploy before the build. The text it matches, `matched no objects`, is from the `The following URLs matched no objects or files` error in the Google Cloud SDK 594.0.1 source (`command_lib/storage/name_expansion.py`), read, not run against a bucket; check it against your `gcloud` version before relying on it.
