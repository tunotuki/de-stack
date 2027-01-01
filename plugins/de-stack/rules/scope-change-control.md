---
type: Rule
title: "Scope change control"
description: "What happens to a request that changes an approved document."
---

# Scope change control

How to do it: [requirements-agreement](../skills/requirements-agreement/SKILL.md).

Do not edit the model, the SQL, or the document for a change before the change is approved.

After A1, the document is the baseline. A request that changes anything the document says (a metric, a grain, a source, a filter, a freshness or cost number, a reader, an acceptance criterion, or a new artifact) is a change, however small it sounds. A request that only asks for the agreed thing to work as agreed is a defect, not a change; say which it is and why, citing the document line.

Only after the decision is approved: raise the document's version line, apply the change to it, record the new A1 approval for that version, and run the playbook for the work. A raised version also voids the A2 approval of the older version: when the change touches the design (a source, the grain, a filter, a dimension), get A2 again for the version the build now follows. A change that leaves the design untouched keeps its A2, and the record says so. A change to something already past A3 is a new request with its own A1.

Several small requests that arrive together are one change request per request unless the requester treats them as one; the count is part of the impact.
