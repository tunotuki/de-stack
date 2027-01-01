---
type: Rule
title: "Erasable table design"
description: "Where a personal value lives so that one person is one delete."
---

# Erasable table design

How to do it: [data-protection](../skills/data-protection/SKILL.md).

Erasing a person from many persisted layers (section 7 of **data-protection**) is slow and easy to get wrong. When a table that holds people is being designed, or a source is being added, choose where the personal value lives so that an erasure touches one place. Pick one of three options per personal column, in this order:

**A. Split the personal columns into their own table (vertical split).** The personal table holds a surrogate `person_key` (a random or sequential number with no meaning, not derived from the email), the natural keys, and the personal columns. Every fact, event, and mart table holds only `person_key`, never the email, name, or any free text a person typed. Put the personal table in a dataset only the pipeline and the named readers can read (sections 1, 2 and 3 of **data-protection**). Erasing the person is a `delete` from the personal table, and the other tables keep their rows. *Measured on BigQuery*: after that delete the person's row was gone, and a join from the fact table to the personal table read `NULL` for the email while the fact rows, with their `person_key`, stayed.

Limits:
- The kept rows still carry a `person_key`. The person is gone only if no other column combination singles one out (a rare product, an exact timestamp, a small town). Check the facts the way section 9 of **data-protection** checks a release, and drop or coarsen those columns when the combination is unique.
- A model must not copy the personal columns back (`select *` from a join into a mart, a snapshot of the joined table). `check_classification.py` reports it as `EXPOSED` only when the mart's audience is `broad`; an `analysts` mart may hold a personal column, so the check does not catch a raw email there; write the personal table's audience as `restricted`.
- Use it by default for new sources. Its cost is a join for the readers who need the value.

**B. Encrypt each person's value under that person's own key, and delete the key (crypto-shredding).** Use it when the value must be copied to places you cannot edit one row of (exports, long-lived backups, another team's table). Keep one keyset per person in a keys table, encrypt the column with it, and bind the ciphertext to the person with the additional data. BigQuery's AEAD functions are made for this ([AEAD encryption concepts](https://cloud.google.com/bigquery/docs/aead-encryption-concepts)):

```sql
-- one keyset per person
create table keys.person_keys as
select person_key, keys.new_keyset('AEAD_AES_GCM_256') as keyset from <the people>;

-- encrypt
select p.person_key, aead.encrypt(k.keyset, p.email, cast(p.person_key as string)) as email_enc
from <the people> as p join keys.person_keys as k using (person_key);

-- read: decrypt with the person's keyset
select e.person_key,
       aead.decrypt_string((select k.keyset from keys.person_keys as k where k.person_key = e.person_key),
                           e.email_enc, cast(e.person_key as string)) as email
from <the encrypted table> as e;

-- erase
delete from keys.person_keys where person_key = 2;
```

*Measured on BigQuery* with four people: every value decrypted before the delete; after deleting person 2's keyset row the ciphertext stayed in its table, person 2's value read `NULL`, and the other three still decrypted. Also measured, and the reason this option is not instant: reading the keyset table `FOR SYSTEM_TIME AS OF` a time before the delete returned the deleted keyset, and the ciphertext decrypted again. So the erasure holds only after the keys table's time-travel window, its fail-safe, and every snapshot or backup of it have passed (section 7, steps 5 and 6 of **data-protection**). Put the keys table in its own dataset with `max_time_travel_hours = 48` set at creation, take no table snapshots of it, and give its reader role to the pipeline's service account only: anyone who can read both tables can decrypt every person. Keys are the part to protect (section 9 of **data-protection**, key handling). Wrapping the keysets with a Cloud KMS key (`KEYS.NEW_WRAPPED_KEYSET` and `KEYS.KEYSET_CHAIN`) keeps raw keys out of the table and lets the KMS key's permissions gate decryption; that is from the documentation, not run, because the sandbox account has no Cloud KMS permissions. Encrypting a whole table with a customer-managed key (CMEK) does not help here: it is one key for the table, not one per person.

**C. Overwrite in place (`update ... set email = null`).** Use it only when A and B are not available: an existing wide table you cannot split now, or an event row where you must keep the other columns. All of these must hold:
- the inventory (section 7, step 1 of **data-protection**) lists every table that holds the value, and the overwrite runs on each of them, because there is no second copy that the first change would reach;
- no other column of the row singles the person out once the value is nulled, and no reader needs the value for a join (a null does not join);
- the principal that overwrites sees every row of the table. With row access policies it needs a `TRUE` filter or the statement fails (section 3 of **data-protection**);
- the table is not replaced by the pipeline later from a source that still holds the value, or the next build brings it back (section 7, step 2 of **data-protection**);
- you accept the time-travel window and fail-safe (section 7, step 5 of **data-protection**). *Measured on BigQuery*: after `update ... set email = null` the table held no value for the person, and `FOR SYSTEM_TIME AS OF` a time before the update still returned the old email. An overwrite hides the value for new readers; it does not remove it until the window has passed.
- the proof for this option tests the column, not the key: section 7, step 4 of **data-protection** (`erasure-proof.sql`) looks for rows by key, and after an overwrite the keyed rows remain, so check that the column `is not null` returns no row for the person. A `NOT NULL` or `REQUIRED` column cannot be set to null; overwrite it with a placeholder value and check for that value instead.

Delete the whole row instead of overwriting when no other column of it is worth keeping.
