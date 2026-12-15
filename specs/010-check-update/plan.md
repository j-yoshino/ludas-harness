# Implementation Plan: ludas-harness の更新を確認するスキル

**Branch**: `feature/check-update` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/010-check-update/spec.md`（GitHub Issue 79）

## Summary

導入先で呼ぶ、読むだけの更新確認スキル `/ludas-harness:check-update` を足す。判定は、既存のスクリプト `ludas-rules.mjs` に新しいコマンド `check-update` を足して任せる（setup と同じ分け方。対話と案内はスキル、判定はスクリプト）。スクリプトは、配布元の `main` から、`plugin.json`（最新の版）、`config/routes.json`、`CHANGELOG.md`、導入先のルートに入る rules と訳を、HTTP で読み取り、導入記録の指紋と比べる。導入先には何も書かない。結果は JSON 1 つで返し、スキルが利用者に伝え、更新の手順を案内する。プラグインの版は 0.10.0 に上げる。

## Technical Context

**Language/Version**: Node.js（ESM、外部パッケージなし）。既存の `ludas-rules.mjs` と同じ。HTTP は、組み込みの `fetch` を使う

**Primary Dependencies**: なし

**Storage**: 書かない（読むだけ）。読むのは、導入先の導入記録（rules と訳）と、導入先の rules と訳のファイル

**Testing**: `node --test`（`npm test`）。現在 621 件。配布元の代わりに、テストの中でローカルの HTTP サーバーを立てて、取得先を差し替える

**Target Platform**: Windows / macOS / Linux 上の Claude Code プラグイン

**Project Type**: CLI スクリプト + スキル（手順書）+ 文書（README）

**Performance Goals**: 取得は 1 回の実行で、最大でも rules と訳の合計 30 ファイル程度。取得ごとに 10 秒でやめる

**Constraints**: 導入先のファイルを 1 つも書かない（FR-006）。マーケットプレースの状態を変えない（FR-002）。同じ入力に同じ結果（FR-013）。ECC の言及は 0 件

**Scale/Scope**: 8 ルート、rules 15 ファイル、訳 15 ファイル

## Constitution Check

| 原則 | 適合 | 根拠 |
|------|------|------|
| I. 工程の順序 | 適合 | specify → clarify → plan → tasks → analyze → TDD → converge → review の順で進める |
| II. 用語は GLOSSARY.md | 適合（実装時に更新） | 「導入先の版」「最新の版」「更新の確認」を、GLOSSARY.md に先に足す（T001） |
| III. テストファースト | 適合 | tasks.md で、各実装タスクの前に、失敗するテストのタスクを置く |
| IV. 仕様が起点 | 適合 | clarify で決めた 4 点を spec に反映してから、plan に進んだ |
| V. シンプルさ | 適合 | 新しい文書は `CHANGELOG.md` の 1 つだけ（ユーザーの決定。README の段落を、取り出す形に頼らない）。新しい依存を足さない。スクリプトは、既存の 1 ファイルにコマンドを足す |

## Project Structure

### Documentation (this feature)

```text
specs/010-check-update/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/check-update.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── scripts/ludas-rules.mjs          # check-update コマンドを足す（読むだけ）
├── skills/check-update/SKILL.md     # 新しいスキル（利用者が明示的に呼ぶ）
└── .claude-plugin/plugin.json       # version 0.10.0
tests/
├── update-check.test.mjs            # 新規: 判定（古い・同じ・新しい・判定不能・取得不能、変更の一覧、影響、要約、読むだけ）
├── docs-routes.test.mjs             # check-update の SKILL.md の内容の検査を足す
└── manifest.test.mjs                # 版 0.10.0、README の 0.10.0 の段落、CHANGELOG.md の項目
CHANGELOG.md                         # 新規。版ごとの要約（正）
GLOSSARY.md                          # 用語を足す
README.md                            # 「更新の確認」の節と 0.10.0 の段落を足す
```

**Structure Decision**: 既存の構成に、スキル 1 つと、スクリプトのコマンド 1 つを足す。`rules/`、`rules-ja/`、`config/` は変えない。

## Complexity Tracking

違反なし。
