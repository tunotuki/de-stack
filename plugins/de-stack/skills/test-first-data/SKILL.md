---
name: test-first-data
description: "Write the failing check before changing a data model (a dbt unit test, a data test, a model contract, or a Dataform unit test or assertion), run it in a development target to see it fail for the predicted reason, then fix and rerun. Use for a wrong number in a model, a logic change to a model, a new model with nontrivial logic, or /test-first-data. Skip for a change with no logic, such as a column description."
---

# Test-first data

Make the wrong number executable before you change the model. The goal is one focused check that fails before the change and passes after it. Run both in a development target or on fixed input rows, never in production.

## Pick the check

| What is wrong or new | Write first | It fails when |
| --- | --- | --- |
| Logic inside one model: a join, a filter, a `case`, date math, a window | A unit test on that model: fixed input rows and the expected output rows | The model's SQL computes the wrong rows |
| The grain or key of the built table | A data test: `unique`, `not_null`, `relationships`, or a query that returns the bad rows | The built data breaks the rule |
| The columns, types, and NOT NULL that readers rely on | A model contract (`contract: enforced: true`) | The model's query returns another shape |
| A total that must match across layers | A reconciliation query ([reconcile-the-count](../../rules/reconcile-the-count.md)) | The totals disagree |

Follow [failing-check-first](../../rules/failing-check-first.md): where expected values come from, which checks are worth having, and what may not be done to make one pass.

## Workflow

1. **Name the defect as rows.** Which input rows, which output row and column, the value it has, and the value the requirement says it should have. Find the fewest input rows that show it, usually one to three.
2. **Write the check.** For a dbt unit test, give only the columns the logic reads, and list every `ref` and `source` the model reads as an input. See [dbt.md](references/dbt.md) for the form, and [dataform.md](references/dataform.md) for Dataform.
3. **Run it before the fix, in the development target.** Confirm it fails for the reason you predicted. Quote the failure content, not the status line. For the fixture's fan-out bug, dbt prints:

   ```
   actual differs from expected:

   @@,order_id,lines_amount,shipping_fee,order_total
   → ,t1      ,3000        ,500→1000    ,3500→4000
   ```

   The diff names the column and both values, so it proves the test measures the double-counted fee. A compilation error, a missing relation, or a diff in a column you did not predict is not that failure. Correct the test or the input rows first.
4. **Fix the model** with the smallest change that meets the requirement. A fan-out is fixed at the join key or the grain, never with `DISTINCT` ([declare-the-grain](../../rules/declare-the-grain.md)).
5. **Rerun the check**, then build the model and everything downstream of it (`dbt build --select <model>+`) so the readers' tests and contracts run on the new output.
6. **Reconcile against the old build.** Compare row counts and the key totals of the model before and after. When the fix moves numbers on purpose, run **lineage-impact** to show which rows moved and which readers see it.

## If a check is impractical

Follow [failing-check-first](../../rules/failing-check-first.md): where expected values come from, which checks are worth having, and what may not be done to make one pass.

## Guardrails

Follow [failing-check-first](../../rules/failing-check-first.md): where expected values come from, which checks are worth having, and what may not be done to make one pass.

## Final response

- Name the check and quote the failure it produced before the fix.
- Name the passing run and the downstream build.
- Give the reconciliation numbers from before and after.
- Say what did not run, such as a platform you had no credentials for, and the closest check that did.
