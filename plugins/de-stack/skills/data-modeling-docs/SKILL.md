---
name: data-modeling-docs
description: "Build and sharpen a data project's shared language as you design. Business terms go in GLOSSARY.md, metric definitions in METRICS.md, and platform decisions in docs/decisions/. Use when a business term or a metric's meaning is under discussion, when writing or editing GLOSSARY.md or METRICS.md, or when recording a modeling, grain, retention, layering, or partitioning decision. Use for /data-modeling-docs."
---

# Data modeling docs

Build the project's shared language while you design, and write it down the moment it settles. This skill is the active discipline: challenge terms, test their boundaries against real rows, and record what was decided. Reading `GLOSSARY.md` or `METRICS.md` for vocabulary is a habit any skill can have. Use this skill when the language is changing.

## Three ledgers

Follow [ledger-ownership](../../rules/ledger-ownership.md): which file owns a term, a metric, and a decision, and where those files live.

Which place owns which kind of knowledge, outside these files too, is in [source-of-truth](../../rules/source-of-truth.md). Formats: [GLOSSARY-FORMAT.md](GLOSSARY-FORMAT.md), [METRICS-FORMAT.md](METRICS-FORMAT.md), and the decision template [decision.md](../../templates/decision.md).

## File structure

Follow [ledger-ownership](../../rules/ledger-ownership.md): which file owns a term, a metric, and a decision, and where those files live.

## During the session

### Challenge against the ledgers

When the user uses a term or a metric in a way that conflicts with `GLOSSARY.md` or `METRICS.md`, say so at once. "METRICS.md counts **Revenue** on the invoice date, but you are describing it on the order date. Which one do you mean?"

### Sharpen fuzzy language

When a word is vague or carries two meanings, propose one canonical term. "By customer, do you mean the account that signed the contract or the person who placed the order? They are two terms."

### Test the boundary with real rows

Stress a definition with the cases that move numbers: returns and refunds, cancellations after invoicing, split or partial invoices, corrections after a period closes, a currency converted on a different date, rows that land after the deadline, time zone boundaries at midnight, and test or internal records. Fetch a few real rows for each case with a read-only query and show them. Ask the user to place each row inside or outside the definition.

### Cross-reference with the code and the warehouse

When the user states how a number is computed, check the models. When you find two definitions of one name, read both, lower them to a shared grain, and run the comparison in the **definition-grill** skill's [comparison reference](../definition-grill/references/compare-definitions.md). Report which condition moves how many rows and how much. Finding these facts is your job. Do not ask the user for anything a query or a file can tell you.

### Update the ledgers inline

When a term or a metric is resolved, update the file at that moment. Do not batch the edits. A metric that changes in `METRICS.md` names its implementing model. If the model does not match the new definition yet, record that in the session, not in the ledger.

Queries in this skill are read-only. Dry-run a warehouse query and read the bytes it will scan before you run it. Run against a development dataset or a sample window. Writing a production table, or changing a metric definition another team reads, waits for the user per [stop-points](../../rules/stop-points.md).

### Offer decision records sparingly

Follow [decision-records](../../rules/decision-records.md): when to write a decision record, its OKF format, and how one is superseded.
