# Implementation Plan: C++ の要約に ES.72 と ES.73 を取り込む

**Branch**: `feature/cpp-es72-for-loop` | **Date**: 2026-12-28 | **Spec**: [spec.md](spec.md)

**Input**: `specs/016-cpp-es72-for-loop/spec.md`

## Summary

C++ の公式規約の要約の ES.71 の次に、ES.72 と ES.73 の 2 行を足す。日本語訳、出どころの記録の日付、版（0.16.0）、README、CHANGELOG.md を合わせる。スクリプト、スキル、設定は変えない。

## Technical Context

**Language/Version**: Markdown（rules）、Node.js（テスト、`node --test`）

**Primary Dependencies**: なし

**Storage**: ファイルのみ

**Testing**: `npm test`、`tools/rules-ja.mjs`、`claude plugin validate --strict`

**Target Platform**: Claude Code のプラグイン

**Project Type**: プラグイン（文章とスクリプト）

**Performance Goals**: なし

**Constraints**: 作業ツリーのファイルは CRLF のまま（`plugin.json` は LF）。ECC の言及は 0 件。

**Scale/Scope**: rules 2 行、訳 2 行、記録と版の更新、テスト

## Constitution Check

| 原則 | 判定 |
|------|------|
| I. 工程の順序 | 合格（specify → clarify → plan。次は tasks） |
| II. 用語 | 合格（新しい用語はない） |
| III. テストファースト | 合格。先に新しいテストを書き、Red を確かめる |
| IV. 仕様が起点 | 合格。取得した日の更新は、plan の調査で分かったので、先に spec（FR-009、SC-002）へ足した |
| V. シンプルさ | 合格。2 行を足すだけで、仕組みは増やさない |

設計のあとの再確認: 違反なし。

## Project Structure

### Documentation (this feature)

```text
specs/016-cpp-es72-for-loop/
├── spec.md, plan.md, research.md, data-model.md, quickstart.md
├── contracts/rules-text.md
└── tasks.md（/speckit-tasks で作る）
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json          # 版
├── rules/SOURCE.md                     # 取得した日
├── rules/cpp/core-guidelines.md        # 2 行、Retrieved
├── rules/cpp/coding-style.md           # Loops の節に 1 文
├── rules-ja/cpp/coding-style.md        # 同じ 1 文、ハッシュ
└── rules-ja/cpp/core-guidelines.md     # 2 行、取得した日、ハッシュ
README.md, CHANGELOG.md
tests/
├── cpp-for-while.test.mjs              # 新規
├── summaries-unchanged.test.mjs        # ハッシュ
└── manifest.test.mjs                   # 版、README
```

**Structure Decision**: 既存の構成のまま。

## Complexity Tracking

違反はないので、なし。
