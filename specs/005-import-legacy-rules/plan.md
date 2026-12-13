# Implementation Plan: 旧 rules の取り込み

**Branch**: `005-import-legacy-rules` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/005-import-legacy-rules/spec.md`

## Summary

旧 rules（リポジトリ直下の `rules/`、未追跡）のうち、現行の rules に無い規則を、現行の 5 つの `coding-style.md`（共通、C++、C#、Unreal。Rust と Go は変更なし）に、節として足す。共通にはコメントの規則、インクルード順、宣言順、ローカル変数を。C++ には初期化、列挙体、引数の渡し方、インクルード、クラスの並びと `protected` を。C# には using の順序と `protected` を。Unreal には、メモリ管理、コンテナと文字列、ヘッダー、生成、引数、整数型、ローカル変数の例外を足す。

新しい仕組みは作らない。機能 004 と同じで、既存のファイルに節を足すだけで、導入の仕組みが届ける。変えるのは、rules の内容、テスト、文書、版（0.5.0）である。公式規約との食い違いは research R1 に、ユーザーの決定とともに記録した。

## Technical Context

**Language/Version**: Node.js（ES モジュール、標準モジュールのみ）、Markdown、JSON

**Primary Dependencies**: なし（`node --test`）。確認用に `claude plugin validate`

**Storage**: ファイル（rules の Markdown、導入先の `.manifest.json`）

**Testing**: `npm test`（`node --test`、現在 420 テスト）、`node tools/rules-ja.mjs check`

**Target Platform**: Claude Code のプラグイン

**Project Type**: プラグイン（設定とスクリプト）

**Performance Goals**: N/A

**Constraints**:
- rules のフロントマターは、003 の固定の形で書く。
- 既存の節（機能 004 で足した節を含む）と、公式規約の要約の本文は、変えない（FR-009）。
- `specs/001`〜`specs/004` は変えない（FR-014）。ECC の言及が無いことを保つ。
- `routes.json`、`ludas-rules.mjs`、`tools/rules-ja.mjs` は変えない（FR-015）。
- 規則のファイルに、名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使った例を書かない（FR-006、SC-008）。

**Scale/Scope**: 4 ファイルの rules の変更（common、cpp、csharp、unreal）、4 ファイルの訳、8 ルート、テストの追加と直し

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. 工程の順序 | 通過 | 要件定義（`grill-with-docs`）→ SDD（spec、clarify、plan）の順で進めた。次は tasks、実装は TDD、レビュー |
| II. 用語は GLOSSARY.md | 通過 | 「rules」「ルート」「公式規約」「対象プロジェクト」を、定義どおりに使う。新しい用語は足さない |
| III. テストファースト | 通過（tasks で守る） | tasks は、先にテストを書いて失敗させ（Red）、そのあとで rules を足す（Green）の順にする |
| IV. 仕様がすべての起点 | 通過 | 実装は `spec.md`、この plan、`tasks.md` に従う。完了後に `/speckit-converge` で突き合わせる |
| V. シンプルさ | 通過 | 新しい仕組みは作らない。節を足すだけ。優先を示す仕組みも作らない（1 行の文で書く） |

Post-Design の再確認: 設計（data-model、contracts）で複雑さを足していない。違反なし。Complexity Tracking は空。

## Project Structure

### Documentation (this feature)

```text
specs/005-import-legacy-rules/
├── plan.md              # このファイル
├── research.md          # Phase 0（食い違いの洗い出しと決定、置き場所）
├── data-model.md        # Phase 1（項目の置き場所と検査の語）
├── quickstart.md        # Phase 1（検証の手順）
├── contracts/
│   └── rules-additions.md   # 追加する rules の形
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks で作る
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json     # 版 0.5.0
└── rules/
    ├── index.md                   # description を反映
    ├── common/coding-style.md     # 節を足す
    ├── cpp/coding-style.md        # 節を足す
    ├── csharp/coding-style.md     # 節を足す
    └── unreal/coding-style.md     # 節を足す

docs/rules-ja/common|cpp|csharp|unreal/coding-style.md   # 訳を更新し、スタンプ

tests/
├── okf-helpers.mjs                # CODING_STYLE_HEADINGS を直す。ADDED_ITEMS_005 を足す
├── imported-rules-common.test.mjs # 新規
├── imported-rules-lang.test.mjs   # 新規（C++、C#）
├── imported-rules-unreal.test.mjs # 新規
├── manifest.test.mjs              # 0.5.0
└── （ほか、description と見出しに触れるテストを直す）

README.md                          # 0.5.0 の段落
```

**Structure Decision**: 既存のリポジトリの形のまま。ファイルを足さず、節を足すだけで、導入の仕組みが届ける。

## Phase 0 / Phase 1

- Phase 0: [research.md](research.md)（食い違い、置き場所、追加の方法）
- Phase 1: [data-model.md](data-model.md)、[contracts/rules-additions.md](contracts/rules-additions.md)、[quickstart.md](quickstart.md)

## Complexity Tracking

違反なし。空。
