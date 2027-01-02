---
paths:
  - "models/**"
  - "tests/**"
---

# Testing

How to do it: `de-stack:test-first-data` and `de-stack:quality-watch`. Thresholds live in the acceptance criteria and the check files, not here. Delete every line you have no value for.

| kind | protects | when it runs | command |
| --- | --- | --- | --- |
| unit | the logic of one model, on fixed rows | {{when}} | {{command}} |
| data test and contract | grain, references, shape of the columns | {{when}} | {{command}} |
| reconciliation across layers | counts, totals, the newest period | {{when}} | {{command}} |
| production watch, read-only | age, volume, range | {{when}} | {{command}} |

Checked by: {{the CI job that runs them}}
