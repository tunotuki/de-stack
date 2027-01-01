---
type: Rule
title: "Consumer contract"
description: "What is agreed with each consumer."
---

# Consumer contract

How to do it: [data-consumption](../skills/data-consumption/SKILL.md).

- **Who and what for.** The role of each consumer (not a person), the decision or process the data feeds, and how it is read (tool, schedule, query pattern). A use the contract does not name is not covered by its promises.
- **Freshness and quality.** Copy the numbers from the freshness promise of **pipeline-ops** section 2 and the checks of **quality-watch**; do not invent new ones here. A promise the pipeline cannot keep is raised with its owner before it is signed, not after it is missed.
- **Terms.** Link each metric and term to its `METRICS.md` or `GLOSSARY.md` entry, including the late-data and snapshot-or-latest fields: a consumer must know that a past value can be restated.
- **Personal and sensitive data.** State the table's `meta.classification` and `meta.audience` (**data-protection** section 1). A consumer inside the organization gets only what its audience may see. A release outside the organization needs, before anything leaves: the purpose and the recipient written in the contract, each column's handling (drop, aggregate, keyed hash with a key per recipient, **data-protection** section 9), the group-size measurement of `group-size.sql` for every aggregate called anonymous, the retention at the recipient, and the user's decision. The agent writes these down and stops; it does not release.
- **Change notice.** A breaking change: the notice period in days, the channel, and who is told (section 2 step 4 of **data-consumption**). A non-breaking change: how consumers learn of it (release note, channel). An incident that makes the promise miss: the consumer's contact and the channel it is told through, which the Operations gate then adds to the alert lines (**pipeline-ops** section 4, **O4**).
- **Owner and review date.** The producer owner named in the freshness promise (the team address of **pipeline-ops** section 1; the Operations gate later checks that dbt, `watch.yml`, and the runbook name the same one), and a consumer owner. A contract with no review date outlives its consumers; set a date no later than the usage review of section 4 of **data-consumption**.

When the work is for another team and **requirements-agreement** is in use, the contract's promises are the approved document's freshness and cost promise and acceptance criteria, not a second copy that can drift; a change to a promise is a change request there first. The agent does not sign for a consumer: the contract's Agreement line carries the consumer's own words (link or pasted reply), as in **requirements-agreement** section 2, or stays open.
