---
name: source-landing
description: "Get data from a source system into the warehouse's raw layer and prove it all arrived: pick the extraction pattern (change feed, API pull, file drop, SaaS export, stream) from what the source can give, store the cursor, decide how order, duplicates, deletes, and a source schema change are handled for that pattern, land every delivery unchanged in an append-only raw table with a receipt per delivery and the evidence of when and how it was extracted, and check receipts against the raw table to find a missing, short, repeated, or skipped delivery. Use when connecting a new source, choosing how to extract from one, designing the raw layer or the loader's records, when a source resends, skips, or changes a delivery, when nobody can say what the loader read and when, before ingest-patterns builds the model on top, or for /source-landing."
---

# Source landing

**ingest-patterns** builds the model *from* a raw table: it ranks versions, filters incrementally, applies deletes, quarantines bad rows, and backfills. It cannot repair what never reached the raw table, or reached it with nothing to say where it came from. This skill covers the other side of that boundary: how data leaves the source, and what the raw layer promises about it.

| question | skill |
| --- | --- |
| Which extraction pattern fits this source, and what must the extractor store between runs? | this skill |
| How is a delivery landed, and what record says it arrived whole? | this skill |
| Did every delivery arrive, once, in sequence, with the rows the source reported? | this skill (`landing-checks.sql`) |
| What does a re-sent delivery or a late row do to a model? | **ingest-patterns** |
| How are changes ordered, deletes applied, bad rows quarantined, a window backfilled? | **ingest-patterns** |
| How old may the data be, and who is told when it is older? | **pipeline-ops** |

The [rerun-safely](../../rules/rerun-safely.md), [reconcile-the-count](../../rules/reconcile-the-count.md), [contract-the-schema](../../rules/contract-the-schema.md), and [state-the-freshness](../../rules/state-the-freshness.md) say what a load must guarantee. This skill sets the guarantees that have to hold before the first dbt model runs.

Only `references/landing-checks.sql` ran. It ran on SQLite in `tests/source-landing-sql.test.mjs`, on synthetic deliveries. Every other statement here is a design rule, marked *design rule, not run*, or a claim about a source system that the reader must confirm in that source's own documentation (marked *confirm*). No pattern below ran against a real source, a real warehouse, or BigQuery.

## 1. Ask the source five things

Write the answers down before choosing a pattern. They extend ingest-patterns' five facts (key, order column, load column, delete signal, lateness), which are still written down afterwards, from what the raw table holds.

| question | why it decides the pattern |
| --- | --- |
| **What can the source give?** A change log, a query interface, files, an export, a stream. | It limits the patterns to the ones it supports. Do not ask a source for what it cannot give, such as deletes from an API that lists only live rows. |
| **Can it replay?** How far back can the extractor re-read after a failure or a bug in its own code? | No replay means a missed delivery is gone. Land everything and keep the raw copy for as long as the window cannot be re-read. |
| **What orders its rows?** A commit sequence, a cursor, an update time, nothing. | Without an order that the source assigns, order can only be reconstructed from arrival, which ingest-patterns forbids. |
| **How does a delete show?** A delete event, a flag, absence from a full listing, nothing. | It decides whether a delete can be captured at all, or only found by comparing against a periodic full extract. |
| **Who tells you about a schema change, and how early?** | It decides whether section 5 is a notice you can plan for or a drift you detect after the fact. |

Also ask what the extraction may cost the source: a quota, a lock, a load on a production database. An extractor that slows the source down gets switched off by its owner. *Design rule, not run.*

## 2. Pick the extraction pattern

Follow [extraction-pattern](../../rules/extraction-pattern.md): which extraction pattern fits which source.

## 3. What each pattern needs from the extractor

Follow [extractor-state](../../rules/extractor-state.md): what an extractor stores between runs, per pattern.

## 4. Land it: the raw layer

Follow [raw-layer](../../rules/raw-layer.md): what a raw table and its receipts hold.

## 5. When the source changes its schema

Follow [source-schema-change](../../rules/source-schema-change.md): what the load does when the source changes its columns.

## 6. Prove that every delivery landed

[landing-checks.sql](references/landing-checks.sql) reads the receipts of one stream (one source, one entity) and the raw table, and returns one row per delivery:

- `count_ok`: the rows in the raw table equal `expected_rows` from the receipt;
- `seq_gap`: `seq` jumped by more than 1, so a delivery is missing or was never receipted;
- `window_gap`: the window starts after every earlier window ended (the latest end among all of them, so short windows inside a long one are no gap), so source time was never extracted;
- `resent`: an earlier delivery had the same `content_hash` (a null hash is never resent). It is information, not a failure, because the raw table keeps both copies and ingest-patterns decides what a repeat does;
- `receipt = 0`: the raw table holds rows of a delivery that has no receipt;
- `ok`: a receipt exists, the count matches, and neither gap is set.

An overlapping window is not a gap, since a lookback re-reads rows on purpose. A stream with no `seq` is checked on windows and counts only.

*Measured* on SQLite, on synthetic deliveries, in `tests/source-landing-sql.test.mjs` (15 tests): a clean run passes; a delivery that landed 1 of 2 rows, or none, fails `count_ok`; an empty delivery the source reported as empty passes; a skipped sequence with contiguous windows sets `seq_gap` alone; a delivery that never arrived sets `seq_gap` and `window_gap` on the one after it; a window starting later than the previous end sets `window_gap`; an overlapping window sets neither; short windows inside an earlier long one set no gap, while a window past the latest end of all earlier ones does; deliveries with a null `content_hash` are not `resent`; a `seq` that repeats or goes backwards is not caught (`seq_gap` is forward jumps only); a delivery with a repeated `content_hash` shows `resent` and stays `ok`; five raw rows of a delivery with no receipt show `receipt` 0 and `ok` 0; and no rows on either side returns no row, which the file's header tells the reader to treat as a failure. The statement did not run on DuckDB or BigQuery. It uses window functions and `full outer join`, both of which the warehouses in this stack support (*confirm* the syntax on the warehouse in use).

Two limits the check does not remove:

- It trusts `expected_rows`. If the extractor writes the count it saw instead of the count the source reported, the check passes a short extract. Take the count from the source's side (a count query, a manifest, a trailer, a response total).
- It sees only deliveries the extractor tried to make. A scheduled run that never started has no receipt and leaves no `seq` to jump. Pair it with a freshness check on the receipts: the age of the newest `received_at` per entity against the threshold (**pipeline-ops**'s section 3 and **quality-watch**'s `age.sql`).

Run it on a schedule with the other watch checks and give it an owner and a severity (**pipeline-ops** section 4). Compare the raw table against the source's own count of keys per period with ingest-patterns' `compare-periods.sql` when the source can give one; that finds rows missing *inside* a delivery that the count of rows cannot.

## Checklist

- [ ] the five answers of section 1 are written down, and the pattern is chosen from them, with the rejected pattern and why;
- [ ] the extractor's cursor is stored after the receipt is written, and a failed run repeats a delivery instead of skipping one;
- [ ] each raw table is append-only, one row per delivered record, in `raw_<source>`, with the underscore columns of section 4;
- [ ] each delivery has a receipt with an `expected_rows` taken from the source's side;
- [ ] the request, the source's position, and `_extracted_at` are kept for each delivery, with no credentials;
- [ ] `columns_hash` is compared between deliveries, and a change opens an item with the source's owner;
- [ ] `landing-checks.sql` runs on a schedule over a window of deliveries, and each failing row is explained;
- [ ] the hand-off to ingest-patterns names the raw tables, their key, order column, load column, and delete signal.
