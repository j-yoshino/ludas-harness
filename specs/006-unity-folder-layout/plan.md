# Implementation Plan: Unity ルートのフォルダ構成の規則

**Branch**: `006-unity-folder-layout` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/006-unity-folder-layout/spec.md`

## Summary

Unity ルート（`unity` = common + csharp + unity）の rules に、プロジェクトのフォルダ構成の決まりを足す。置き場所は、新しい独自規則のファイル 1 つ（`rules/unity/folder-layout.md`、種別 `Rule`、`paths` は `Assets/**`）。内容は、6 つの節: 制作物と取り込んだものの分け方（`Assets/@<ProjectName>/`）、種類別フォルダ 14 種、`Scripts` の `Core` と `Presentation`、機能名のフォルダの決め方、画面ごとの番号、名前空間。

新しい仕組みは作らない。ファイルを足すだけで、`ludas-rules.mjs` が、ルートのディレクトリの `.md` を列挙して、`unity` のルートに届ける。変えるのは、rules の内容、日本語訳、テスト、文書、版（0.6.0）である。公式規約との食い違いは、名前空間の先頭の 1 点だけ（research R1 の E1）で、ユーザーが決めた。

## Technical Context

**Language/Version**: Node.js（ES モジュール、標準モジュールのみ）、Markdown、JSON

**Primary Dependencies**: なし（`node --test`）。確認用に `claude plugin validate`

**Storage**: ファイル（rules の Markdown、導入先の `.manifest.json`）

**Testing**: `npm test`（`node --test`、現在 511 テスト）、`node tools/rules-ja.mjs check`

**Target Platform**: Claude Code のプラグイン

**Project Type**: プラグイン（設定とスクリプト）

**Performance Goals**: N/A

**Constraints**:
- rules のフロントマターは、003 の固定の形で書く。
- 公式規約の要約 7 件と、既存の `coding-style.md` の本文は、変えない（FR-014、SC-004）。
- `specs/001`〜`specs/005` は変えない（FR-017）。ECC の言及が無いことを保つ。
- `routes.json`、`ludas-rules.mjs`、`tools/rules-ja.mjs`、`skills/setup`、`config/deny.json` は変えない（FR-002、FR-018）。
- 規則のファイルに、名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使った例を書かない（機能 005 から続く）。

**Scale/Scope**: 新しい rules 1 ファイルと、その訳 1 ファイル、`index.md` と `SOURCE.md` の 1 か所ずつ、8 ルート（`unity` だけが変わる）、テストの追加と直し

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. 工程の順序 | 通過 | 要件定義（GitHub Issue 65・66）→ SDD（spec、clarify、plan）の順で進めた。次は tasks、実装は TDD、レビュー |
| II. 用語は GLOSSARY.md | 通過 | 「rules」「ルート」「公式規約」「対象プロジェクト」を、定義どおりに使う。新しい用語は足さない（「種類別フォルダ」などは、規則の中身の語で、このハーネスの用語ではない） |
| III. テストファースト | 通過（tasks で守る） | tasks は、先にテストを書いて失敗させ（Red）、そのあとで rules を足す（Green）の順にする |
| IV. 仕様がすべての起点 | 通過 | 実装は `spec.md`、この plan、`tasks.md` に従う。完了後に `/speckit-converge` で突き合わせる |
| V. シンプルさ | 通過 | 新しい仕組みは作らない。ファイル 1 つを足すだけ。setup の変更は、範囲外にした |

Post-Design の再確認: 設計（data-model、contracts）で複雑さを足していない。違反なし。Complexity Tracking は空。

## Project Structure

### Documentation (this feature)

```text
specs/006-unity-folder-layout/
├── plan.md              # このファイル
├── research.md          # Phase 0（食い違いの洗い出しと決定、置き場所、穴）
├── data-model.md        # Phase 1（項目 FL1〜FL19 と、変えるファイル）
├── quickstart.md        # Phase 1（検証の手順）
├── contracts/
│   └── folder-layout.md # 新しい規則のファイルの形と、本文の案
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks で作る
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json     # 版 0.6.0
└── rules/
    ├── index.md                   # unity の節に 1 行
    ├── SOURCE.md                  # 3 行目の文を、実態に合わせる
    └── unity/folder-layout.md     # 新規

docs/rules-ja/unity/folder-layout.md   # 新規（訳。スタンプ）

tests/
├── okf-helpers.mjs                # KEPT_FILES、ROUTE_FILES、見出しと項目を足す
├── unity-folder-layout.test.mjs   # 新規
├── okf-bundle.test.mjs            # 数: 14
├── okf-index.test.mjs             # 数: 14
├── source-record.test.mjs         # 数: 14、計 16
├── translation.test.mjs           # 数: 14
└── manifest.test.mjs              # 版 0.6.0、README

README.md                          # 0.6.0 の段落、機能の一覧
```

**Structure Decision**: 既存のリポジトリの形のまま。`unity/` に、`Rule` のファイルを 1 つ足すだけで、導入の仕組みが `unity` のルートに届ける。

## Phase 0 / Phase 1

- Phase 0: [research.md](research.md)（食い違い、ファイルの名前と `paths`、導入の仕組みへの影響、数が変わるテスト、setup、仕様の穴）
- Phase 1: [data-model.md](data-model.md)、[contracts/folder-layout.md](contracts/folder-layout.md)、[quickstart.md](quickstart.md)

## Complexity Tracking

違反なし。空。
