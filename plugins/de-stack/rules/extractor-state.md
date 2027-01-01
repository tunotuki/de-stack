---
type: Rule
title: "Extractor state"
description: "What an extractor stores between runs, per pattern."
---

# Extractor state

How to do it: [source-landing](../skills/source-landing/SKILL.md).

For every pattern, the extractor stores what it needs to continue, and writes it only after the delivery has landed and its receipt is written, so a crash between the two repeats a delivery and never skips one. *Design rule, not run.*

## Change feed

- **Cursor**: the last sequence landed (a log position or commit number). A feed that restarts from an older position than the stored one delivers rows twice. Land them, and let ingest-patterns' stored-row check drop the older ones.
- **First run**: a feed carries changes, not the table. Take a consistent snapshot, record the sequence it is as of, and start the feed from that sequence. A feed started from "now" after the snapshot misses the changes in between, and one started before it repeats them. Repeating is the safe error. *Confirm* how the source tool takes the snapshot and reports its position.
- **Order**: the source's sequence, never arrival. Land the sequence unchanged in its own column.
- **Duplicates**: expect them (at-least-once). Land them. Do not drop them in the extractor.
- **Deletes**: land the delete event as a row with its sequence. ingest-patterns' tombstone rules apply on top.
- **Schema change**: a column added at the source can arrive in the middle of a feed. Section 5.

## API pull

- **Cursor**: prefer a cursor or a change-time filter the API documents. Pull from the stored cursor minus a lookback at least as long as the API's own delay in showing a changed row (*confirm*; it is the lateness fact in ingest-patterns). The lookback re-reads rows on purpose, which the next section accepts as overlapping windows.
- **Paging**: page by a stable key the API orders by. Paging by offset over a table that changes shifts rows between pages and skips or repeats them. Record the number of pages and rows each delivery returned.
- **Limits**: honor the rate limit and back off on a throttling response. A retry is a repeat of the same request, so it lands once under the same `delivery_id`, not twice.
- **Deletes**: usually absent. Pull a full list of keys on a schedule and compare it with the warehouse's keys (the **compare-periods.sql** check in ingest-patterns), or use the API's own deleted-records endpoint when it has one (*confirm*).
- **Page failure**: a page that fails after others succeeded fails the delivery. Land nothing, or land the delivery with an incomplete receipt marker the checks below flag as a count mismatch, and never a quiet partial load. *Design rule, not run.*

## File drop

- **Identity**: a file's name and size are not its identity. Hash the bytes, and use the producer's manifest or a count line to say how many rows the file should hold.
- **Completeness**: pick up a file only when the producer says it is done: a trailer, a manifest, a marker file written last. A file read while it is still written lands short.
- **Resends**: a producer that sends the same content again under a new name has the same `content_hash`. Land it under its own delivery, and let `landing-checks.sql` report it as resent.
- **Order**: the producer's file sequence or the window each file covers, never the time it arrived.
- **Deletes**: only in a full file, as absence. A delta file needs a delete column; ask the producer.

## SaaS export

- **Shape**: an export is a snapshot as of a time the vendor reports (*confirm*; some report only when the job finished). Record the time the vendor gives, not only the time you downloaded it.
- **Full or incremental**: a full export makes every delivery self-contained and finds deletes by absence; an incremental one needs the API pull rules above for its cursor.
- **Change in shape**: vendors rename and retype export columns. Section 5 applies to every delivery of this pattern.

## Stream

- **Order**: only within a partition, if the stream says so (*confirm*). Land the partition and the offset with each record, and do not assume order across partitions.
- **Duplicates**: assume at-least-once unless the stream's documentation promises otherwise, and even then land the record's own key so a duplicate can be found. A de-duplication the stream offers can be best effort and time-limited. BigQuery's documentation describes its `insertId` de-duplication as best effort, for up to one minute; it is not a guarantee to build on.
- **Cursor**: the committed offset per partition, committed after the batch landed.
- **Batches**: land micro-batches, not single records, and write one receipt per batch, so receipts stay countable. A delivery here is the batch.
