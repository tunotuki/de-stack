---
name: data-protection
description: "Protect the data a pipeline holds: classify every field (public, internal, personal, sensitive) and give each class its handling, give each service account and reader the smallest role at the smallest scope with dbt grants, restrict rows with row access policies and columns with an authorized view, a keyed hash, policy tags, or masking, answer who read or changed a table, set retention, erase one person from every layer, snapshot, and time-travel window, design a table so one person can be erased with one delete (split table, crypto-shredding, or overwrite), and choose between anonymizing and pseudonymizing a field by use and key handling. Use when a source has personal or sensitive fields, before granting a reader or a service account access, when a table needs row- or column-level restrictions, when someone asks who read a table, for an erasure or deletion request, when a table that holds people is being designed, when data leaves for analysts, another team, or a test environment, or for /data-protection."
---

# Data protection

A leak is the largest incident a pipeline can cause, and it is a legal one as well as a technical one. This skill decides what each field is, who may read it, in which form, for how long, and how to remove one person when asked. **requirements-grill** asks at intake whether a source holds sensitive data; this skill answers what to do about it.

Behavior marked *measured* ran on dbt Core 1.12.7 with dbt-duckdb 1.11.1 in `tests/dbt/protect_scenarios.py`, on the synthetic project in `tests/fixtures/protect-shop/`, and the quoted output is what that run printed. BigQuery behavior is in [references/bigquery.md](references/bigquery.md), each statement marked with whether it ran on BigQuery.

This skill gives technical steps. What must be erased, by when, and whether a technique counts as anonymous in law are decisions for whoever owns that question for the user; nothing here establishes compliance with a statute.

Granting a role, creating or dropping a policy on a production table, changing a dataset's options, and deleting rows in production are production changes. Write them down for the user to apply. [stop-points](../../rules/stop-points.md) pauses production writes and IAM changes; an erasure is both.

## 1. Classify every field

Give every column a class and every model an audience, per [data-classification](../../rules/data-classification.md). Then check them:

```bash
dbt docs generate
python check_classification.py .
```

