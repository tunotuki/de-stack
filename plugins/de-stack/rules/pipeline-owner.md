---
type: Rule
title: "Pipeline owner"
description: "Every pipeline and every table a reader uses has one owner."
---

# Pipeline owner

How to do it: [pipeline-ops](../skills/pipeline-ops/SKILL.md).

Every pipeline, and every table a reader uses, has one owner: a team address that will still be read after the author leaves, not a person. Write it where the tools see it, as dbt `meta: {owner: <address>}` on the models or a dbt `group` with an owner, and in the watch's configuration and the runbook. An alert with no owner pages nobody. If nobody accepts the pipeline, tell the user and do not schedule an alert that has no recipient.
