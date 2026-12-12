# Implementation Plan: ECC 由来の rules の廃止と、rules の OKF 化

**Branch**: `003-drop-ecc-adopt-okf` | **Date**: 2026-12-12 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `/specs/003-drop-ecc-adopt-okf/spec.md`

## Summary

ECC 由来の rules 21 ファイルを削除し、5 つの `coding-style.md` から ECC の文を除いてユーザー自身の規則だけを残す。残る 12 ファイルに OKF v0.3 のフロントマター（`type`、`description`、要約には `sources`）を付け、`rules/` 直下に `index.md` を置いて、バンドルにする。ECC の記録（`SOURCE.md` の ECC の節、MIT 表記、更新の手順）を削除し、日本語訳を 12 ファイルに減らして再スタンプし、プラグインを 0.3.0 に上げる。

新しい仕組みは作らない。導入の仕組み（ルートごとの集合、削除候補の提示、変更した rules の保持）は、そのまま使う。変えるのは、rules の内容、テスト、`tools/rules-ja.mjs` の除外、文書、版である。調査の結果は [research.md](research.md)。

## Technical Context

**Language/Version**: Node.js（ES モジュール、標準モジュールのみ。外部パッケージなし）、Markdown、JSON

**Primary Dependencies**: なし（`node --test`）。確認用に `claude plugin validate`

**Storage**: ファイル（rules の Markdown、導入先の `.manifest.json`）

**Testing**: `npm test`（`node --test`、現在 247 テスト）、`node tools/rules-ja.mjs check`

**Target Platform**: Claude Code のプラグイン（Windows と他の OS の開発者のマシン）

**Project Type**: プラグイン（設定とスクリプト）。ライブラリ・CLI の `ludas-rules.mjs` を含む

**Performance Goals**: N/A

**Constraints**:
- rules のフロントマターは、固定の形で書く（YAML が壊れると `paths` が黙って効かなくなる。research R1、R6）。
- 公式規約の要約の内容は変えない（spec の Assumptions）。
- `specs/001`、`specs/002`、`docs/adr/`、`GLOSSARY.md` は、ECC の確認の対象外（FR-004、FR-020）。

**Scale/Scope**: 12 ファイルの rules、12 ファイルの訳、8 ルート、テスト数十件の書き換え

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. 工程の順序 | 通過 | 要件定義（`grill-with-docs`）→ DDD（用語集・ADR）→ SDD（spec、clarify、plan）の順で進めた。次は tasks、実装は TDD、レビュー |
| II. 用語は GLOSSARY.md | 通過 | 「rules」「出どころ記録」「OKF」を、機能の前に更新済み。plan も同じ用語を使う |
| III. テストファースト | 通過（tasks で守る） | tasks は、先にテストを書き換えて失敗させ（Red）、そのあとで rules を削除・書き換え（Green）の順にする |
| IV. 仕様がすべての起点 | 通過 | 実装は `spec.md`、この plan、`tasks.md` に従う。完了後に `/speckit-converge` で突き合わせる |
| V. シンプルさ | 通過 | 新しい除外の仕組みは作らない（R4）。YAML ライブラリを足さない（R6）。更新の仕組みも、既存のものを使う（R9） |

Post-Design の再確認: 設計（data-model、contracts）で複雑さを足していない。違反なし。Complexity Tracking は空。

## Project Structure

### Documentation (this feature)

```text
specs/003-drop-ecc-adopt-okf/
├── plan.md              # このファイル
├── research.md          # Phase 0
├── data-model.md        # Phase 1
├── quickstart.md        # Phase 1
├── contracts/
│   └── okf-rules-bundle.md   # Phase 1（フロントマター、index.md、配布の表）
├── checklists/
│   └── requirements.md
└── tasks.md             # Phase 2（/speckit-tasks）
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json     # version 0.2.1 → 0.3.0
├── config/routes.json             # 変更なし（ruleSets はディレクトリ単位）
├── scripts/ludas-rules.mjs        # 変更なし（既存の remove / keep-modified を使う）
├── skills/setup/SKILL.md          # ECC の言及の有無を確認する（あれば直す）
└── rules/
    ├── index.md                   # 新規（OKF のバンドルルート。配布されない）
    ├── SOURCE.md                  # ECC の記録を削除、公式規約の記録だけにする
    ├── common/coding-style.md     # ECC の文を除く + フロントマター
    ├── common/{git-workflow,patterns,performance,security,testing}.md   # 削除
    ├── cpp/{coding-style,core-guidelines}.md   # 更新 / フロントマター
    ├── cpp/{hooks,patterns,security,testing}.md                          # 削除
    ├── csharp/{coding-style,ms-coding-conventions,ms-identifier-names}.md
    ├── csharp/{hooks,patterns,security,testing}.md                       # 削除
    ├── go/{coding-style,google-style}.md
    ├── go/{hooks,patterns,security,testing}.md                           # 削除
    ├── rust/{coding-style,api-guidelines-naming}.md
    ├── rust/{hooks,patterns,security,testing}.md                         # 削除
    ├── unity/unity-style.md
    └── unreal/epic-coding-standard.md

docs/
├── rules-ja/                      # 33 → 12 ファイル。再スタンプ
├── okf/{SPEC.md,SOURCE.md}        # 保存済み
└── adr/{0001,0004}                # 更新済み

tools/rules-ja.mjs                 # 除外を SOURCE.md と rules 直下の index.md に広げる
README.md                          # ECC の節を削除、OKF と 0.3.0 の説明
tests/                             # 下の「テストの変更」
```

