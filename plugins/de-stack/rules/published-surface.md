---
type: Rule
title: "Published surface"
description: "What a reader outside the pipeline may read, and how its shape is kept."
---

# Published surface

How to do it: [data-consumption](../skills/data-consumption/SKILL.md).

Consumers should read a small set of tables whose shape you promise, not whatever the pipeline happens to build.

1. **Pick the published surface.** The models a consumer may read are marts (**modeling-conventions** section 1: readers read marts only), and nothing from the staging or intermediate layers. Mark them `access: public` and the others `private` or `protected`, so a dbt reader's dependency is declared; dbt enforces `access` on `ref`, not on a query run in the warehouse ([model access](https://docs.getdbt.com/docs/mesh/govern/model-access)). For a reader outside dbt, the warehouse grants are the boundary: give the readers' role access to the published datasets only, and never to the layers below. Dataset-level access is infrastructure code, and access to a single published table or view is dbt `grants`; manage each binding in one of the two, never both (**data-delivery** section 6, **data-protection** section 2).
2. **Enforce the shape.** Every published model has an enforced contract (**Q4** in the Guided path) and the schema-diff classes of **schema-diff** decide what a change is.
3. **Declare every reader.** One dbt exposure per dashboard, extract, notebook, or application, with `type`, `owner`, `url`, `maturity`, and `depends_on` naming the published models (or `metric(...)` when a semantic layer serves them) ([exposures](https://docs.getdbt.com/docs/build/exposures)). `maturity: low` marks an experiment that the contract of section 3 of **data-consumption** need not protect. A reader found only in the warehouse log (section 4 of **data-consumption**) gets an exposure when it is found.
4. **Break only through versions.** A change that breaks a published shape ships as a model version with a `deprecation_date` (**data-delivery** section 5, **C2**), and the date is not earlier than the notice period in each affected consumer's contract (section 3 of **data-consumption**) after the day the consumer was told. An extract that writes a file or a table for another system is a consumer too: pin it to a version, and give it the same notice.
5. **Stop the consumer's tool from reading the wrong thing.** A BI connection points at the published datasets, with a role that cannot see staging. A scheduled extract that selects `*` breaks on an added column; list the columns.
