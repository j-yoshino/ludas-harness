# Data Model: 009

## 日本語訳（プラグイン側）

- 場所: `plugins/ludas-harness/rules-ja/<セット>/<ファイル>.md`
- 1 行目: `<!-- source: rules/<セット>/<ファイル>.md · source-sha256: <英語版の指紋> -->`
- 2 行目: 注記「英語の rules が正で、これは参考訳です。」
- 対応: `plugins/ludas-harness/rules/<セット>/<ファイル>.md` と 1 対 1（`SOURCE.md` と `index.md` は対象外。15 ファイル）

## 導入先の訳（TranslationFile）

- 場所: `<project>/docs/ludas-rules-ja/<セット>/<ファイル>.md`
- 内容: プラグインの訳と同じ（FR-019）
- ルートに入るもの: `route.ruleSets` の各セットにある訳（`common` を含む）

## 訳の導入記録（TranslationManifest）

- 場所: `<project>/docs/ludas-rules-ja/.manifest.json`

| 項目 | 型 | 説明 |
|------|----|------|
| `schemaVersion` | 数 | 1（rules の導入記録と同じ） |
| `harnessVersion` | 文字列 | 導入したときのプラグインの版 |
| `route` | 文字列 | 導入したときのルート |
| `files` | 連想配列 | `<セット>/<ファイル>.md` → 導入時の内容の指紋（改行を LF にそろえた SHA-256） |

- キーは `isSafeRuleKey` を満たすものだけを読む。満たさない、ない、壊れている、`schemaVersion` が違うときは、記録なし（null）として扱う。
- 状態: 「訳は導入済み」＝記録が読めること。取り除いて訳が 0 件になったとき、記録も、空になった `docs/ludas-rules-ja/` も取り除く（`docs/` 自体は残す）。

## 計画の項目（既存の ActionPlan を、訳にも使う）

| action | 条件 |
|--------|------|
| `add` | 導入先にない |
| `update` | 記録と同じ内容で、プラグインの訳が新しい |
| `noop` | 記録と同じ内容で、プラグインの訳も同じ |
| `keep-modified` | 利用者が変更した、記録がない、またはファイルでない |
| `remove` | 前のルートにだけあり、変更していない。または、`--translations` なしで、変更していない |

## 状態遷移（訳）

```text
なし ──(--translations)──▶ 導入済み(route R)
導入済み(R) ──(--translations, 同じ R)──▶ 更新（変更なしの訳だけ）
導入済み(R) ──(--translations, 別の R')──▶ 差分の add/update、前のルートだけの訳は remove（承認つき）
導入済み(R) ──(--translations なし)──▶ 変更なしの訳を remove（承認つき）。残りがなければ記録も取り除く
```
