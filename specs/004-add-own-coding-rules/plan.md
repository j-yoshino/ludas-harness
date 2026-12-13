# Implementation Plan: 独自のコーディング規則の追加

**Branch**: `004-add-own-coding-rules` | **Date**: 2026-12-13 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/004-add-own-coding-rules/spec.md`

## Summary

独自のコーディング規則 14 項目を、rules に足す。言語に依存しない 5 項目は `common/coding-style.md`、C++ と C# の 7 項目ずつは各言語の `coding-style.md`、条件式の改行（演算子は行頭）は C# と Rust の `coding-style.md`、Unreal Engine 固有の 1 項目（と、`Algo::`）は、新しい `unreal/coding-style.md` に置く。公式規約の要約 7 ファイルは変えない。追加する項目と要約の食い違い 4 件は、ユーザーが決めた（research R1）: 演算子は行頭（C# と Rust だけに規則を置く）、Go のレシーバー名は略語でよい、`import` などは空行の対象外、`Algo::` は Unreal だけ。

新しい仕組みは作らない。導入の仕組み（ルートごとの集合）は、ファイルを足すだけで届く。変えるのは、rules の内容、テスト、文書、版（0.4.0）である。調査の結果は [research.md](research.md)。

## Technical Context

**Language/Version**: Node.js（ES モジュール、標準モジュールのみ）、Markdown、JSON

**Primary Dependencies**: なし（`node --test`）。確認用に `claude plugin validate`

**Storage**: ファイル（rules の Markdown、導入先の `.manifest.json`）

**Testing**: `npm test`（`node --test`、現在 355 テスト）、`node tools/rules-ja.mjs check`

**Target Platform**: Claude Code のプラグイン

**Project Type**: プラグイン（設定とスクリプト）

**Performance Goals**: N/A

**Constraints**:
- rules のフロントマターは、003 の固定の形で書く（YAML が壊れると `paths` が黙って効かなくなる）。
- 既存の節と、公式規約の要約の本文は、変えない（FR-008、FR-009）。
- `specs/001`・`specs/002`・`specs/003` は変えない（FR-017）。ECC の言及が無いことを保つ。
- `routes.json`、`ludas-rules.mjs`、`tools/rules-ja.mjs` は変えない。

**Scale/Scope**: 5 ファイルの rules の変更と新規、5 ファイルの訳、8 ルート、テストの書き換えと追加

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. 工程の順序 | 通過 | 要件定義（`grill-with-docs`）→ SDD（spec、clarify、plan）の順で進めた。次は tasks、実装は TDD、レビュー |
| II. 用語は GLOSSARY.md | 通過 | 「rules」「ルート」「公式規約」「対象プロジェクト」を、定義どおりに使う。新しい用語は足さない |
| III. テストファースト | 通過（tasks で守る） | tasks は、先にテストを書いて失敗させ（Red）、そのあとで rules を足す（Green）の順にする |
| IV. 仕様がすべての起点 | 通過 | 実装は `spec.md`、この plan、`tasks.md` に従う。完了後に `/speckit-converge` で突き合わせる |
| V. シンプルさ | 通過 | 新しい仕組みは作らない（R5）。YAML ライブラリを足さない。食い違いの優先を示す仕組みも作らない（公式規約を採用した分は、規則を取り下げた） |

Post-Design の再確認: 設計（data-model、contracts）で複雑さを足していない。違反なし。Complexity Tracking は空。

## Project Structure

### Documentation (this feature)

```text
specs/004-add-own-coding-rules/
├── plan.md              # このファイル
├── research.md          # Phase 0（食い違いの洗い出しと決定）
├── data-model.md        # Phase 1（14 項目の置き場所と検査の語）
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
├── .claude-plugin/plugin.json     # 版 0.4.0
└── rules/
    ├── index.md                   # 13 ファイルを反映
    ├── common/coding-style.md     # 節を足す
    ├── cpp/coding-style.md        # 節を足す
    ├── csharp/coding-style.md     # 節を足す
    ├── rust/coding-style.md       # 節を足す
    └── unreal/coding-style.md     # 新規

docs/rules-ja/
├── common/coding-style.md  ┐
├── cpp/coding-style.md     │ 訳を更新し、スタンプ
├── csharp/coding-style.md  │
├── rust/coding-style.md    │
└── unreal/coding-style.md  ┘ 新規

tests/
├── okf-helpers.mjs          # KEPT_FILES に新しいファイルを足す。ルートごとの表を直す
├── coding-style-trim.test.mjs   # 全文の固定を、「元の本文が先頭にある」に直す
├── added-rules.test.mjs     # 新規。14 項目が決めたファイルにあることを確かめる
└── （ほか、件数に触れるテストを 13 に直す）

README.md                    # 0.4.0 の段落
```

**Structure Decision**: 既存のリポジトリの形のまま。ファイルを足すだけで、導入の仕組みが届ける。

## Phase 0 / Phase 1

- Phase 0: [research.md](research.md)（食い違い、Go の仕様、置き場所、追加の方法、導入の仕組み）
- Phase 1: [data-model.md](data-model.md)、[contracts/rules-additions.md](contracts/rules-additions.md)、[quickstart.md](quickstart.md)

## Complexity Tracking

違反なし。空。
