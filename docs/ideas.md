# 取り込んだ考え方と、取り込まなかったもの

ほかのリポジトリや準備で得た考え方のうち、どれを de-stack に入れたかの一覧です。入れたのは**考え方と型だけ**です。案件の情報、顧客の名前、公開していない教材やテンプレートの本文は入れていません。非公開の出どころは、中身が分かる呼び名で書いています。

## 取り込んだもの

| 考え方 | 出どころ | 置いた場所 | 理由 |
| --- | --- | --- | --- |
| 知識の種類ごとに正本を 1 か所に決める。人が決める知識は Git の OKF、計算と技術定義は dbt | 知識管理の設計メモ（非公開） | [source-of-truth](../plugins/de-stack/rules/source-of-truth.md) | 正本が 2 つあると、どちらが正しいかを毎回調べることになる |
| カタログは配信するだけの層。書き戻さない | 同上 | [source-of-truth](../plugins/de-stack/rules/source-of-truth.md) | 両方向に同期すると、消えたり古い内容に戻ったりする |
| チケットは流れ、ファイルは蓄積 | 同上 | [source-of-truth](../plugins/de-stack/rules/source-of-truth.md) | チケットに書いた決定は、後から見つからない |
| Git を使わない人には読める媒体で見せ、合意の記録は Git に残す。見せた版を固定する | 同上 | [agreement-record](../plugins/de-stack/rules/agreement-record.md) | 何に合意したかが、後で必ず問題になる |
| 社内の確認と、依頼者の合意を別の印にする | 同上 | [agreement-record](../plugins/de-stack/rules/agreement-record.md) | 混ぜると、社内確認だけのものが合意済みに見える |
| 補助ツールは、形を固定せず差し替えられるようにする | 同上 | [agreement-record](../plugins/de-stack/rules/agreement-record.md) の「媒体は何でもよい」、[source-of-truth](../plugins/de-stack/rules/source-of-truth.md) の「カタログが止まっても続く」 | 道具の都合で、手順まで変わるのを防ぐ。ツール自体は入れていない |
| 新しいプロジェクトは dbt v2 で始める。v1 との違い | データ基盤テンプレートのリポジトリ（非公開）での移行。事実は dbt の公式文書で確認 | [dbt-version](../plugins/de-stack/rules/dbt-version.md) | v1 で始めると、すぐ移行が要る |
| AI が読む経路は、質問した人の権限で動かす | 同上 | [ai-data-access](../plugins/de-stack/rules/ai-data-access.md) | 共用の権限だと、見えてはいけない行が見える |
| 権限は 1 つの場所だけで管理する | 同上（dstack にも同じ規則がある） | [infrastructure-in-code](../plugins/de-stack/rules/infrastructure-in-code.md) | 2 か所で管理すると、互いに打ち消す |
| 指標の正本と用語集を分け、参照は用語集から指標への一方向にする | [ai-ready-lakehouse](https://github.com/tunotuki/ai-ready-lakehouse) の[検証](https://github.com/tunotuki/ai-ready-lakehouse/blob/main/docs/design/v2-ontology-reflection.md) | [semantic-model-authority](../plugins/de-stack/rules/semantic-model-authority.md) | 用語集に書いた計算式は守られず、ずれていく |
| 関係の種類は少数に固定する。専用の基盤は、必要な質問が出てから | 同上 | [semantic-model-authority](../plugins/de-stack/rules/semantic-model-authority.md) | 数百件の関係なら、ファイルで足りる |
| プロンプトの禁止は権限の代わりにならない。接続で止める | 同上 | [ai-data-access](../plugins/de-stack/rules/ai-data-access.md) | 文面の禁止は、すり抜ける |
| 見えることと、読めることを分ける | 同上 | [ai-data-access](../plugins/de-stack/rules/ai-data-access.md) | 列を隠すと、AI が無い列を想像で補う |
| 「答えてはいけない質問」と目印の値で試験する | 同上 | [ai-data-access](../plugins/de-stack/rules/ai-data-access.md) | 正しく答える試験だけでは、漏れに気づかない |
| 集めた原本は変えない。要約を根拠にしない。1 つの調査に 1 つのノート | 個人の知識ベースの運用（非公開） | [evidence-labels](../plugins/de-stack/rules/evidence-labels.md) | 要約の要約で、誤りが増える |
| 事実、推測、未検証を分けて書く | 同上 | [evidence-labels](../plugins/de-stack/rules/evidence-labels.md) | 読んだ人が、確かさを判断できる |
| 1 ファイル 1 トピックのルール、プラン、P0〜P2 のレビュー、置き換えて残す決定記録 | データ版のルールと雛形の提案（非公開） | [rule-files](../plugins/de-stack/rules/rule-files.md)、[change-plan](../plugins/de-stack/rules/change-plan.md)、[change-review](../plugins/de-stack/rules/change-review.md)、[decision-records](../plugins/de-stack/rules/decision-records.md)、[雛形](../plugins/de-stack/templates) | 決めたことと、合否の基準が残る |
| 開発の 8 段階 | 書籍の考え方を要約したもの。本文は使っていない | [change-flow](../plugins/de-stack/skills/de-mode/playbooks/change-flow.md) | プランとレビューに手をかけるほうが、作り直しより安い |

## 取り込まなかったもの

| 候補 | 理由 |
| --- | --- |
| 特定のカタログ製品への公開コマンドと、項目の対応表 | 製品がプレビューや alpha で、変わりやすい。製品を選んでから、プロジェクト側に書く |
| 知識管理の補助ツール本体 | de-stack は手順とルールのセットで、ツールを配らない |
| 設計書の下書き、未決事項の一覧 | 案件の情報を含む |
| 設定ファイルから基盤全体を作る仕組み | 公開していないテンプレートの中身。de-stack は既存の dbt プロジェクトに足して使うもので、目的も違う |
| 権限設計、データ分類、コスト管理などの設計書テンプレートと記入例 | 公開していないテンプレートの中身。de-stack には、抽出元の公開済みのルールだけがある |
| 雛形の記入例、判断の目安の数値、倉庫で検証した基準ごとの SQL | 公開しないと決めた。ここに置くのは空の雛形だけ（抽出元で公開済みの検査と実行例は、そのまま残す）。雛形に数字が入ると、記入欄 `{{…}}` やコメントの中でも `tests/templates.test.mjs` が落ちる。言葉で書いた数（three days、三日）は見つけられないので、レビューで見る |
| MCP サーバー、意味層の実装、評価用の質問集 | 動く見本は [ai-ready-lakehouse](https://github.com/tunotuki/ai-ready-lakehouse) にある。写すと 2 か所の保守になる |
| オントロジー専用の基盤やグラフデータベース | 検証の結論が「今は要らない」だった |
| 知識ベースの自動点検、ニュースや統計の蓄積 | 個人の運用で、データ基盤の仕事に要らない |
| 段階ごとの時間配分の数値 | 仕事の大きさで変わる。数値にすると、守ること自体が目的になる |
| dstack の書籍パターン対応表 | 書籍の目次に沿った表で、手順には要らない |
