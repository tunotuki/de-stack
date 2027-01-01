---
type: Rule
title: "Alert severity"
description: "Block, page, or ticket, and what an alert line must name."
---

# Alert severity

How to do it: [pipeline-ops](../skills/pipeline-ops/SKILL.md).

Every check and every dbt data test gets one severity. Decide it by what the failure does to a reader:

| severity | when | where it goes | in dbt or the watch |
| --- | --- | --- | --- |
| block | the failure corrupts a number readers use: a repeated key, a broken relationship, a contract break | stops the build, so readers keep the last good build | `severity: error` |
| page | someone must act before the freshness promise breaks: a stopped source, a mart that did not build, a repeated key in production | the owner's on-call route | a watch check with `severity: page` |
| ticket | a number is suspect but the next working day is soon enough: a volume outside its band, a value out of range, a column with more nulls | the owner's queue | `severity: warn`, or a watch check with `severity: ticket` |

What dbt does with each, *measured*:

- A failing `warn` test exits 0 and prints `WARN 1`. `store_failures: true` keeps the failing rows in a table in the `<schema>_dbt_test__audit` schema, which is what the ticket links to.
- An `error` test exits 1, and `dbt build` skips every node downstream of it. The failing `unique` test on `stg_orders` printed `FAIL 1 unique_stg_orders_order_id` and skipped `fct_daily_orders`, so the mart kept the last good day.

A check that cannot run pages `watch-broken`: a check that errors, times out, or returns no rows is not a pass. *Measured*: with `raw.orders` renamed, the example watch exited 3 and printed `ALERT page watch-broken`.

Every alert line names the pipeline, the check, the owner, the route, and the runbook section, so whoever receives it at 3 a.m. starts from the right page. The example watch prints `ALERT page source-stopped pipeline=ops-shop check=raw_orders__age owner=orders-data@example.com route=orders-data on-call rota runbook=RUNBOOK.md#source-stopped`. It exits 0 when every check passes, 1 when only tickets failed, 2 on a page, and 3 when the watch is broken, so a scheduler can route on the exit code. Delivering the alert is the scheduler's job: its failure notification, or a step that forwards the `ALERT` lines to the route. The watch alerts on every run until the check passes; send pages through a tool that groups repeats.
