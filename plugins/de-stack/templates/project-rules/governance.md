---
paths:
  - "models/**"
  - "{{folder of the infrastructure code}}/**"
  - "{{folder of the loaders}}/**"
---

# Governance

How to do it: `de-stack:data-protection`. This file holds only what this project decided. Delete every line you have no value for.

- Sources with personal data: {{names, or "none" and the date it was checked}}
- Published tables that carry a personal column: {{table, reason, decision record, or "none"}}
- Grants are managed in: {{dbt grants or infrastructure code, one of them per grant}}

| layer | who reads it (group or role) |
| --- | --- |
| {{layer}} | |

| table | kept for | decided in |
| --- | --- | --- |
| {{table}} | | |

Checked by: {{the command that runs `check_classification.py` here}}
