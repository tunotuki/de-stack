---
type: Rule
title: "Ledger ownership"
description: "Which file owns a term, a metric, and a decision, and where those files live."
---

# Ledger ownership

How to do it: [data-modeling-docs](../skills/data-modeling-docs/SKILL.md).

| File | Holds | Never holds |
| --- | --- | --- |
| `GLOSSARY.md` | Business terms. What a **Customer**, an **Order**, or **Revenue** is, in the business's words. | Formulas, SQL, table names, filters. |
| `METRICS.md` | One section per metric. Grain, formula in business terms, inclusions and exclusions, time basis, and the one model that implements it. | Free-form notes, open questions, SQL text. |
| `docs/decisions/` | Platform decisions that are hard to reverse. Modeling approach, grain, retention, layering, partitioning, slowly changing dimension type, contract strictness, backfill method. | Routine changes such as an added column. |

A glossary term says what a thing is. A metric says how to count it. Keep the two apart. A metric's formula, grain, and implementing model are implementation details, and they do not belong in `GLOSSARY.md`. A metric's name and its words reuse glossary terms in bold.

Most data projects have one context, with the ledgers at the repository root:

```
/
├── GLOSSARY.md
├── METRICS.md
├── docs/
│   └── decisions/
│       ├── 0001-daily-grain-for-orders-mart.md
│       └── 0002-partition-events-by-event-date.md
└── models/
```

A `GLOSSARY-MAP.md` at the root means the project has several contexts, usually one per department or domain. The same word often means different things across them. Sales may count an order when it is placed, and finance when it is invoiced. The map draws that boundary, says where each context's ledgers live, and names each term that two contexts share with different meanings:

```
/
├── GLOSSARY-MAP.md
├── docs/decisions/            ← platform-wide decisions
└── domains/
    ├── sales/
    │   ├── GLOSSARY.md
    │   ├── METRICS.md
    │   └── docs/decisions/
    └── finance/
        ├── GLOSSARY.md
        ├── METRICS.md
        └── docs/decisions/
```

Create files lazily. Write `GLOSSARY.md` when the first term is resolved, `METRICS.md` when the first metric is, and `docs/decisions/` when the first decision qualifies. When contexts exist, infer which one the topic belongs to. If you cannot tell, ask.