It compares the YAML (`target/manifest.json`) with the columns the warehouse built (`target/catalog.json`), and prints one line per finding: `UNCLASSIFIED`, `UNKNOWN_CLASS`, `EXPOSED` (a column whose class the model's audience may not see), `NO_AUDIENCE` and `UNKNOWN_AUDIENCE` (values are compared exactly, so `Broad` is unknown), `NOT_BUILT` (a declared column missing from the built table), and `NOT_IN_CATALOG` (a declared model, snapshot, seed, or source missing from the catalog, so its columns could not be checked; ephemeral models are skipped). It exits 0 with no finding, 1 with findings, and 2 when an artifact is missing or the catalog lists no node. It fails closed: a model that was never built, or a `dbt docs generate` run against an empty target, is a finding, not a pass. *Measured*:

- A column added in SQL with no YAML builds without complaint, and the manifest does not list it; the catalog does. The check printed `UNCLASSIFIED model.protect_shop.dim_customers.full_name` and exited 1.
- A personal column added to the broad mart and honestly classified printed `EXPOSED model.protect_shop.country_daily_sales.top_customer classification=personal audience=broad`.
- A column of the analysts' `dim_customers` classified sensitive printed `EXPOSED model.protect_shop.dim_customers.country classification=sensitive audience=analysts`; removing `fct_orders`' audience printed `NO_AUDIENCE`, and `audience: Broad` printed `UNKNOWN_AUDIENCE`.
- A model added without being built printed `NOT_IN_CATALOG model.protect_shop.unbuilt_mart`; a catalog emptied of nodes exited 2.

Run it wherever the build is checked before merge, so a new column cannot reach production unclassified.

## 2. Least privilege

Follow [least-privilege](../../rules/least-privilege.md): which role each principal gets, at which scope.

## 3. Restrict rows

Follow [row-access](../../rules/row-access.md): what a row access policy does and what removes it.

## 4. Restrict and mask columns

Follow [column-masking](../../rules/column-masking.md): how a column is restricted, in order of preference.

## 5. Audit

Follow [audit-trail](../../rules/audit-trail.md): which access questions must be answerable, and from which log.

## 6. Retention

Follow [data-retention](../../rules/data-retention.md): how retention is decided and enforced, and what outlives a delete.

## 7. Erase one person

1. **Resolve the person to every key the systems use** (customer id, email, device id, a surrogate key), with each source's owner, and **inventory every table that holds any of them**: the sources, every model downstream (`dbt ls --select source:<source>+`, and **lineage-impact** for readers outside dbt), every snapshot, and copies outside dbt: exports, extracts, scratch datasets, table snapshots and clones.
2. **Tell the source's owner.** *Measured*: after the person was erased, the next delivery brought one of the person's orders back into `raw.orders` and the incremental model. Until the source stops sending the key, every load undoes the erasure.
3. **Delete from the sources, then by key from every persisted model.** Table models and views drop the rows on the next build, but incremental models and snapshots keep them. *Measured*: after the source rows were deleted and the project rebuilt, the incremental `fct_orders` still held 2 of the person's orders and the snapshot both versions of the customer; deleting by key removed those 2 orders from `fct_orders` and both versions from the snapshot. On a copy of the same warehouse, `--full-refresh` cleared the incremental model and left both snapshot rows. Delete from snapshots by key; `--full-refresh` never rebuilds them. Prefer the delete by key on incremental models too: on BigQuery a full refresh also drops the model's row access policies (section 3).
4. **Prove it** with [`references/erasure-proof.sql`](references/erasure-proof.sql): one row per table, `ok` 1 when nothing remains. Run it again after the next scheduled run. On a table with row access policies, run it as a principal that sees every row, or the proof is false: a principal outside the policies reads 0 rows with no error (section 3), so `ok` is 1 while the person's rows are still there. Before the proof, list each table's policies (`bq ls --row_access_policies <dataset>.<table>` shows filters and grantees; `<dataset>.INFORMATION_SCHEMA.ROW_ACCESS_POLICIES` shows filters only) and check that one with `filter_predicate` `TRUE` names the principal running the proof, or a group it belongs to; a table with no policy needs nothing. On BigQuery the proof ran after a `DELETE` and showed the table clear; it was not run on a table with row access policies. *Measured*: after deleting by key from `fct_orders` and the snapshot, every table returned `ok` 1, and stayed so after the next load and build.
5. **Count time travel and copies.** The deleted rows stay readable through time travel and in any table snapshot taken before the delete (measured on BigQuery). The erasure is complete when the window and fail-safe have passed: the delete time plus `max_time_travel_hours` plus 7 days. Delete the table snapshots and clones that hold the person, or record when they expire.
6. **Decide what you cannot edit: backups, exports, downstream.** A backup or an export file cannot be changed in place, so write down, for each, one of three outcomes: delete it, keep it until it expires and record that date (it must not outlive the retention decision of section 6), or keep the person's data in it only as ciphertext whose key you can delete (section 8, option B). For a backup you keep, record the request in an erasure log (step 7) and make the restore procedure replay that log before anything reads the restored data; a restore without the replay brings the person back. For readers outside the warehouse (a BI extract, a feature store, a cache, another team's copy), name each owner from **lineage-impact** and send the key to erase, then record their confirmation or their expiry date.
7. **Log the request** with its id, the date, the tables, the proof's result, and what step 6 decided for each copy. Keep the person's data out of the log, and keep the key to erase in a place the restore procedure can read (it needs the key to replay the erasure, so the key stays personal data until the last backup holding the person has expired).

## 8. Design a table so one person is one delete

Follow [erasable-table-design](../../rules/erasable-table-design.md): where a personal value lives so that one person is one delete.

## 9. Anonymous or pseudonymous

Follow [anonymization](../../rules/anonymization.md): when data is anonymous, when it is pseudonymous, and how keys are handled.

## 10. Hand over

The pipeline's data is protected when:

- [ ] every column, in sources and models, has a class, and `check_classification.py` exits 0 where the build is checked;
- [ ] each service account and reader group has the roles in section 2 and no more, written as dbt `grants` or in infrastructure code;
- [ ] each row or column restriction is applied and read back, and table models re-create their policies in a post-hook;
- [ ] the audit questions, who answers them, and the log retention are written in the runbook;
- [ ] each table has a retention decision and the expiration that enforces it;
- [ ] the erasure inventory for each personal key is written, with the proof query filled in, and each backup, export, and downstream copy has a decided outcome and an erasure log the restore replays;
- [ ] each personal column is split out, encrypted per person, or listed as an overwrite with the reason the first two do not fit (section 8);
- [ ] each field that leaves the pipeline is marked anonymous or pseudonymous by section 9's three questions, its smallest group size is measured, and its key has an owner, a purpose, and a rotation plan.

A policy that was never read back is a draft.
