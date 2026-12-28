# Implementation Plan: `UObject` の有効性は `IsValid()` で判定する

**Branch**: `feature/unreal-isvalid-rule` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: `specs/017-unreal-isvalid-rule/spec.md`

## Summary

Unreal の rules に "Object Validity" の節を足し、Widgets の節の `nullptr` の判定を `IsValid()` に直す。日本語訳、版（0.17.0）、README、CHANGELOG.md を合わせる。スクリプト、スキル、設定は変えない。

## Technical Context

**Language/Version**: Markdown（rules）、Node.js（テスト、`node --test`）

**Primary Dependencies**: なし

**Storage**: ファイルのみ

**Testing**: `npm test`、`tools/rules-ja.mjs`、`claude plugin validate --strict`

**Target Platform**: Claude Code のプラグイン

**Project Type**: プラグイン（文章とスクリプト）

**Performance Goals**: なし

**Constraints**: 作業ツリーのファイルは CRLF のまま（`plugin.json` は LF）。ECC の言及は 0 件。

**Scale/Scope**: rules 1 節と 1 文、訳、版の更新、テスト

## Constitution Check

| 原則 | 判定 |
|------|------|
| I. 工程の順序 | 合格（specify → clarify → plan。次は tasks） |
| II. 用語 | 合格（新しい用語はない） |
| III. テストファースト | 合格。先にテストを書き、Red を確かめる |
| IV. 仕様が起点 | 合格 |
| V. シンプルさ | 合格。文章の追加だけ |

設計のあとの再確認: 違反なし。

## Project Structure

### Documentation (this feature)

```text
specs/017-unreal-isvalid-rule/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md
├── contracts/rules-text.md
└── tasks.md（/speckit-tasks で作る）
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json          # 版
├── rules/unreal/coding-style.md        # 節と 1 文
└── rules-ja/unreal/coding-style.md     # 同じ内容、ハッシュ
README.md, CHANGELOG.md
tests/
├── unreal-object-validity.test.mjs     # 新規
├── added-rules-unreal.test.mjs         # W3
├── okf-helpers.mjs                     # 見出しの一覧
└── manifest.test.mjs                   # 版、README
```

**Structure Decision**: 既存の構成のまま。

## Complexity Tracking

違反はないので、なし。
