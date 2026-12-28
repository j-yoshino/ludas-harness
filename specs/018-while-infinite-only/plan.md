# Implementation Plan: `while` は無限ループと `break` だけで書く

**Branch**: `feature/while-infinite-only` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: `specs/018-while-infinite-only/spec.md`

## Summary

C++ と C# の Loops の節を、条件つきの `while` と `do` ループを書かない規則に直す。日本語訳、版（0.18.0）、README、CHANGELOG.md を合わせる。

## Technical Context

**Language/Version**: Markdown（rules）、Node.js（テスト、`node --test`）

**Primary Dependencies**: なし

**Storage**: ファイルのみ

**Testing**: `npm test`、`tools/rules-ja.mjs`、`claude plugin validate --strict`

**Target Platform**: Claude Code のプラグイン

**Project Type**: プラグイン（文章とスクリプト）

**Performance Goals**: なし

**Constraints**: 作業ツリーのファイルは CRLF のまま（`plugin.json` も含む。リポジトリ内は LF）。ECC の言及は 0 件。

**Scale/Scope**: rules の 2 つの節、訳、版の更新、テスト

## Constitution Check

| 原則 | 判定 |
|------|------|
| I. 工程の順序 | 合格（specify → clarify → plan。次は tasks） |
| II. 用語 | 合格（新しい用語はない） |
| III. テストファースト | 合格。先にテストを書き、Red を確かめる |
| IV. 仕様が起点 | 合格 |
| V. シンプルさ | 合格。文章の変更だけ |

設計のあとの再確認: 違反なし。

## Project Structure

### Documentation (this feature)

```text
specs/018-while-infinite-only/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md
├── contracts/rules-text.md
└── tasks.md（/speckit-tasks で作る）
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json
├── rules/{cpp,csharp}/coding-style.md
└── rules-ja/{cpp,csharp}/coding-style.md
README.md, CHANGELOG.md
tests/
├── while-infinite-only.test.mjs   # 新規（契約を読まず、内容を直接書く）
├── loop-rules.test.mjs            # LP5、LP6
└── manifest.test.mjs              # 版、README
```

**Structure Decision**: 既存の構成のまま。

## Complexity Tracking

違反はないので、なし。
