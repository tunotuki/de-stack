---
type: Rule
title: "Prove the safety claim"
description: "How far a claim that a change is safe has to be proven."
---

# Prove the safety claim

How to do it: [lineage-impact](../skills/lineage-impact/SKILL.md).

A lineage writeup that sounds right is worthless. It reads as convincing whether or not it is true. Find the one or two facts the change's safety depends on, and prove them by running a query.

## How sure are you

For each fact the change's safety depends on, get it as far down this list as is cheap, and say where it stopped.

1. You said so. Worthless on its own.
2. You pointed at the line. A model's SQL, a dashboard's query, a DAG's task, by file and line.
3. You walked the reader. You followed each downstream path and showed none of them reads the changed column or rows.
4. You ran it. A dry run that compiles every reader against the new schema, or a query that compares a reader's output before and after the change and shows exactly which rows move.
5. You reproduced it in the real consumer. The dashboard or job ran on the development build and showed the expected numbers.
