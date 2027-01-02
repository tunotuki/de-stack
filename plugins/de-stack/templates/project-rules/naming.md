---
paths:
  - "models/**/*.sql"
  - "models/**/*.yml"
  - "seeds/**"
---

# Naming

How to do it: `de-stack:modeling-conventions` for model and folder names. This file holds the column and dataset names this project decided. Delete every line you have no value for.

| kind of column | form |
| --- | --- |
| key | {{form}} |
| date | {{form}} |
| time, and its time zone | {{form}} |
| yes or no | {{form}} |
| amount, with currency and tax | {{form}} |
| count | {{form}} |
| share, and its scale | {{form}} |
| load time | {{form}} |

- Datasets: {{form for each layer}}
- Abbreviations allowed: {{list, or "none"}}

Checked by: {{command, or "in review"}}