**Structure Decision**: 既存のリポジトリの構成をそのまま使う。新しいディレクトリは作らない（`docs/okf/` は保存済み）。

### テストの変更

| テスト | 変更 |
|--------|------|
| `tests/source-record.test.mjs` | ECC の記録を前提とする検査（26 ファイル、MIT、手直し、更新の手順）を削除。置き換えとして、`SOURCE.md` が公式規約の記録だけであること、ECC を名指しする記述（spec の FR-004 のパターン）が確認の範囲に無いこと、`rules/` が 14 ファイルであること、5 つの `coding-style.md` が contracts §4a の見出しだけを持つことを検査する |
| `tests/official-rules.test.mjs` | フロントマターの正規表現を、新しい形（`type`、`description`、`paths`、`sources`）に直す。規則の箇条書きの数え方（フロントマターを除く）は、`sources` のリストにも耐えること。ECC を名指しする記述の検査は、FR-004 のパターンに揃える |
| 新規 `tests/okf-bundle.test.mjs` | 12 ファイルのフロントマターの形（contracts の制約 1〜9。BOM が無いこと、先頭が `---` であることを含む）、`index.md` の形と一覧の一致（FR-007 の基準）、禁止キーが無いこと、`paths` が元のまま、`sources.resource` と本文の `Source` が同じ、`x-ludas-license` が本文の `License` の行に含まれること |
| `tests/translation.test.mjs` | 「33 ファイル」を「12 ファイル」に。除外に `index.md` を足す |
| `tests/rules-ja-tool.test.mjs` | `index.md` を除外する検査を足す |
| 導入のテスト（`plan-apply`、`route-change` など） | 本物の rules を使うもの（`foundation`、`plan-apply`、`safety` など）は、tasks の T021 で失敗を記録し、失敗したものだけを、8 ルートの一覧（spec の FR-005 の表）に合わせて直す。直したテストは、この表に行を足して記録する。`index.md` と `SOURCE.md` が計画に入らないことを足す |
| `tests/upgrade.test.mjs` | 旧い版の導入先（旧い ECC 由来のファイルがある状態）を、**ダミーの文**のフィクスチャで再現し、`remove`、`keep-modified`、承認なしの `apply` が何も書かないこと、導入記録のない導入先に触らないことを検査する。現在の「ECC のスキル参照は消え」の検査は、置き換える |
| `tests/manifest.test.mjs` | 版を 0.3.0 に |

この表が、書き換えるテストの全体である。表にないテスト（`check-anvil`、`errors`、`foundation`、`merge-deny`、`modified-rules`、`safety` など）は、変更しない（spec の SC-007）。

## 実装の順序（tasks の骨子）

1. **Red**: 上のテストを、新しい状態に合わせて書き換える。失敗することを確かめる。
2. **Green（rules）**: 21 ファイルを削除する。5 つの `coding-style.md` から ECC の文を除く。12 ファイルにフロントマターを足す。`index.md` を作る。`SOURCE.md` を直す。
3. **Green（訳と道具）**: `tools/rules-ja.mjs` の除外を直す。訳 21 ファイルを削除し、12 ファイルを再スタンプする。
4. **文書と版**: `README.md`、`plugin.json`、`skills/setup/SKILL.md`（言及があれば）を直す。
5. **確認**: `npm test`、`node tools/rules-ja.mjs check`、`claude plugin validate --strict`、ECC の言及の確認（[quickstart.md](quickstart.md)）。
6. **突き合わせ**: `/speckit-converge`、レビュー。

## Complexity Tracking

違反はない。空欄。
