# Implementation Plan: 区切りコメントの形式 `//---< 名前 >---`

**Branch**: `feature/separator-comment-format` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/014-separator-comment-format/spec.md`（GitHub Issue 87）

## Summary

区切りコメントの形式を、`//--- <名前> ---` から `//---< 名前 >---` に置き換える。`common/coding-style.md` の「Separator Format」（形の定義。全言語に届く）と、`cpp/coding-style.md` の「Feature Groups」（C++ のクラスの機能グループ。本文と例のコード）を、新しい形に直す。「Separator Format」には、ハイフンの数と半角スペース、名前の置き換え（`Screen` をグループの名前に置き換える）、理由（見分けやすさ）、既存のコードを書き直さない旨を、箇条書き 4 つで書く。`cpp` の「Feature Groups」は、ハイフンと半角スペースを、`common` に従う、と書く。置き換えの記号（`<name>`）は使わず、実際の例 `//---< Screen >---` と、「`<` と `>` は書く文字」という文で、形を示す。日本語訳（`rules-ja/common/coding-style.md`、`rules-ja/cpp/coding-style.md`）を直し、ハッシュを更新する。プラグインの版を 0.13.0 から 0.14.0 に上げる。スクリプトとスキル、`routes.json`、公式規約の要約は変えない（rules の文章と、そのテストだけの変更）。

## Technical Context

**Language/Version**: Markdown（rules、訳）と、Node.js（ESM。テストだけ）。スクリプトとスキルは変えない

**Primary Dependencies**: なし

**Storage**: なし。rules は、ファイルとして配る

**Testing**: `node --test`（`npm test`）。現在 716 件。新しいテストは `tests/separator-comment-format.test.mjs` に足す。既存のテスト 1 件（`tests/imported-rules-common.test.mjs` の「区切りコメントの形式は、全言語で …」）の期待値を、新しい形に直す。版のテスト（`tests/manifest.test.mjs`）を 0.14.0 に直す

**Target Platform**: Windows / macOS / Linux 上の Claude Code プラグイン

**Project Type**: 文書（rules）+ そのテスト

**Performance Goals**: なし

**Constraints**: 公式規約の要約 7 件、`routes.json`、`scripts/`、`skills/`、`SOURCE.md`、過去の仕様（001〜013）は変えない（FR-008）。`description`（OKF の説明文）は、節の名前の一覧なので、変えない（節は足さない）。`common/coding-style.md` の本文の先頭を見張るテスト（`KEPT_BODY`、453 文字）は、「Separator Format」（7471 文字目）より前なので、影響しない。`cpp/coding-style.md` の「Feature Groups」も、先頭 1295 文字（機能 004 の本文を見張る）の外にある。`ECC` の言及は 0 件。日本語訳は、英語と同じ内容（FR-009）。追加する日本語の文章は、`japanese-writing.md` に従う（FR-014）

**Scale/Scope**: 変える rules は 2 つ（英語 2、訳 2）、テストは 3 つ（新規 1、既存 2）、`GLOSSARY.md`、README、CHANGELOG.md、`plugin.json`

## Constitution Check

| 原則 | 適合 | 根拠 |
|------|------|------|
| I. 工程の順序 | 適合 | specify → clarify → plan → tasks → analyze → TDD → converge → review の順で進める |
| II. 用語は GLOSSARY.md | 適合（実装時に更新） | 「区切りコメント」を、`GLOSSARY.md` に先に足す（tasks の最初） |
| III. テストファースト | 適合 | tasks.md で、rules と訳を直す前に、失敗するテストを書くタスクを置く |
| IV. 仕様が起点 | 適合 | clarify で決めた 4 点を spec に反映してから、plan に進んだ |
| V. シンプルさ | 適合 | 新しい仕組み・依存・スクリプトの変更はない。既存の節の文を直し、2 行を足すだけ |

## Project Structure

### Documentation (this feature)

```text
specs/014-separator-comment-format/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/separator-rule-text.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json          # 版を 0.14.0 に上げる
└── rules/
    ├── common/coding-style.md          # 「Separator Format」を新しい形に直し、2 行を足す
    └── cpp/coding-style.md             # 「Feature Groups」の本文と例のコードを新しい形に直す
plugins/ludas-harness/rules-ja/
├── common/coding-style.md              # 訳を直し、stamp でハッシュを更新
└── cpp/coding-style.md                 # 訳を直し、stamp でハッシュを更新
GLOSSARY.md                             # 区切りコメント
README.md / CHANGELOG.md                # 0.14.0 の要約
tests/
├── separator-comment-format.test.mjs   # 新規
├── imported-rules-common.test.mjs      # 「Separator Format」の期待値を新しい形に直す
└── manifest.test.mjs                   # 版 0.14.0、README の確認
```

**Structure Decision**: 既存の構造のまま、既存の節の文を直す。新しいファイルは、テスト 1 つだけである。

## Complexity Tracking

複雑さを足す点はない。既存テストの期待値を直す点は、data-model §3 に書いた。
