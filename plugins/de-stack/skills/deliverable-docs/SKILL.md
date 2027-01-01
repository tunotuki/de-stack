---
name: deliverable-docs
description: "Write the documents a contracted data pipeline is handed over with, in the Japanese delivery convention: a basic design (基本設計書), a detailed design (詳細設計書), and a delivery checklist (納品チェックリスト) with evidence, open items, and hand-off notes (申し送り). Each section names the de-stack skill or file the content comes from, so a page is filled from real artifacts instead of written from memory. Use when a pipeline is built for a client or another team under a contract, when a design document or a delivery checklist is requested, before a hand-over or acceptance, or for /deliverable-docs."
---

# Deliverable docs

A contracted pipeline is accepted on its documents as well as its tables. The other de-stack skills leave the content behind: a spec, a glossary, a metric ledger, a runbook, a classification in the YAML, a CI run. This skill assembles that content into three documents in a fixed shape, so the reader finds each fact in the same place on every project and the writer cannot forget a section.

The documents are written in Japanese, with the headings of the templates below, because the templates are for commissioned work delivered in Japan (日本の受託納品), where the receiving side files and reviews them in Japanese. This skill's own text is English. If the client asks for another language or its own template, keep the sections and their order, and translate the headings.

This skill writes documents. It changes no table, schedule, grant, or workflow.

## The three documents

| Document | Japanese title | Answers | Template |
| --- | --- | --- | --- |
| Basic design | 基本設計書 | What the system is and does, what it promises, and how it is run: from the reader's side | [references/basic-design.md](references/basic-design.md) |
| Detailed design | 詳細設計書 | How each table, transformation, schedule, check, and recovery is built: from the maintainer's side | [references/detailed-design.md](references/detailed-design.md) |
| Delivery checklist | 納品チェックリスト | Whether every deliverable exists, what proves each, and what is still open | [references/delivery-checklist.md](references/delivery-checklist.md) |

The basic design fixes what the client agreed to. The detailed design says how that is met, and may change without the client's sign-off as long as the basic design still holds. A statement that a client could reasonably dispute belongs in the basic design; a statement a maintainer needs belongs in the detailed design. Do not repeat a fact in both: link from one to the other.

## Rules

Follow [deliverable-facts](../../rules/deliverable-facts.md): where the content of a hand-over document comes from.

## Steps

1. **Find the sources.** List what exists: the confirmed spec (**requirements-grill**), `GLOSSARY.md`, `METRICS.md`, `docs/decisions/`, the dbt project and its generated docs, the classification and grants (**data-protection**), the schedule, watch, and runbook (**pipeline-ops**), the CI and deploy workflows (**data-delivery**), the `verify-<pipeline>` output (**quality-watch**). A missing source is a finding: report it, and do not write around it.
2. **Write the basic design** from its template, in this order: 改訂履歴, 目的と範囲, 全体構成, データフロー, テーブル・指標一覧, 権限とセキュリティ, 運用概要, 非機能要件, 前提・制約, 関連文書, 未決事項. Show it to the requester before the detailed design: the basic design is what they sign off.
3. **Write the detailed design** from its template once the models, schedule, and checks exist, in this order: 改訂履歴, 構成と命名, テーブル定義, 変換ロジック, スケジュール, 品質チェック, リカバリ手順, 構成管理, 未決事項. Run the commands it names, and paste what they print.
4. **Fill the delivery checklist** last. Tick an item only with a link or a quoted output beside it. An item that does not apply says `対象外` and the fact that makes it so. Leave the rest unticked.
5. **Read it as the receiver.** For each section ask: could someone who was not in the project run, change, and recover this from the page alone? Fix the section where the answer is no, or move the gap to `未決事項`.

## Where the documents live

Put them in the repository, under `docs/deliverables/`, as `basic-design.md`, `detailed-design.md`, and `delivery-checklist.md`, so each change to the pipeline can change them in the same pull request (**data-delivery**). When the client needs another format, export from these files. Do not maintain a second copy by hand.

## Limits

- The templates give a structure, not a standard. Japanese contracts differ in how many documents they name and what they call them, so match the contract's names where they differ, and keep the content.
- The non-functional section records what was agreed or measured. It does not decide the targets: availability, recovery time, and retention are the client's decisions (**requirements-grill**, **pipeline-ops**).
- Nothing here establishes compliance with a statute, a contract clause, or a standard. The security section lists the technical controls that exist (**data-protection**).
