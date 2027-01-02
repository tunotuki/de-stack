---
paths:
  - "models/intermediate/**"
  - "models/marts/**"
  - "snapshots/**"
---

# Modeling

How to do it: `de-stack:modeling-conventions`. This file holds only what this project decided. Delete every line you have no value for.

- Shared dimensions, one per entity: {{dimension and its entity}}
- Dimensions that keep history: {{names, or "none"}}
- Exceptions to the layers: {{model, reason, decision record}}

| domain | owner (role) | marts it publishes to other domains |
| --- | --- | --- |
| {{domain}} | | |

Checked by: {{the command that runs `check_conventions.py` here}}
