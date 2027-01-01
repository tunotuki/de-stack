# What each skill and playbook asks

The ids are those of [stop-points](../../../rules/stop-points.md) (S) and [approval-mode](../../../rules/approval-mode.md) (J).

This is the inventory of every place a de-stack data skill or data playbook stops or asks, taken from the skill texts at this release. "proceeds" means no question in `judgment-only`; in `confirm-each` every row also asks once before the skill or playbook starts, and once per step for a playbook.

| skill or playbook | proceeds in `judgment-only` | asks in both modes |
| --- | --- | --- |
| `requirements-grill` | reading the repository and the warehouse to answer its own questions, writing the spec block | the interview answers, and the requester's confirmation of the spec (J1) |
| `requirements-agreement` | drafting the requirements document and each change request | the approvals A1, A2, A3 and the decision on a change request, from the approver's own words (J3, J7) |
| `definition-grill` | gathering facts and comparing definitions with read-only queries, drafting ledger edits | confirming each settled definition (J2), changing a model, a dashboard, or a definition another team reads (S1, S5, S10) |
| `grilling` | reading the repository and the warehouse so a question is asked only when no file or query answers it | each round's answers, which only the user can give |
| `data-modeling-docs` | editing `GLOSSARY.md`, `METRICS.md`, and `docs/decisions/` as drafts | placing sample rows inside or outside a definition (J4), writing a production table (S1), changing a definition another team reads (S10) |
| `test-first-data` | writing the failing check, running it and the fix in a development target | nothing beyond the stop points |
| `schema-diff`, `lineage-impact` | reading both sides, diffing, querying readers | nothing beyond the stop points |
| `cost-check` | the dry run, reading the number against the query, comparing actuals | a run over the scan budget, or the first budget when none exists (S7) |
| `ingest-patterns`, `source-landing` | designing the load and the landing contract, building and testing in development or scratch | a backfill's real run (S3), any production write (S1) |
| `quality-watch` | generating the `verify-<pipeline>` skill and building into scratch | nothing, except that when the profile cannot be pointed at a scratch location it stops and reports (a blocker in both modes) |
| `sql-unslop`, `modeling-conventions` | rewriting, laying out layers, running the checkers | nothing beyond the stop points |
| `incident-triage` | reproducing and measuring the number at every layer, with reads | a threshold no file states (J5), restoring a table, pausing a writer (S9), a backfill (S3) |
| `data-protection` | classifying columns, writing grants, policies, and erasure steps as files for the user to apply | applying any of them (S4), an erasure (S8) |
| `data-delivery` | writing target setups, CI and deploy workflow files, `iac.tf`, running `terraform validate` and `plan` | `terraform apply`, a deploy, a restore, retiring a table (S4, S5, S2) |
| `pipeline-ops` | writing the owner, the freshness promise, the runbook, the check files, running the read-only watch | creating a schedule, a quota, a budget, or a grant in production (S4) |
| `data-consumption` | the usage review with read-only queries, the consumer contract draft | a release outside the organization (S5), IAM (S4), the consumer's own agreement (J3) |
| `deliverable-docs` | writing the three documents from the project's artifacts | the client's confirmation of the basic design and its own targets (J6) |
| Guided path | every check's evidence, in order | the pauses of its checks as in the rows above: R1, R8, R9, H1, T2, D3, D4, G2, U3, and also R4 (a definition settled with the user, J2), C3 (changing one another team reads, S10), R6 (a scan budget no file states, J5), G3 and O8 (applying a restriction or setting a quota or budget in production, S4), C4 (retiring a table, S2) |
| New model, Metric change, Schema change, Backfill, Cost issue, Incident | the development-side steps | Schema change steps 10 and 11, Backfill step 7, New model step 11 (the first production build), Metric change step 4 (the definition, J2, and S10 when another team reads it) and step 10 (publishing a change another team reads), Cost issue step 7 (a quota or budget), Incident step 3 (pausing a writer, S9) and step 7 (a restore) (S1 to S5, S9, S10, J2) |
| Constrained environment | the inventory, the Free list, the work trail | each approval, requested in a batch with its plan or dry-run output (J8) |
| Change flow | the plan, the reviews by agents, the build, the checks | the person's review of stage 7 when a stop point is reached |
| `setup-de-stack` | writing the sheet and the project's rule files | the choices it asks for, which are the user's |
