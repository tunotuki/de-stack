---
type: Rule
title: "Agreement record"
description: "How a reader outside the repository agrees to a definition, and where that agreement is kept."
---

# Agreement record

How to do it: [requirements-agreement](../skills/requirements-agreement/SKILL.md).

People who do not use Git still have to agree to terms, metrics, and requirements. Show them a form they can read, and keep the record in Git.

- Any medium will do for reading: an HTML page, a PDF, a shared screen, a mail. **Whatever the medium, the result is recorded in Git.**
- Fix the version before asking. Generate the page from a named commit, and record a hash of the text that was shown.
- Record who agreed (by role), when, to which version, and a link to the words they used. Add a record per agreement. Do not edit an old one.
- An internal review and a client's agreement are two different marks. Neither stands in for the other.
- When the text changes after the agreement, the agreement covers the old text only. Derive that from the hash. Do not store it as a status somebody has to update.
- An agent drafts the record and never marks it agreed ([approvals-need-evidence](approvals-need-evidence.md)).
- Ask for agreement on metrics, terms, and published tables. Asking for everything makes people sign without reading.
