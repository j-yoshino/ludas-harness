# Data Model: ECC 由来の rules の廃止と、rules の OKF 化

## 1. rules バンドル（`plugins/ludas-harness/rules/`）

OKF v0.3 のバンドル。バンドルルートは `rules/`。

```text
rules/
├── index.md                       # バンドルルート。okf_version を持つ。配布しない
├── SOURCE.md                      # 出どころ記録。コンセプトではない（type なし）。配布しない
├── common/coding-style.md         # type: Rule
├── cpp/coding-style.md            # type: Rule
├── cpp/core-guidelines.md         # type: Guideline Summary
├── csharp/coding-style.md         # type: Rule
├── csharp/ms-coding-conventions.md  # type: Guideline Summary
├── csharp/ms-identifier-names.md  # type: Guideline Summary
├── go/coding-style.md             # type: Rule
├── go/google-style.md             # type: Guideline Summary
├── rust/coding-style.md           # type: Rule
├── rust/api-guidelines-naming.md  # type: Guideline Summary
├── unity/unity-style.md           # type: Guideline Summary
└── unreal/epic-coding-standard.md # type: Guideline Summary
```

コンセプトは 12 ファイル。`index.md` は予約名、`SOURCE.md` は `type` を持たないので、OKF の規則（§3.1、§3.2）により、どちらもコンセプトではない。

## 2. ルールファイルのフロントマター

| キー | 型 | 必須 | 内容 |
|------|----|------|------|
| `type` | 文字列 | 必須 | `Rule`（ユーザー自身の規則）または `Guideline Summary`（公式規約の要約） |
| `description` | 文字列 | 必須 | 英語、1 行。そのファイルの範囲を表す |
| `paths` | 文字列のリスト | 既存のとおり | Claude Code が読む。`common/coding-style.md` は持たない（常に読み込む）。新しく足さない |
| `sources` | リスト | `Guideline Summary` のみ必須 | 下の 3 を参照 |

- 付けないキー: `generated`、`verified`、`stale_after`、`status`、`tags`、`title`、`resource`（FR-011）。
- キーの並びは、`type`、`description`、`paths`、`sources` の順。

## 3. `sources` のエントリ（`Guideline Summary` のみ）

| キー | 内容 |
|------|------|
| `resource` | 出典の URL。本文の `> **Source**:` の URL と同じでなければならない |
| `title` | 出典の名前（`SOURCE.md` の表の「出典」と同じ） |
| `x-ludas-license` | 出典のライセンスの表記。本文の `> **License**:` の行に含まれる語句で、`SOURCE.md` の表の「ライセンス」と食い違わない（contracts の制約 5） |

エントリは 1 つだけ。

## 4. バンドルルートの `index.md`

| 要素 | 内容 |
|------|------|
| フロントマター | `okf_version: "0.3"`、`title`、`description`。`license` は付けない（R10） |
| 本文 | ディレクトリごとの見出し（`# common`、`# cpp` など）と、各ファイルへのリンクと説明（`description` と同じ文）の箇条書き |

本文の一覧は、残る 12 ファイルと過不足なく対応する。

## 5. 状態の変化（削除と更新）

| 対象 | 変更前 | 変更後 |
|------|--------|--------|
| ECC 由来のファイル（21） | 存在 | 削除 |
| `coding-style.md`（5） | ECC の文 + ユーザー自身の規則 | ユーザー自身の規則だけ + OKF のフロントマター |
| 公式規約の要約（7） | `paths:` だけのフロントマター | `type`、`description`、`paths`、`sources` |
| `SOURCE.md` | ECC の記録 + 公式規約の記録 | 公式規約の記録 + 見直しの手順 |
| 訳（33） | 33 ファイル | 12 ファイル（21 削除、12 は再スタンプ） |
| プラグインの版 | 0.2.1 | 0.3.0 |

## 6. 導入記録（既存、変更なし）

形式は変えない（`schemaVersion` も同じ）。`files` のキーが、新しい 12 ファイルのうち、そのルートに入るものだけになる。
