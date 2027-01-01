---
type: Rule
title: "Extraction pattern"
description: "Which extraction pattern fits which source."
---

# Extraction pattern

How to do it: [source-landing](../skills/source-landing/SKILL.md).

| pattern | the source gives | fits | does not fit |
| --- | --- | --- | --- |
| **Change feed (CDC)** | an ordered log of inserts, updates, and deletes, with a sequence | tables that change often, deletes that matter, history of every version | a source with no log access, or a table small enough to extract whole |
| **API pull** | a query interface, paged, with a filter on time or a cursor | SaaS and internal services without a log or an export | large volumes under a rate limit, deletes the API does not list |
| **File drop** | files left in a bucket or on a server, by the producer's schedule | batch exchange with another team or company, exports a producer controls | anything needing minutes of freshness, files without a stable name or manifest |
| **SaaS export** | a bulk export the vendor generates, on demand or on a schedule | full histories and reports the API pages too slowly to read | near-real-time needs; exports that change shape without notice |
| **Stream** | a continuous, partitioned feed of events | events that must land within seconds, high-volume appends | needs for a transactionally consistent snapshot of a table |

When two fit, prefer the one that gives the source's own order and its own delete signal over the one that is easier to write. A pull by update time looks simpler than a change feed, and it never sees a hard delete. *Design rule, not run.*

If the table is small enough to extract whole on every run within the source's tolerance, do that. A full extract has no cursor to lose and no gap to find, and a delete is the absence of a key. It costs the source more, and ingest-patterns' table-rebuild rule applies on the warehouse side.
