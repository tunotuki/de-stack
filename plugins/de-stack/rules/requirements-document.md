---
type: Rule
title: "Requirements document"
description: "What each section of a requirements document must hold, and how an acceptance criterion is written so it can fail."
---

# Requirements document

How to do it: [requirements-agreement](../skills/requirements-agreement/SKILL.md).

| section | filled from | what makes it approvable |
| --- | --- | --- |
| Purpose | spec Goal | One decision, one named user of the result, how often it is made. |
| Scope | Delivery, Grain and key, Sources, Dimensions and filters | A reader can list the artifacts the requester will receive. |
| Out of scope | the branches the requester deferred, `Open` | Each item is something a reader might reasonably expect and will not get. An empty list means it was not thought about. |
| Metrics and terms | Metrics, glossary | Each name links to its `METRICS.md` or `GLOSSARY.md` entry, or says `pending definition-grill` with who settles it. |
| Freshness and cost promise | Freshness, History, Cost, If wrong or late | A number and a unit for each: deadline, scan budget, schedule, who is told on a miss ([state-the-freshness](state-the-freshness.md), [price-the-scan](price-the-scan.md)). |
| Sensitive data | Sensitive data | Fields and handling, or `none` with the sources read. |
| Acceptance criteria | all of the above | Each is a check the requester can watch pass: a query, its expected rows or totals, and who runs it. |
| Assumptions and open items | `Open` | Each has an owner and a date by which it must be settled. |
| Approvals | section 2 of **requirements-agreement** | Empty until someone approves. |

Write each acceptance criterion so it can fail. "The numbers are correct" cannot fail; "the daily total of `<metric>` for a named day equals the figure in `<source report>` to the unit" can. Derive the expected values from the requirement, not from what the build produces. A criterion no query or inspection can decide goes back to the requester as a question.
