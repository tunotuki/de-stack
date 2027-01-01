# Change plan: {{title}}

<!-- docs/plans/<issue>-<slug>.md. Fill 1 and 2 first, then 3, 4, and 6, then 5 and 7. Leave nothing blank: write "none" and the reason. -->

## 1. Summary

{{what changes, in one to three sentences. Kind: new model, metric change, schema change, backfill}}

## 2. Specification

- Why: {{the trouble, with a number}}
- Promise it serves: {{the line of the product page or the requirements document}}

| id | target | kind | range | expected | tolerance | source of the expected value | check |
| --- | --- | --- | --- | --- | --- | --- | --- |
| AC1 | | | | | | | |

## 3. Design

- Files touched:
- Grain and key, before and after:
- Rows per key on each side of every join:
- How it writes, and what a rerun does:
- Personal columns and their handling:
- Bytes per run times runs, against the budget:
- Decision records:

## 4. Impact

| reader | kind (dbt, BI, outside dbt) | what changes | check |
| --- | --- | --- | --- |
| | | | |

- How readers were searched, and where nobody could look:
- Periods whose numbers move:
- Existing tests whose expected value changes, and why that is right:

## 5. Test plan

| test | criterion | kind (unit, data, end to end, production watch) | why it fails before the change |
| --- | --- | --- | --- |
| | AC1 | | |

## 6. Steps

| # | work | who (role) | after | evidence that it is done | stop point |
| --- | --- | --- | --- | --- | --- |
| 1 | | | | | none |

## 7. Run before the commit

{{commands. Then: what was not run, and why}}

## 8. Out of scope

- Tables:
- Periods:
- Found and not fixed (issue):
