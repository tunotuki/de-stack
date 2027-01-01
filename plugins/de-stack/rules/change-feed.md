---
type: Rule
title: "Change feed"
description: "How changes are ordered, stale ones dropped, and deletes kept."
---

# Change feed

How to do it: [ingest-patterns](../skills/ingest-patterns/SKILL.md).

A change feed (CDC) sends one row per insert, update, and delete, with the source database's commit sequence. Three rules, each a defect *measured* on the same ten changes when broken:

1. **Order by the sequence, never by arrival.** Two updates to `o3` arrived in reverse order. Ranked by arrival, the model kept the older one (`packed 310` instead of `shipped 330`).
2. **Drop a change older than the target's row.** An update committed before the last delivery arrived a day late. Without the check it overwrote `o1` with a stale value (`placed 120` instead of `shipped 100`). Join the batch to `{{ this }}` and keep a row only when its sequence is greater than the stored one.
3. **Keep a delete as a tombstone.** Store `is_deleted` with the delete's sequence, and give readers a view that filters it out. A hard delete (a post-hook that removes the row) forgets the sequence, so a late update to `o2`, committed before its delete, brought `o2` back as `placed 210`.

With all three, the readers' view equals the source table after every change applied in commit order, and the incremental build equals its rebuild (*measured*). The model is the tombstone model in [models.md](../skills/ingest-patterns/references/models.md).

A tombstone must stay at least as long as the lateness, because it is what rejects a stale change for a deleted key. Purge older tombstones on a schedule, never in the model run.
