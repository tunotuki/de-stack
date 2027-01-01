---
type: Rule
title: "Raw layer"
description: "What a raw table and its receipts hold."
---

# Raw layer

How to do it: [source-landing](../skills/source-landing/SKILL.md).

A raw table keeps what the source sent, as it sent it, with a trail of how it arrived. It is where an investigation starts, so it must not be repaired, deduplicated, or typed. *Design rule, not run.*

**Naming and grain.**

- One dataset per source system, named `raw_<source>`, and one table per source entity, named for the entity (`raw_<source>.orders`). The staging model `stg_<source>__orders` (the **modeling-conventions** skill's section 1) is the only reader through `source()`.
- One row per delivered record, not per business key. Two versions of an order are two rows. The key and the order column are columns of the record, not the grain of the table.
- **Append-only.** Nothing updates or deletes a raw row, except retention under the **data-protection** skill's rules. Reprocessing reads raw again; it never edits it.

**Columns on every raw table.** The source's own columns, as text or as the source's native type when the loader preserves it (ingest-patterns lands as text so that a bad value reaches the warehouse), plus these, whose names start with an underscore so they cannot clash with a source column:

| column | holds |
| --- | --- |
| `_delivery_id` | the delivery this row arrived in (one request, one file, one batch); the join to the receipt |
| `_record_ordinal` | the row's position in the delivery, for a unique tiebreaker and to find a row in the original file |
| `_extracted_at` | the time the extractor read the source (section 4 of **source-landing**, evidence) |
| `_loaded_at` | the time the loader wrote the row, the load column in ingest-patterns |
| `_source_position` | the source's own position for the row, when it has one: log sequence, partition and offset, file name and line |

**Receipt.** One row per delivery, in `raw_<source>._receipts`, written after the rows landed. It is separate from the raw table so a delivery that landed nothing still has a record, and so a delivery with no receipt shows.

| column | holds |
| --- | --- |
| `delivery_id` | unique; derived from the request or file, so a retry reuses it |
| `entity` | the raw table it landed in |
| `seq` | the extractor's counter, +1 per delivery of the entity, or null when it has none |
| `window_start`, `window_end` | the source-side range the delivery covers, in the source's time or sequence |
| `expected_rows` | the count the source, the manifest, or the API reported, **not** the count the loader wrote |
| `content_hash` | a hash of the delivered bytes or the page bodies |
| `columns_hash` | a hash of the delivery's column names and types, for section 5 of **source-landing** |
| `extracted_at`, `received_at` | when the source was read, when the delivery reached the warehouse |
| `extractor_version` | which version of the extractor code ran |

**Evidence of extraction.** An investigation after a wrong number needs to say what was asked and when. Keep with each delivery, in the receipt or a side table keyed by `delivery_id`: the request (endpoint and parameters, file path, query text, topic and partitions) and the source's own position when it reports one (cursor, log position, snapshot time, vendor job id). Keep no credentials, tokens, or connection strings in it. *Design rule, not run.*

`_extracted_at` is the time the extractor read the source, taken before the read starts and kept as the delivery's window boundary when the source has no time of its own. It is **not** `_loaded_at`: a file extracted at 02:00 and loaded at 09:00 is stale by seven hours at the moment it lands, and a freshness check on `_loaded_at` cannot see that ([state-the-freshness](state-the-freshness.md)).

**A re-extraction is a new delivery.** A reload of a window, a backfill, or a retry after a failed receipt each gets a new `delivery_id` (except a retry of the same request, which reuses it), and old raw rows stay. ingest-patterns' backfill reads the window again from raw, and a re-extraction from the source adds rows to it.
