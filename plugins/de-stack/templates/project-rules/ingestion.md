---
paths:
  - "models/staging/**"
  - "models/marts/**"
  - "{{folder of the loaders}}/**"
---

# Ingestion

How to do it: `de-stack:source-landing` and `de-stack:ingest-patterns`. This file holds only what this project decided. Delete every line you have no value for.

| source | pattern | key | load column | longest delay | delete signal | owner (role) |
| --- | --- | --- | --- | --- | --- | --- |
| {{source}} | | | | | | |

- A row later than the longest delay: {{what happens to it}}
- Models that do not stop on a schema change: {{model and reason, or "none"}}

Checked by: {{command, or "in review"}}
