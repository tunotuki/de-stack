---
type: Rule
title: "Change review"
description: "The viewpoints, the priorities P0 to P2, and the end condition of a review before a pull request."
---

# Change review

How to do it: [de-mode](../skills/de-mode/SKILL.md).

Review once before every pull request, in a session or agent that did not write the change, and after every check passes. A mistake a machine finds does not belong in a review.

**Give the reviewer** the diff, the product page, the acceptance criteria, what is out of scope, the rules, the decision records in force, and read access to a development build. **Leave out** how the change came about and the author's own judgment of it. The diff alone does not say which number is right, so the criteria go along. Why it was written this way does not.

Report in the form of [review-report.md](../templates/review-report.md).

## Viewpoints

| # | viewpoint | looks for | proof |
| --- | --- | --- | --- |
| 1 | personal data and access | a personal column in a published table or a log, a wider grant | `check_classification.py`, the diff of the grants |
| 2 | rerun | different rows after two runs or after a failure half-way, a late row dropped | row count and key total of two builds |
| 3 | grain and join keys | a join that multiplies rows, a `DISTINCT` that hides it | rows per join key, row count against distinct keys |
| 4 | reconciliation and tests | a criterion with no check, a check weakened (below) | criteria matched to checks, one planted defect |
| 5 | cost | more bytes read, a partition filter that does not prune | dry run before and after |
| 6 | history | past numbers that move, a backfill with no window, limit, resume, or undo | row difference per period |
| 7 | readers | a reader that breaks, inside or outside dbt | **schema-diff**, **lineage-impact** |
| 8 | design boundaries | a layer skipped, another domain's inner table read, a metric defined twice, a rule or a decision record broken | `check_conventions.py`, the diff |

The `sql-reviewer` agent covers 2, 3, and 5. Another fresh agent covers the rest.

**A weakened check is P0 unless the diff says why.** Look for a check, contract, or criterion that is gone, a severity lowered from error to warn, a wider tolerance or band, an added filter that shrinks what is checked, an expected value rewritten to match the new output, and a check that passes on an empty table.

## Priorities

| priority | meaning | examples | effect |
| --- | --- | --- | --- |
| P0, must fix | a wrong number, a leak, a step that cannot be undone, a broken reader | a join inflates an amount, a rerun doubles rows, a personal column is published, a production write without approval, a weakened check | blocks the merge |
| P1, should fix | right today, wrong or costly soon | a criterion without a check, no partition pruning, late rows undecided, a hard-to-reverse choice with no record | fix it, or write the reason and a date in the pull request |
| P2, minor | no number and no reader is affected | a name, a description, readability | may become an issue |

- A P0 carries the query that proves it and the query's output.
- A suspicion without proof goes in a separate **unproven** list. An unproven suspicion about personal data, access, or a production write counts as P0 until it is ruled out. Any other counts as P1.

## When the review is over

1. Zero P0, and every P1 fixed or deferred in writing. Open P2 items do not hold the merge.
2. After a fix, a fresh reviewer gets the earlier findings and the new diff.
3. After three rounds without an end, stop. Write the disputed points, the evidence of both sides, and one recommendation, and let a person decide.
4. Passing the review is not the last step: build in development and run the pipeline's checks once more. Reading a diff finds no runtime error.
5. A passed review is not an approval to write to production ([stop-points](stop-points.md)).
