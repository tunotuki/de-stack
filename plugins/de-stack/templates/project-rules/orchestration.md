---
paths:
  - "{{folder of the DAGs or workflows}}/**"
---

# Orchestration

How to do it: `de-stack:pipeline-ops`. This file holds only what this project decided. Delete every line you have no value for.

<!-- No such folder in the repository: delete the whole `paths` block, both `---` lines included. The file then loads in every session. -->

- Scheduler: {{name}}
- Order of the jobs: {{job, then job}}

| job | schedule and time zone | retries and wait | timeout | who is told (role) |
| --- | --- | --- | --- | --- |
| {{job}} | | | | |

Checked by: {{command, or "in review"}}
