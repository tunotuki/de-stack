# dstack から残したもの、外したもの

抽出元は [tunotuki/dstack](https://github.com/tunotuki/dstack) の `f43dacc`（0.14.0、96 スキル）です。取り出したときに、dstack は変えていません。その後、dstack は休止しました（[0004](decisions/0004-one-repository-for-data-work.md)）。

## Moving from dstack

dstack を使っていた人が移る手順です。両方を入れたままにすると、始めの案内が 2 つ読み込まれます。

1. `/plugin uninstall dstack` で dstack を外し、[README の入れ方](../README.md#入れ方)で de-stack を入れる。
2. 設定を書き直す。de-stack は dstack の設定を読まない。

| dstack | de-stack |
| --- | --- |
| `dstack-models.md` の `approval mode:` と `session hook:` | `.claude/de-stack.md` の同じ行 |
| `DSTACK_APPROVAL_MODE`、`DSTACK_SESSION_HOOK` | `DE_STACK_APPROVAL_MODE`、`DE_STACK_SESSION_HOOK` |
| `CLAUDE.md` の `scan budget:` | `.claude/rules/de-stack/cost.md` の同じ行 |
| `/dstack:<スキル>` | `/de-stack:<スキル>`。原則のスキルは[ルール](../plugins/de-stack/rules/INDEX.md)になった |
| 役割ごとのモデルの割り当て、コード用のスキル | 無い |

## 残したもの

| まとまり | 中身 |
| --- | --- |
| 入口 | `de-mode`（書き直して短くした）、SessionStart フック、承認モード、困りごとの対応表、`de-agent` |
| 要件と定義 | `requirements-grill`、`requirements-agreement`、`definition-grill` |
| 変更の安全 | `test-first-data`、`schema-diff`、`lineage-impact`、`cost-check`、`quality-watch` |
| 取り込みと運用 | `source-landing`、`ingest-patterns`、`pipeline-ops` |
| 保護、提供、配送 | `data-protection`、`data-consumption`、`data-delivery`、`modeling-conventions`、`deliverable-docs` |
| 障害とレビュー | `incident-triage`、`sql-unslop`、`sql-reviewer` エージェント |
| 原則 9 つ | `rerun-safely`、`contract-the-schema`、`backfill-on-purpose`、`price-the-scan`、`define-once`、`declare-the-grain`、`reconcile-the-count`、`expand-then-contract`、`state-the-freshness`。スキルからルールに変えた |
| プレイブック 6 本 | New model、Metric change、Schema change、Backfill、Incident、Cost issue |
| 試験 | 上のスキルの SQL、フック、dbt の試験と合成データ |

### 依存のために残したもの

| もの | 理由 |
| --- | --- |
| `grilling` | `requirements-grill` と `definition-grill` が、聞き取りの進め方をこれに任せている |
| `data-modeling-docs` | `GLOSSARY.md`、`METRICS.md`、決定記録の形式を持つ。`definition-grill` が呼ぶ |
| `setup-de-stack` | 承認モードとフックの設定を書く。モデルの割り当ては外した |
| Guided path | 要件から廃止までの 9 つの工程ゲート。`deliverable-docs` と `data-consumption` が、この番号を使う |
| Constrained environment | 権限や承認が客先にあるときの進め方。停止点の「承認者が利用者でない場合」の手順になる |

## 外したもの

| もの | 理由 |
| --- | --- |
| コード用のスキル（`architect`、`arena`、`interrogate`、`swarm`、`tdd`、`unslop`、`technical-writing`、`how`、`why`、`blast-radius`、`typescript-best-practices`、`statechart`、`thermos` の一式、PR 用など） | データの仕事に直接使わない。参照していた箇所は、その場の短い手順に置き換えた |
| コード用の原則（`laziness-protocol`、`model-the-domain`、`prove-it-works` など） | 同上。データ版の原則 9 つで足りる |
| コード用のプレイブック（Feature、Bug fix、Refactoring、Babysit、Shipping、Autopilot など） | 同上 |
| 役割ごとのモデル割り当て（`models.json`、reasoning effort） | 設定が多く、入口が分かりにくくなる。Claude Code の既定に任せる |
| プロジェクト独自のプレイブックの拡張機能と検査 | まだ使っている例が無い |
| 書籍パターンの対応表 | 書籍の目次に沿った表で、手順には要らない |
| カバレッジ表、リリース履歴、`evals/`、PR 監視と作業ツリーのスクリプト、生成ツール | dstack の開発用。検査は `tools/check.mjs` 1 本にした |
| 「覆った決定記録は消す」という規則 | 置き換えて残す運用に変えた。[0003](decisions/0003-supersede-decision-records.md) |

## Written for de-stack

de-stack で新しく書いたもの:

- ルール: `agreement-record`、`ai-data-access`、`change-plan`、`change-review`、`dbt-version`、`evidence-labels`、`human-review-depth`、`plan-review`、`rule-files`、`scheduled-refactoring`、`semantic-model-authority`、`source-of-truth`。`decision-records` は、抽出元の条件に新しい運用を足した。
- プレイブック: Change flow
- `templates/` の雛形。全体で使う 6 枚（プラン、受け入れ基準、プロダクトの 1 枚、決定記録、レビュー報告、その他のルール）と、プロジェクト用ルールの 7 枚
- 移したルールに足した文: `model-layers`（領域の境界、モデルは `select` だけ）、`rerun-safely`（同じパーティションに同時に書かない）、`expand-then-contract`（命名のためだけに列名を変えない）、`data-classification`（実在の個人情報を貼らない）
- `tools/check.mjs` と、その試験

## ルールを分けた方法

スキル本文の「守ること」の段落を、文を変えずに `rules/` へ移しました。スキルの章番号は変えていないので、「section 4」という参照はそのまま使えます。移した文で変えたのは、残していないスキルへの参照だけです。`de-mode`、`worker.md`、`setup-de-stack` は移したのではなく書き直しました。dstack が必ず止まっていた項目が残っていることは、`tests/approval-modes.test.mjs` が 1 項目ずつ確かめます。大事な文は `tests/rule-text.test.mjs` が固定しています。
