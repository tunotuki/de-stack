# Cost

<!-- No paths list: running a query touches no file, so this file loads in every session. Keep it short. -->

How to do it: `de-stack:cost-check`. This file holds only what this project decided. Delete every line you have no value for.

scan budget: {{the most one query may scan, with its unit}}

- Tables that are always filtered on their partition column: {{table and column}}

Checked by: {{the limit set in the profile or the project, or "the dry run"}}
