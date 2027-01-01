### Metric change

**You own the definition. Plan, compare, prove.** A metric is new or changed when its name, formula, grain, time basis, or filter moves. The number is the evidence. A preference never settles a difference.

These steps fill the stages of [Change flow](change-flow.md). Write the plan first when [change-plan](../../../rules/change-plan.md) asks for one.

1. Restate the goal and name the metric, the readers who use it, and the period that will move.
2. Find every existing definition of the name and of its synonyms before you write anything: `METRICS.md`, `GLOSSARY.md`, models, views, scheduled queries, BI calculated fields, notebooks, and ad hoc SQL. For each, write down the grain, the filters, the time basis, and the expression it sums. Hand the search to a subagent when it is large.
3. Two definitions that disagree, or one that disagrees with the ledger, get run side by side per **definition-grill**'s comparison. Lower both to one key and one amount, and report the rows that differ and by how much, with the SQL condition behind each class.
4. Settle the definition with the user through **definition-grill**. It records the result in `METRICS.md` with the grain, formula, time basis, inclusions, exclusions, and the one model that implements it. One word that turns out to be two metrics gets two names. A change to a definition another team reads waits for the user, per [stop-points](../../../rules/stop-points.md).
5. Write the failing check first with **test-first-data**. Take the expected rows from the settled definition, not from the current model, and run it to see it fail for the predicted reason.
6. Change the one implementing model. Repoint every other implementation at it, or retire it, so the definition lives once ([define-once](../../../rules/define-once.md)). Delegate the edit to a subagent, quote the user's answer from step 4 in the kickoff, and keep the diff to the definition.
7. Run **lineage-impact**. Build the change beside the current build in a development dataset, lower both to one row per key and the measure each reader shows, and compare them. Every row that moves must be a row you predicted. Include the readers outside dbt: BI extracts, calculated fields, scheduled queries.
8. Quote the before and after numbers for each period readers will notice, and say which history changes. A restated history that has to be rewritten in a stored table goes to **Backfill**.
9. Reconcile across the layer boundary ([reconcile-the-count](../../../rules/reconcile-the-count.md)). Run **sql-unslop** on the SQL and spawn `de-stack:sql-reviewer`.
10. Tell the readers before the change ships: the new definition, the periods that move, and the date. Publishing a dashboard or a definition change is a shared write and waits for the user.
11. Review the change per [change-review](../../../rules/change-review.md), then open a pull request that carries the evidence the reply names.

**Reply:** the ledger entry, the comparison table of the old and new definitions, the periods and rows that move with their amounts, each model that no longer matches its definition, and what waits for the user.
