---
type: Rule
title: "Approvals need evidence"
description: "Who approves requirements, design, and acceptance, and what counts as an approval."
---

# Approvals need evidence

How to do it: [requirements-agreement](../skills/requirements-agreement/SKILL.md).

The agent never approves for the requester. An approval is the approver's own words in a place that outlives the conversation. When no approver can be reached, the gate stays open and the work that depends on it waits; stating an assumption and going on (de-mode's "Before you edit" section) does not pass a gate.

Three points need a named person's approval. Pass each in order; the next does not start until the one before it has evidence.

| gate | approver | what is approved | work that waits |
| --- | --- | --- | --- |
| A1 Requirements | the requester, the person whose decision the result serves | the document of section 1 of **requirements-agreement**, as a whole | design, and every build step |
| A2 Design | the owner of the data the design reads or changes, and the requester when the design changes what A1 promised | the layout, the grain, and anything hard to reverse, recorded as decisions (**data-modeling-docs**) | the build |
| A3 Acceptance | the requester | that every acceptance criterion passed, each with its run | the hand-over, and any production write (which also waits under [stop-points](stop-points.md)) |

When the requester and the data owner are one person, one approval can serve both gates if the record names both roles. When an approver is a group, name who may speak for it.

**Evidence.** An approval is recorded in the document's Approvals table: the gate, the approver's name or role, the date, what exactly was approved (the document's commit hash or version line), and where the approval can be read (a link to a ticket comment or message, or the approver's reply pasted verbatim). "Approved verbally" is not evidence; ask for the one-line reply and paste it. An approval of a different version than the one now in the repository is not an approval of this one. Edit an approved document only through section 3 of **requirements-agreement**, so a version line always matches what was approved.

**Withheld or partial approval.** A reply with conditions is recorded as the conditions, not as an approval. `Approve with changes` on a change request is the one exception: the changes are written into the request, the approver confirms the written version, and that confirmation is the approval. Silence is not approval; say when the question was sent and to whom, and keep the gate open. Do not start work on the parts that are agreed unless the requester said that part may start, and record that sentence.
