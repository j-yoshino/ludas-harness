# Implementation Plan: Unreal のウィジェットの規則

**Branch**: `007-unreal-widgets` | **Date**: 2026-12-14 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/007-unreal-widgets/spec.md`

## Summary

`unreal` ルートの rules に、UMG ウィジェットの結び付けの規則を足す。置き場所は、既存の `rules/unreal/coding-style.md` に、新しい節 `## Widgets` を 1 つ足す（Issue 70 の `BindWidgetOptional` と、Issue 71 の `Transient` を、同じ節に続けて書く）。

新しい仕組みは作らない。既存のファイルの節を足すだけで、導入の仕組みは変わらない。変えるのは、規則の本文、その日本語訳、`description`（ファイルと `index.md`）、版（0.7.0）、README、テストの期待値。Issue 67（cpp の `virtual`）は範囲外（Clarifications）。

## Technical Context

**Language/Version**: Node.js（ES モジュール、標準モジュールのみ）、Markdown、JSON

**Primary Dependencies**: なし（`node --test`）。確認用に `claude plugin validate`

**Storage**: ファイル（rules の Markdown）

**Testing**: `npm test`（`node --test`、現在 545 テスト）、`node tools/rules-ja.mjs check`

**Target Platform**: Claude Code のプラグイン

**Project Type**: プラグイン（設定とスクリプト）

**Performance Goals**: N/A

**Constraints**:
- 公式規約の要約 7 件、`routes.json`、`cpp/coding-style.md` を含む、ほかの `coding-style.md` は、変えない（FR-010、SC-003）。
- `unreal/coding-style.md` の `paths` は、変えない（FR-007）。
- `specs/001`〜`specs/006` は変えない。ECC の言及が無いことを保つ。
- 例のコードに、名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使わない（FR-006）。
- `description` は、`unreal/coding-style.md` と `rules/index.md` で同じ文字列にする。

**Scale/Scope**: 既存の rules 1 ファイルに 1 節、その訳 1 ファイル、`index.md` の 1 行、8 ルート（`unreal` だけが変わる）、テストの追加と直し。

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. 工程の順序 | 通過 | 要件定義（GitHub Issue 70・71）→ SDD（spec、clarify、plan）の順で進めた。次は tasks、実装は TDD、レビュー |
| II. 用語は GLOSSARY.md | 通過 | 「rules」「ルート」「公式規約」を、定義どおりに使う。新しい用語は足さない |
| III. テストファースト | 通過（tasks で守る） | 先にテストを書いて失敗させ（Red）、そのあとで rules を足す（Green） |
| IV. 仕様がすべての起点 | 通過 | 実装は `spec.md`、この plan、`tasks.md` に従う。完了後に `/speckit-converge` で突き合わせる |
| V. シンプルさ | 通過 | 新しい仕組みは作らない。既存のファイルに節を足すだけ |

Post-Design の再確認: 設計（data-model、contracts）で複雑さを足していない。違反なし。Complexity Tracking は空。

## Project Structure

### Documentation (this feature)

```text
specs/007-unreal-widgets/
├── plan.md
├── research.md          # Phase 0（食い違いの洗い出し、節の位置、影響するテスト）
├── data-model.md        # Phase 1（項目 W1〜W10 と、変えるファイル）
├── quickstart.md        # Phase 1（検証の手順）
├── contracts/
│   └── widgets.md       # 新しい節の本文の案
├── checklists/
│   └── requirements.md
└── tasks.md             # /speckit-tasks で作る
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json     # 版 0.7.0
└── rules/
    ├── index.md                   # unreal/coding-style.md の description を直す
    └── unreal/coding-style.md     # 節 Widgets を足し、description を直す

docs/rules-ja/unreal/coding-style.md   # 訳（節を足し、スタンプし直す）

tests/
├── okf-helpers.mjs                # 見出しの一覧、項目 W1〜W10 を足す
├── added-rules-unreal.test.mjs    # 新しい項目の検査
├── (description の期待値を持つテスト) # research.md §4 で洗い出す
└── manifest.test.mjs              # 版 0.7.0、README

README.md                          # 0.7.0 の段落
```

**Structure Decision**: 既存のリポジトリの形のまま。`unreal/coding-style.md` に節を 1 つ足すだけ。

## Phase 0 / Phase 1

- Phase 0: [research.md](research.md)
- Phase 1: [data-model.md](data-model.md)、[contracts/widgets.md](contracts/widgets.md)、[quickstart.md](quickstart.md)

## Complexity Tracking

違反なし。空。
