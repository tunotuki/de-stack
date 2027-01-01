---
type: Rule
title: "Dead letter"
description: "Which rows are quarantined, which are not, and what an entry holds."
---

# Dead letter

How to do it: [ingest-patterns](../skills/ingest-patterns/SKILL.md).

A row that cannot be parsed, or breaks a rule the table depends on, must neither stop the load nor vanish. Keep it, with the reason, in a **dead-letter table**, and let the rest of the delivery load. Three loads, *measured* on the same two deliveries of an order feed whose columns land as text: 3 good rows, then 15 rows, 12 good and 3 bad (an amount of `12x`, a status `returned` that the rules do not list, and a row with no `order_id`):

| the model | second delivery | after it |
| --- | --- | --- |
| `cast(amount as integer)` in the model | exit 1: `Conversion Error: Could not convert string '12x' to INT32 when casting from source column amount` | none of the 12 good rows loaded, `o1` still `placed`, and the next run failed the same way |
| `try_cast` plus a `where` that drops the bad rows | exit 0, 14 keys | the 3 bad rows are in no table, and nothing says they existed |
| quarantine, as here | exit 0, 14 keys | the same 14 keys, and 3 entries, each with its reason |

## What goes to the dead letter, and what does not

Quarantine a row when **the row is what is wrong, and it will fail every time**: a value that does not parse, a missing key, a value outside the allowed set or range.

Do not quarantine:

- **A failure that is not about the row**: a timeout, a quota error, a lock, a permission, a lost connection. Fail the run and rerun it; a rerun is safe by [rerun-safely](rerun-safely.md). Quarantining healthy rows for an outage leaves the table incomplete with nothing wrong in the data. (Design rule, not run.)
- **A delivery that is wrong as a whole**: a column changed type or went missing, so every row fails. That is a schema change (`on_schema_change`, the **schema-diff** skill, [contract-the-schema](contract-the-schema.md)). The budget in [dead-letter-limits](dead-letter-limits.md) is what notices it.
- **Rows that are valid but unwanted**: a duplicate or an older version. Ranking and the stored-row check handle those.
- **A row waiting for a row it refers to** that has not arrived yet. Time usually fixes it. Quarantine it only when the wait passes the lateness you wrote down in the five facts. (Design rule, not run.)

## Shape

Land the feed with every column as text (the raw layer's other columns, `_delivery_id` and the rest, are in the **source-landing** skill's section 4), so a bad value reaches the warehouse and can be kept as it came. One view holds the rules, so the clean model and the dead-letter model cannot disagree ([define-once](define-once.md)). It keeps the original text, adds the parsed values, and names the **first** rule a row breaks:

- `record_id`: a hash of the original text, so the same content is the same record on every attempt.
- the original columns, unchanged, and `_loaded_at`.
- `reject_reason`: null for a row that passes.

The dead-letter table keeps, per entry: `dead_letter_id` (the record and the load it arrived in), `record_id`, the original columns, `_loaded_at`, `reject_reason`, and `failed_at`, the time the pipeline quarantined it. It is append-only: an entry is never updated, and the view of what is still open is derived from it. The models are in [models.md](../skills/ingest-patterns/references/models.md): the checking view, the clean model (the ranked, stored-row-checked model from above, reading only rows without a reason), the dead-letter model, and the open view.

*Measured*: the 3 bad rows were quarantined with their original values and reasons (`o4` `amount is not an integer`, `o5` `status is not allowed`, and the row with no key `order_id is missing`), every entry carried `failed_at`, a rerun added no entry and left every `failed_at` as it was, and the clean table and the dead-letter table each equaled a full refresh.

One defect *measured* when broken. The dead-letter table is empty after the first delivery, so `select max(_loaded_at) from {{ this }}` is null, and `_loaded_at >= null` keeps no row: with that filter the 3 bad rows of the second delivery were in no table, and the run exited 0. The model uses `coalesce(max(_loaded_at), timestamp '1900-01-01')`. The clean model has the same filter and the same defect, also *measured*: when the first delivery was all bad rows, `orders` was empty, and with `max()` alone a later good delivery exited 0 and still left `orders` empty. It uses the same `coalesce`.
