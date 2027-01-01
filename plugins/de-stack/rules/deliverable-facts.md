---
type: Rule
title: "Deliverable facts"
description: "Where the content of a hand-over document comes from."
---

# Deliverable facts

How to do it: [deliverable-docs](../skills/deliverable-docs/SKILL.md).

1. **Fill from artifacts, not memory.** Every section of the templates has a `出典` line naming where its content comes from. Copy or link the real file, query output, or run. A section with no source gets `未決` and an entry in the open-items list; it does not get a plausible paragraph.
2. **Generate what a tool can generate.** Table and column definitions come from `dbt docs generate` (`catalog.json` and `manifest.json`), not from retyped text. Write the generator command into the document so a maintainer can refresh the table. A hand-typed column list is stale on the next merge.
3. **One owner per fact.** A metric is defined in `METRICS.md`, a term in `GLOSSARY.md`, a hard-to-reverse choice in `docs/decisions/` (**data-modeling-docs**). The design documents list them and link to them. They do not restate definitions.
4. **Say what was measured and what was not.** Next to each non-functional figure (availability, speed, retention) write whether it is a target agreed with the client, a measurement from a run (with the run), or an assumption. An unmeasured figure is `想定` (assumed), never a promise.
5. **Keep open items visible.** A decision the client has not made, a check that did not run, a partial row of the guided path, and a known limit go in `未決事項` and `申し送り`, each with an owner and a date. Do not hide them in prose, and do not drop them to make the checklist look complete.
6. **Keep each document current or date it.** The two design documents each carry a version, a date, the commit they describe, and a change log (`改訂履歴`); the delivery checklist carries its delivery date and the commit. A document that describes no commit is not evidence.
7. **No secrets, no real client data.** Write the name of a secret and where it is stored, never its value. Sample rows are synthetic. Write only the names the client has agreed to appear in the document.
