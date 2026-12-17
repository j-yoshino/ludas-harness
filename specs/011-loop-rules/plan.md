# Implementation Plan: ループの書き方の規則（C++ と C#）

**Branch**: `feature/loop-rules` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/011-loop-rules/spec.md`（GitHub Issue 84、85）

## Summary

C++ と C# の `coding-style.md` に、新しい節「Loops」を足す。節には、(1) 無限ループの書き方（C++ は `while (1)`、C# は `while (true)`。`for (;;)` と `do` は使わない）、(2) 抜ける条件を、ループの本体に `if` で書き、`break` で抜けること、(3) コード例、を入れる。C++ の節には、公式規約（ES.87、ES.77）との関係を、既存の「この規則は公式規約に優先する」と同じ形で、1〜2 行で書く。日本語訳（`rules-ja/`）を直し、`node tools/rules-ja.mjs stamp` でハッシュを更新する。`GLOSSARY.md` に「無限ループ」を足す。プラグインの版を 0.11.0 に上げ、README と CHANGELOG.md に要約を足す。スクリプトとスキルは、変えない（rules の文章と、そのテストだけの変更）。

## Technical Context

**Language/Version**: Markdown（rules、訳）と、Node.js（ESM。テストだけ）。スクリプトとスキルは変えない

**Primary Dependencies**: なし

**Storage**: なし。rules は、ファイルとして配る

**Testing**: `node --test`（`npm test`）。現在 663 件。新しいテストは `tests/loop-rules.test.mjs` に足す。既存の期待値（節の見出しの一覧 `CODING_STYLE_HEADINGS`、説明文 `description` の完全一致）は、「Loops」の節に合わせて直す

**Target Platform**: Windows / macOS / Linux 上の Claude Code プラグイン

**Project Type**: 文書（rules）+ そのテスト

**Performance Goals**: なし

**Constraints**: 公式規約の要約 7 件、`routes.json`、`SOURCE.md`、過去の仕様（001〜010）は変えない（FR-007）。`ECC` の言及は 0 件。日本語訳は、英語と同じ内容（FR-008）。追加する日本語の文章は、`japanese-writing.md` に従う（FR-014）

**Scale/Scope**: 変えるファイルは、rules 2、訳 2、`index.md` 1、テストの定数 3、`GLOSSARY.md`、README、CHANGELOG.md、`plugin.json`

## Constitution Check

| 原則 | 適合 | 根拠 |
|------|------|------|
| I. 工程の順序 | 適合 | specify → clarify → plan → tasks → analyze → TDD → converge → review の順で進める |
| II. 用語は GLOSSARY.md | 適合（実装時に更新） | 「無限ループ」を、`GLOSSARY.md` に先に足す（tasks の最初） |
| III. テストファースト | 適合 | tasks.md で、rules と訳を直す前に、失敗するテストを書くタスクを置く |
| IV. 仕様が起点 | 適合 | clarify で決めた 3 点を spec に反映してから、plan に進んだ |
| V. シンプルさ | 適合 | 新しい仕組み・依存・スクリプトの変更はない。節を 1 つ足すだけ。節を足すと既存テストの定数（見出しの一覧、説明文）を直すことになるが、「同じ節（ループ）にまとめる」（FR-004）を満たし、利用者が節を探しやすいので、この費用を負う（research R1） |

## Project Structure

### Documentation (this feature)

```text
specs/011-loop-rules/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/loops-rule-text.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json      # 版を 0.11.0 に上げる
└── rules/
    ├── index.md                    # C++ と C# の一覧の説明文に loops を足す
    ├── cpp/coding-style.md         # 「Loops」の節と description を足す
    └── csharp/coding-style.md      # 同上
plugins/ludas-harness/rules-ja/
├── cpp/coding-style.md             # 訳を直し、stamp でハッシュを更新
└── csharp/coding-style.md          # 同上
GLOSSARY.md                         # 無限ループ
README.md / CHANGELOG.md            # 0.11.0 の要約
tests/
├── loop-rules.test.mjs             # 新規
├── okf-helpers.mjs                 # CODING_STYLE_HEADINGS に Loops を足す
├── added-rules-lang.test.mjs       # description の期待値
├── imported-rules-lang.test.mjs    # description の期待値
└── manifest.test.mjs               # 版 0.11.0、README と CHANGELOG の確認
```

**Structure Decision**: 既存の構造に、節を 1 つ足す。新しいファイルは、テスト 1 つだけである。

## Complexity Tracking

複雑さを足す点はない。節を足すことで、既存テストの期待値（見出しの一覧と説明文）を直す点は、Constitution Check の V に書いた。
