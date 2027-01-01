---
type: Rule
title: "Anonymization"
description: "When data is anonymous, when it is pseudonymous, and how keys are handled."
---

# Anonymization

How to do it: [data-protection](../skills/data-protection/SKILL.md).

Decide per field and per use. The test is what someone who holds the output, and nothing else the pipeline keeps, can do with it.

| form | what it is | who can reverse or link it | joins across tables | still personal data | the use it fits |
| --- | --- | --- | --- | --- | --- |
| dropped or generalized | the column is removed, or replaced by a coarser value (age band, region, month) | no one, once the original rows are gone; the groups may still be small | no | no, if no group is small and no other column identifies the person | data for a broad audience, and anything shared outside |
| keyed hash, `sha256(key \|\| value)` (section 4 of **data-protection**) | a fixed-length token that only the key holder can recompute | not reversible without the key; anyone who has the key and a candidate list can recompute it, and anyone holding the release can link equal tokens and see how often each occurs | yes, under one key | yes | analysts who count or join on a person without seeing who |
| deterministic encryption (`DETERMINISTIC_ENCRYPT`) | the same input gives the same ciphertext under the same keyset and additional data | the keyset holder decrypts it; equal values and their frequency are visible to every reader | yes | yes | a join key that must be shown again to an authorized system |
| random encryption (`AEAD.ENCRYPT`) | each call gives a different ciphertext | the keyset holder decrypts it | no | yes | storing a value you may need back, and crypto-shredding (section 8 of **data-protection**, option B) |
| surrogate key with a lookup table | a meaningless number replaces the value; the table maps it back | whoever reads the lookup table; deleting its row cuts the link | yes | yes while the lookup row exists | vertical split (section 8 of **data-protection**, option A) |

*Measured on BigQuery* (the rows above): `DETERMINISTIC_ENCRYPT` of the same input, keyset, and additional data gave the same ciphertext in two separate queries, 4 distinct inputs gave 4 distinct tokens, and `DETERMINISTIC_DECRYPT_STRING` returned the input; `AEAD.ENCRYPT` of one input gave a different ciphertext in each of two queries; a keyed `sha256` token was equal under the same key and different under another key. The unkeyed-hash measurement is in section 4 of **data-protection**.

**Rules that decide**
- **Reversible, or linkable by anyone with another table or key, means pseudonymous.** Treat it as personal data: section 1 of **data-protection**'s handling, retention, and erasure apply to it. Call a field anonymous only when you can answer no to all three: can the pipeline's own keys or lookup tables reverse it, can the remaining columns together single a person out, can it be joined with a dataset the recipient already has. The honest answer to the third question depends on what the recipient holds, so for a release outside the team write down who the recipient is and what you assumed.
- **Check group sizes before you call an aggregate or a generalized release anonymous.** [`references/group-size.sql`](../skills/data-protection/references/group-size.sql) returns the smallest group and the number of rows in groups under a size you choose, for the columns a reader can see together. Which size is enough is a decision for the user and the recipient; the query only measures it. Run it on one row per person, or it counts rows, not people. Ran on SQLite in the tests; not run on BigQuery.
- **By use:**
  - *Analysis inside the team:* keep the personal table restricted (section 8 of **data-protection**, option A), and give analysts a keyed hash or a surrogate key. Use a deterministic token only when a downstream system must decrypt it.
  - *Shared with another team or outside the company:* release anonymized rows (dropped or generalized) or aggregates. If a join key is unavoidable, make a token with a key made for that recipient alone, so two recipients cannot join their copies with each other, and treat what they hold as personal data.
  - *Test and development data:* do not copy production personal data into development. Generate synthetic rows first. If a copy is unavoidable, replace values with random tokens from a lookup table that stays in production, and never use the production hash key or keyset in a lower environment.
- **Do not use encryption where you mean anonymization.** An encrypted column is reversible by design; the key holder can read it.
- **Masking at read time** (section 4 of **data-protection**, policy tags and dynamic data masking) changes what a reader sees, not what is stored. It is an access control and does not make the stored column anonymous.

**Key handling**
- Keep keys apart from the data they protect, in a dataset or a secret store that different principals read, and never in SQL text (the job history keeps it, section 4 of **data-protection**). For keysets in a table, restrict it as section 8 of **data-protection** option B says.
- Make one key per purpose and per recipient. One key reused for analysts and for an external release lets anyone holding both tokens join them.
- Plan rotation before you need it. *Measured on BigQuery*: tokens made under two keys do not join, so rotating a keyed-hash key cuts the link to every older token: re-token every copy in one change, or keep the old key read-only until the last reader has moved. For an AEAD keyset, `KEYS.ROTATE_KEYSET` (*not run*, from the documentation) adds a primary key and the old one still decrypts older ciphertext ([key rotation](https://cloud.google.com/bigquery/docs/aead-encryption-concepts#key_rotation)); re-encrypt the data if the old key must go.
- Losing a key makes every value under it unreadable, and keeping its backups keeps those values readable. Write who may destroy a key, when, and where its backups expire; a key held in a backup counts in section 7, steps 5 and 6 of **data-protection**.
- Sensitive Data Protection can de-identify BigQuery data with redaction, masking, bucketing, date shifting, and crypto-based tokens, some reversible ([transformation reference](https://cloud.google.com/sensitive-data-protection/docs/transformations-reference)). Not run: it needs the DLP API, which the sandbox account lacks.
