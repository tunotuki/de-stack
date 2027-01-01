---
type: Rule
title: "Source of truth"
description: "Which place owns each kind of knowledge, and the one direction in which copies flow."
---

# Source of truth

How to do it: [data-modeling-docs](../skills/data-modeling-docs/SKILL.md).

| knowledge | owner | everything else |
| --- | --- | --- |
| business terms, decisions, agreements, procedures: what people decide | Markdown files in Git, in the OKF form (`GLOSSARY.md` and `docs/`) | a copy for reading |
| what a metric means and leaves out | `METRICS.md` in Git | points to it |
| how a metric is computed, models, columns, tests, lineage | the dbt project | the meaning page names the model and holds no formula in SQL |
| physical schemas, storage, access history | the warehouse | read from it, never typed by hand |
| tickets and chat | nothing. They hold the flow of work, not knowledge | refer to the file they change |
| a data catalog | nothing. It delivers what Git and dbt own | filled by publishing |

- **Copies flow one way: Git and dbt to the catalog.** Do not sync back. An edit made in a catalog reaches Git as a pull request that a person chose to open.
- The project keeps working when the catalog is down, because reading and agreeing do not depend on it.
- A ticket that changes knowledge names the file it changes, and a change to the meaning and the change to the model go in one pull request or in two that name each other.
- Generated pages say that they are generated and from what. Nobody edits them.
