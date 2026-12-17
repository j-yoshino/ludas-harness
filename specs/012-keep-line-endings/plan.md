# Implementation Plan: 既存のファイルの改行コードと BOM を変えない規則

**Branch**: `feature/keep-line-endings` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/012-keep-line-endings/spec.md`（GitHub Issue 83）

## Summary

`rules/common/coding-style.md` の最後に、新しい節「Existing Files」を足す。節には、(1) 既存のファイルの改行コードと BOM を変えない規則と理由（Perforce で全行が変更になる）、(2) 手段ごとの違い（`Edit` は保つ。`sed -i` などの Bash と、既存のファイルへの `Write` は CRLF を LF にし、`Write` は BOM も落とす）、(3) スクリプトでしか書き換えられないときの、事前の確認と、事後の検出（bash のコード例と、結果の読み方）、(4) 新しいファイルは対象外、を入れる。`common` は、すべてのルートに導入され、読み込み条件もないので、規則はどのルートにも届く。日本語訳（`rules-ja/common/coding-style.md`）を直し、ハッシュを更新する。プラグインの版を 0.12.0 に上げる。スクリプトとスキルは変えない（rules の文章と、そのテストだけの変更）。

## Technical Context

**Language/Version**: Markdown（rules、訳）と、Node.js（ESM。テストだけ）。スクリプトとスキルは変えない

**Primary Dependencies**: なし

**Storage**: なし。rules は、ファイルとして配る

**Testing**: `node --test`（`npm test`）。現在 680 件。新しいテストは `tests/keep-line-endings.test.mjs` に足す。既存の期待値（`CODING_STYLE_HEADINGS` の common、`description` の完全一致 2 か所、版）を、新しい節に合わせて直す

**Target Platform**: Windows / macOS / Linux 上の Claude Code プラグイン

**Project Type**: 文書（rules）+ そのテスト

**Performance Goals**: なし

**Constraints**: 公式規約の要約 7 件、`routes.json`、`SOURCE.md`、過去の仕様（001〜011）は変えない（FR-009）。`ECC` の言及は 0 件。日本語訳は、英語と同じ内容（FR-010）。追加する日本語の文章は、`japanese-writing.md` に従う（FR-015）。`common/coding-style.md` の「Source File Format」を含む、先頭 2970 文字は、変えない（機能 004 の本文を見張る既存のテスト）

**Scale/Scope**: 変えるファイルは、rules 1、訳 1、`index.md` 1、テストの定数 3、`GLOSSARY.md`、README、CHANGELOG.md、`plugin.json`

## Constitution Check

| 原則 | 適合 | 根拠 |
|------|------|------|
| I. 工程の順序 | 適合 | specify → clarify → plan → tasks → analyze → TDD → converge → review の順で進める |
| II. 用語は GLOSSARY.md | 適合（実装時に更新） | 「既存のファイルの形」を、`GLOSSARY.md` に先に足す（tasks の最初） |
| III. テストファースト | 適合 | tasks.md で、rules と訳を直す前に、失敗するテストを書くタスクを置く |
| IV. 仕様が起点 | 適合 | clarify で決めた 2 点を spec に反映してから、plan に進んだ |
| V. シンプルさ | 適合 | 新しい仕組み・依存・スクリプトの変更はない。節を 1 つ足すだけ。bash のコード例は、Issue の 1 行（2 文）で、clarify で入れると決めた |

## Project Structure

### Documentation (this feature)

```text
specs/012-keep-line-endings/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/existing-files-rule-text.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json          # 版を 0.12.0 に上げる
└── rules/
    ├── index.md                        # common の一覧の説明文に existing files を足す
    └── common/coding-style.md          # 「Existing Files」の節と description を足す
plugins/ludas-harness/rules-ja/
└── common/coding-style.md              # 訳を直し、stamp でハッシュを更新
GLOSSARY.md                             # 既存のファイルの形
README.md / CHANGELOG.md                # 0.12.0 の要約
tests/
├── keep-line-endings.test.mjs          # 新規
├── okf-helpers.mjs                     # CODING_STYLE_HEADINGS の common に Existing Files を足す
├── added-rules-common.test.mjs         # description の期待値
├── imported-rules-common.test.mjs      # description の期待値
└── manifest.test.mjs                   # 版 0.12.0、README の確認
```

**Structure Decision**: 既存の構造に、節を 1 つ足す。新しいファイルは、テスト 1 つだけである。

## Complexity Tracking

複雑さを足す点はない。節を足すことで、既存テストの期待値を直す点は、data-model §3 に書いた。
