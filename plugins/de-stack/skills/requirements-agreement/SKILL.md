---
name: requirements-agreement
description: "Turn a confirmed spec into a requirements document the requester approves, get each approval on record, and handle a scope change after approval by writing its impact and re-estimate before any work starts. Use when data work is done for a business team or another department, after requirements-grill and before design, when a requester asks for something beyond the approved scope, or for /requirements-agreement."
---

# Requirements agreement

Work done for another team goes wrong in three ways: the requester never agreed to what was built, nobody can show what was agreed, and the scope drifts after the agreement without anyone pricing the drift. This skill closes those three. It starts where **requirements-grill** ends: the spec block is confirmed in conversation, and this skill makes it a document someone can approve, records who approved what, and holds every later change to the same standard.

A reader who does not use Git agrees per [agreement-record](../../rules/agreement-record.md). Documents live in the repository so a reviewer can read them with the code: `docs/requirements/<slug>.md` for the requirements document and `docs/changes/NNNN-<slug>.md` for each change request, numbered like the decision records of **data-modeling-docs**. Create the directories when the first file is needed. Keep them free of secrets and of real personal data; refer to a source system by its role, not by a credential or a connection string.

## 1. Write the requirements document

Run **requirements-grill** first and keep its spec block. Then copy [references/requirements-doc.md](references/requirements-doc.md) and fill each section from that block, quoting the settled answer instead of paraphrasing it:

Follow [requirements-document](../../rules/requirements-document.md): what each section of a requirements document must hold, and how an acceptance criterion is written so it can fail.

Terms the document uses that mean something different to a different reader are a **definition-grill** session, not a sentence in the document.

## 2. Approval gates

Follow [approvals-need-evidence](../../rules/approvals-need-evidence.md): who approves requirements, design, and acceptance, and what counts as an approval.

## 3. Change control

Follow [scope-change-control](../../rules/scope-change-control.md): what happens to a request that changes an approved document.

Open [references/change-request.md](references/change-request.md) as the next `docs/changes/NNNN-<slug>.md` and fill it in this order:

1. **Request.** Who asked, in their words, and the date. Quote it; do not rewrite it.
2. **Baseline.** The document lines it touches, quoted.
3. **Impact.** For each item, a measured fact or an estimate marked as one:
   - Effort: the steps repeated or added, by the playbook that would run them, and the hours or days for each. Name what is not yet known.
   - Schedule: what moves, and the date the agreed delivery now reaches. A change that moves no date says what absorbs it.
   - Existing deliverables: every table, model, test, metric entry, exposure, and runbook line that changes. Find the readers beyond dbt with **lineage-impact** and classify the schema change with **schema-diff**. A metric someone else reads goes through **definition-grill** and waits for the user.
   - Data protection and cost: whether the change adds a sensitive field (**data-protection**) or a scan (**cost-check**), with the dry-run bytes.
   - Acceptance: which criteria change or are added.
4. **Re-estimate.** The new total against the baseline, and each point on which the estimate leans: a source not yet read, a definition not yet settled, a reader not yet found. State the cheapest alternative that meets the request, and what the request costs if it is split or postponed.
5. **Decision.** Approve, approve with changes, defer, or reject, by the approver who holds A1, with the evidence of section 2. A deferred or rejected change stays in the file with its reason.

Apply an approved change, and count what is open, by the same rule.

## Hand-over

Reply with the path of the document and its version line, the gates passed with the approval evidence of each, the gates still open and who they wait on, and each change request with its decision. Say plainly which work waited and why.
