---
type: Decision Record
title: "決定記録は消さず、置き換え先を書いて残す"
description: "OKF v0.3 の deprecated と superseded_by で、覆った決定をたどれるようにする"
tags: [documentation]
status: stable
generated: { by: "coder (Hermes)", at: "2027-01-02T00:00:00+09:00" }
verified: { by: "human:tunotuki", at: "2027-01-02T08:32:31+09:00" }
---

# 背景

抽出元には「覆った記録は消す。Git に残る」という規則がありました。消すと、古い記録への参照が切れ、なぜ変えたかを Git の履歴から探すことになります。

# 選択肢

| 案 | 良い点 | 困る点 |
| --- | --- | --- |
| 残して、置き換え先を書く（採用） | 経緯をたどれる。参照が切れない | 古い記録が増える |
| 消す | 有効なものだけが見える | 経緯が見えない |
| 1 つのファイルを書き換え続ける | ファイルが増えない | いつ、何が変わったかが分からない |

# 決定

`status: deprecated` と `superseded_by` を付けて残す。形式は OKF v0.3 に合わせる。

# 帰結

- 有効な記録だけを読みたいときは、`status: stable` で絞る。
- 守られているかの確かめ方: `tools/check.mjs` が、番号の重複、状態の値、置き換え先の有無、循環を見る。

# 見直す条件

OKF の版が上がり、状態の決まりが変わったとき。
