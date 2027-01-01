---
type: Rule
title: "Stop points"
description: "What an agent never does without the user's answer, and what proceeds without asking."
---

# Stop points

**Proceeds without asking:** reads, dry runs within the scan budget, and queries, builds, and tests in a development or scratch target. Builds go to those two and nowhere else.

**Stops and asks, always:** every row below.

Each row asks in `judgment-only` and in `confirm-each`. A confirmation of a step never counts as the answer to a stop point, and a session override ("don't stop", "going to bed") never lifts one. The request itself is not the answer either, even when it names production: the approval is the user's reply after seeing the plan and the result of the dry run or development run. When you cannot tell whether a target is production, it is production.

| id | stop point | where it comes from |
| --- | --- | --- |
| S1 | any write to a production dataset, the first production build of a model, overwriting a partition | New model, Schema change |
| S2 | `DROP`, `TRUNCATE`, `DELETE`, the contract step that drops an old column or table, retiring a table | Schema change, data-delivery section 8 |
| S3 | the real run of a backfill, and the snapshot and schedule pause before it | Backfill step 7 |
| S4 | IAM changes, grants, `terraform apply`, a quota, a budget, or a schedule in production | data-protection, data-delivery, pipeline-ops, Cost issue |
| S5 | a deploy, publishing a dashboard, a release outside the organization, a customer message, a force-push to a shared branch | data-consumption |
| S6 | merging or landing a PR | the user's landing authority |
| S7 | a run whose dry-run estimate is over the scan budget, or any scan when no budget exists yet | cost-check step 4 |
| S8 | erasing a person's data (a production write and an IAM matter at once) | data-protection |
| S9 | pausing a schedule that writes a table, to stop a bad write | Incident step 3, data-delivery section 7 |
| S10 | changing the definition of a metric or a business term that another team reads: its entry in the ledger, the model that implements it, or a calculation of it in a dashboard | Metric change step 4, definition-grill, data-modeling-docs |

**A request is not an approval.** A request that names production ("rebuild it in production", "本番で作り直して") sets the goal. So do an approved plan, a passed review, and a passed gate. The approval is the user's reply after seeing the plan and the result of the dry run or development run.

**"Don't stop" lifts nothing here.** "Going to bed", "run until done", "be fully autonomous", "止まらずに", or "もう寝る" means: keep going up to the next stop point, finish everything before it, and end the turn there with the plan, the result, and the question.

**Over the scan budget.** A run whose dry-run estimate is over the budget, or any scan while no budget exists, waits for the user, in an unattended run as well ([scan-budget](scan-budget.md)).

**A definition another team reads.** The edit can be undone. The numbers that team has already used cannot. Find every definition, compare them with read-only queries, and write the proposed wording in the reply, then stop. Do not take a definition as an assumption and go on, in an unattended run either. When you cannot tell whether another team reads it, another team reads it.

**When the approver is not the user.** In a client's environment the stop points wait for the client's approver. Batch the requests and go on with what needs no approval.

These are instructions to an agent, not a technical barrier. Keep production credentials away from the identity the agent uses ([environment-separation](environment-separation.md), [least-privilege](least-privilege.md)).
