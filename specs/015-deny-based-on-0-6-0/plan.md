# Implementation Plan: anvil-harness 0.6.0 に合わせた、止める対象の一覧の見直し

**Branch**: `feature/deny-based-on-0-6-0` | **Date**: 2026-12-18 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/015-deny-based-on-0-6-0/spec.md`（Issue はない。anvil-harness 0.6.0 への追随）

## Summary

止める対象の一覧（`config/deny.json`）から `Skill(speckit-taskstoissues)` を外して 12 件にし、基準の版（`basedOn`）を 0.6.0 にする。あわせて、一覧に `removed`（外れた項目）を足し、setup の止める設定の追加（`merge-deny`）が、導入先に残る外れた項目だけを外すようにする。外れた項目は、結果の `removed` に報告する。このリポジトリ自身の `.claude/settings.json` からも同じ 1 件を外し、一覧と同じ内容であることを、テストで見張る。更新の確認（check-update）は変えず、CHANGELOG.md の 0.15.0 の要約で伝える。版は 0.15.0 に上げる。

## Technical Context

**Language/Version**: Node.js（ESM）のスクリプト（`scripts/ludas-rules.mjs` の `mergeDeny`）、JSON（一覧）、Markdown（スキルの文言、README、CHANGELOG.md）

**Primary Dependencies**: なし

**Storage**: `config/deny.json`（一覧）。導入先の `.claude/settings.json`（`permissions.deny`）

**Testing**: `node --test`（`npm test`）。現在 731 件。新しいテストは `tests/deny-list-sync.test.mjs`（このリポジトリの設定と一覧が同じ、一覧の形、CHANGELOG の要約）と、`tests/merge-deny.test.mjs`（外す動き）に足す。既存のテストの期待値（13 件、`basedOn` が 0.5.0）を直す

**Target Platform**: Windows / macOS / Linux 上の Claude Code プラグイン

**Project Type**: プラグイン（スクリプト + スキル + 設定ファイル）+ そのテスト

**Performance Goals**: なし

**Constraints**: 憲法、過去の仕様（001〜014）、rules と訳、`routes.json`、check-update のスクリプトとスキルの文言は変えない（FR-006、FR-007）。`ECC` の言及は 0 件（FR-010）。`permissions.deny` を書き換えるのは、足すか外すものがあるときだけで、ないときはファイルに触れない（機能 009 の FR-012 を保つ）

**Scale/Scope**: 変えるファイルは、`deny.json`、`ludas-rules.mjs`（`mergeDeny` と、その上のコメント）、`skills/setup/SKILL.md`（手順 7）、`.claude/settings.json`、`plugin.json`、README、CHANGELOG.md、テスト 2 つ + 新規 1 つ。変えない `scripts` の関数は、`checkAnvil`、`checkUpdate` など

## Constitution Check

| 原則 | 適合 | 根拠 |
|------|------|------|
| I. 工程の順序 | 適合 | specify → clarify → plan → tasks → analyze → TDD → converge → review の順で進める |
| II. 用語は GLOSSARY.md | 適合（実装時に更新） | 「外れた項目」を、`GLOSSARY.md` に先に足す（tasks の最初）。「止める対象の一覧」は既存の語 |
| III. テストファースト | 適合 | tasks.md で、スクリプトと一覧を直す前に、失敗するテストを書くタスクを置く |
| IV. 仕様が起点 | 適合 | clarify で決めた 2 点を spec に反映してから plan に進んだ。plan の調査で、spec の誤り（US2 の「既存のテストで見張られている」）を見つけ、spec を先に直した |
| V. シンプルさ | 適合 | 新しい仕組みは、一覧の 1 キー（`removed`）と、`mergeDeny` の数行だけ。check-update と check-anvil は変えない。基準の版を見張る仕組みは足さない（research R5） |

## Project Structure

### Documentation (this feature)

```text
specs/015-deny-based-on-0-6-0/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/deny-list-behavior.md
├── checklists/requirements.md
└── tasks.md   (/speckit-tasks で作る)
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── config/deny.json               # 12 件、basedOn 0.6.0、removed を足す
├── scripts/ludas-rules.mjs        # mergeDeny が、removed の項目を外す
├── skills/setup/SKILL.md          # 手順 7: 外した項目の報告
└── .claude-plugin/plugin.json     # 版 0.15.0
.claude/settings.json              # permissions.deny から 1 件を外す
README.md, CHANGELOG.md            # 0.15.0 の要約
GLOSSARY.md                        # 外れた項目
tests/
├── merge-deny.test.mjs            # 期待値を 12 件に。外す動きのテストを足す
├── deny-list-sync.test.mjs        # 新規
└── manifest.test.mjs              # 版 0.15.0、README の段落
```

**Structure Decision**: 既存の構造のまま。一覧の変更は設定ファイルとスクリプトの数行で、新しいファイルは、テスト 1 つだけである。

## Complexity Tracking

違反なし。
