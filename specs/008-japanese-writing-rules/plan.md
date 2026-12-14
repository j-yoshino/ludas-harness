# Implementation Plan: 日本語で書く文章の表記規則

**Branch**: `008-japanese-writing-rules` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/008-japanese-writing-rules/spec.md`

## Summary

`common` の rules に、新しいファイル `common/japanese-writing.md`（`type: Rule`、`paths` なし）を足し、日本語で書くすべての文章に効く、長音と半角スペースの規則、その例外、「日本語のコメントも全ルートで許す」と「公式規約より優先する」を、1 か所にまとめる。`common/coding-style.md` の Comments 節にある、今の 1 項目は消す。この項目を指す文が 2 つあるので（`unreal/coding-style.md` と `csharp/coding-style.md`）、参照先を新しいファイルに直す。

新しい仕組みは作らない。`ludas-rules.mjs` は、ルートのディレクトリの `.md` を列挙するので、`common` に足したファイルは、全 8 ルートに届く。変えるのは、規則の本文、訳、`index.md`、`SOURCE.md`、版（0.8.0）、README、テストの期待値。

## Technical Context

**Language/Version**: Node.js（ES モジュール、標準モジュールのみ）、Markdown、JSON

**Primary Dependencies**: なし（`node --test`）。確認用に `claude plugin validate`

**Storage**: ファイル（rules の Markdown）

**Testing**: `npm test`（`node --test`、現在 562 テスト）、`node tools/rules-ja.mjs check`

**Target Platform**: Claude Code のプラグイン

**Project Type**: プラグイン（設定とスクリプト）

**Performance Goals**: N/A

**Constraints**:
- 公式規約の要約 7 件、`routes.json`、`common/coding-style.md` の先頭 2970 文字は、変えない（FR-012、SC-005）。
- 新しいファイルに `paths` を付けない（機能 003 の FR-010。常に読み込まれる）。
- `specs/001`〜`specs/007` は変えない。ECC の言及が無いことを保つ。
- 規則のファイルに、名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使った例を書かない。
- `description` は、ファイルと `index.md` で同じ文字列にする。

**Scale/Scope**: 新しい rules 1 ファイルと、その訳 1 ファイル、既存 3 ファイルの 1 文または 1 項目（`common/coding-style.md`、`unreal/coding-style.md`、`csharp/coding-style.md`）とその訳、`index.md`、`SOURCE.md`、8 ルート（全部が変わる）、テストの追加と直し。

## Constitution Check

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. 工程の順序 | 通過 | 要件定義（GitHub Issue 68）→ SDD（spec、clarify、plan）の順。次は tasks、実装は TDD、レビュー |
| II. 用語は GLOSSARY.md | 通過 | 「rules」「ルート」「公式規約」を、定義どおりに使う。新しい用語は足さない |
| III. テストファースト | 通過（tasks で守る） | 先にテストを書いて失敗させ（Red）、そのあとで rules を足す（Green） |
| IV. 仕様がすべての起点 | 通過 | 実装は `spec.md`、この plan、`tasks.md` に従う。完了後に `/speckit-converge` で突き合わせる |
| V. シンプルさ | 通過 | 新しい仕組みは作らない。ファイル 1 つを足し、重複を消す |

Post-Design の再確認: 設計で複雑さを足していない。違反なし。Complexity Tracking は空。

## Project Structure

### Documentation (this feature)

```text
specs/008-japanese-writing-rules/
├── plan.md
├── research.md          # Phase 0（食い違い、参照の洗い出し、影響するテスト）
├── data-model.md        # Phase 1（項目 JW1〜JW9 と、変えるファイル）
├── quickstart.md        # Phase 1（検証の手順）
├── contracts/
│   └── japanese-writing.md   # 新しいファイルの形と、本文の案
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks で作る
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json          # 版 0.8.0
└── rules/
    ├── index.md                        # common の節に 1 行
    ├── SOURCE.md                       # 3 行目の文を、実態に合わせる
    ├── common/japanese-writing.md      # 新規
    ├── common/coding-style.md          # Comments 節の 1 項目を消す
    ├── unreal/coding-style.md          # Comments の参照の 1 文を直す
    └── csharp/coding-style.md          # Comments の参照の 1 文を直す

docs/rules-ja/                          # 新規 1 件、変更 3 件（スタンプし直す）

tests/
├── okf-helpers.mjs                     # KEPT_FILES、ROUTE_FILES（COMMON を 2 つに）、CM6 の移動、項目 JW1〜JW9
├── japanese-writing.test.mjs           # 新規
├── imported-rules-common.test.mjs      # CM6 を新しいファイルへ
├── imported-rules-unreal.test.mjs      # 参照の確認
├── okf-bundle / okf-index / source-record / translation .test.mjs   # 数: 15（計 17）
└── manifest.test.mjs                   # 版 0.8.0、README

README.md                               # 0.8.0 の段落
```

**Structure Decision**: 既存のリポジトリの形のまま。`common/` に `Rule` のファイルを 1 つ足すだけで、導入の仕組みが、全ルートに届ける。

## Phase 0 / Phase 1

- Phase 0: [research.md](research.md)
- Phase 1: [data-model.md](data-model.md)、[contracts/japanese-writing.md](contracts/japanese-writing.md)、[quickstart.md](quickstart.md)

## Complexity Tracking

違反なし。空。
