---
type: Rule
title: "Infrastructure in code"
description: "What is managed in infrastructure code and what stays in dbt."
---

# Infrastructure in code

How to do it: [data-delivery](../skills/data-delivery/SKILL.md).

Write in code, reviewed like the models, everything the pipeline needs that dbt does not create: the projects and datasets, the service accounts and their roles (**data-protection**, section 2), the Workload Identity Federation pool and provider limited to the repository, the state bucket, the scheduler, and the alert routes. [references/iac.tf](../skills/data-delivery/references/iac.tf) is a Terraform starting point for the environments above. Not applied: it passed `terraform validate` only, and `terraform apply` is a production change that pauses for the user.

dbt then creates only tables and views. Grants on them stay in dbt `grants` (**data-protection**); dataset-level access stays in Terraform. Do not manage one binding in both: each will undo the other.
