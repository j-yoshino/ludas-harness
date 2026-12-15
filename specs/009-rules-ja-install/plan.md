# Implementation Plan: rules の日本語訳を、希望したときだけ導入先に入れる

**Branch**: `feature/rules-ja-install` | **Date**: 2026-12-15 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/009-rules-ja-install/spec.md`（GitHub Issue 69）

## Summary

日本語訳（15 ファイル）を、プラグインの配布物に含め（`docs/rules-ja/` → `plugins/ludas-harness/rules-ja/` へ移す）、利用者が希望したときだけ、導入先の `docs/ludas-rules-ja/` に入れる。導入には、既存の CLI（`ludas-rules.mjs`）の `plan` / `apply` に、`--translations` オプションを足す。訳の導入記録は、`docs/ludas-rules-ja/.manifest.json` に、rules の導入記録とは別に持つ。更新・取り除き・確認の規則は、rules と同じ関数を共有して揃える。`setup` の手順書に確認の手順を足し、README と版（0.9.0）を直す。

## Technical Context

**Language/Version**: Node.js（ESM、外部パッケージなし）。既存の `ludas-rules.mjs` と同じ

**Primary Dependencies**: なし（`node:fs`、`node:crypto`、`node:path` のみ）

**Storage**: ファイル。導入先に `docs/ludas-rules-ja/**/*.md` と `docs/ludas-rules-ja/.manifest.json`

**Testing**: `node --test`（`npm test`）。現在 589 件。`node tools/rules-ja.mjs check` も保つ

**Target Platform**: Windows / macOS / Linux 上の Claude Code プラグイン

**Project Type**: CLI スクリプト + スキル（手順書）+ 文書（rules、訳、README）

**Performance Goals**: なし（15 ファイル以下のコピー）

**Constraints**: 希望しない利用者の導入先と CLI の出力を変えない（FR-003、FR-010）。`.claude/rules/` の下に訳を置かない（FR-004）。利用者のファイルを上書きしない（FR-016）。ECC の言及 0 件（FR-015）

**Scale/Scope**: 訳 15 ファイル、ルート 8 つ

## Constitution Check

*GATE: Phase 0 の前に通す。Phase 1 の設計後に、もう一度確かめる。*

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. 工程の順序 | 適合 | specify → clarify → plan の順で進めている。次は tasks → analyze → TDD |
| II. 用語 | 適合（実装時に更新） | 「導入記録」「ルート」は `GLOSSARY.md` の定義に従う。「導入記録」は、今は rules だけの記録と定義されているので、訳の導入記録も含むように、先に `GLOSSARY.md` を直す（tasks の最初の方）。新しい用語「日本語訳」「導入先の訳の置き場所」も足す |
| III. テストファースト | 適合（実装時に守る） | tasks.md の各タスクを、失敗するテストから始める |
| IV. 仕様が起点 | 適合 | 仕様と食い違いが出たら、先に仕様を直す |
| V. シンプルさ | 適合 | 新しい依存なし。新しいコマンドは 1 つ（`check-translations`）だけ。rules と訳で、計画・実行の関数を共有し、重複を作らない（research R3） |

違反なし。Complexity Tracking は不要。

## Project Structure

### Documentation (this feature)

```text
specs/009-rules-ja-install/
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/
│   └── ludas-rules-cli-translations.md
└── tasks.md          # /speckit-tasks で作る
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json        # 版 0.8.0 → 0.9.0
├── rules-ja/                         # docs/rules-ja/ をここへ移す（git mv。15 ファイル + 今の構成のまま）
├── scripts/ludas-rules.mjs           # --translations、check-translations、訳の導入記録
└── skills/setup/SKILL.md             # 確認の手順を足す
docs/rules-ja/                        # なくなる（移したため）
tools/rules-ja.mjs                    # jaDir を plugins/ludas-harness/rules-ja に。メッセージの表記も直す
tests/
├── translations-install.test.mjs     # 新規: 導入・非導入・再実行・取り除き・安全性
├── rules-ja-tool.test.mjs            # 置き場所の変更に合わせる
├── translation.test.mjs など 5 本    # docs/rules-ja の参照を新しい場所へ
└── manifest.test.mjs                 # 版 0.9.0、README の記述
GLOSSARY.md                            # 「導入記録」の定義を広げ、「日本語訳」を足す
README.md                              # 「日本語訳」の項、0.9.0 の説明、コマンド例
plugins/ludas-harness/rules/SOURCE.md # 訳の場所の言及を直す（要約の手順）
```

**Structure Decision**: 既存の単一プロジェクト構成のまま。訳の導入は、`ludas-rules.mjs` の中の、rules と同じ「計画 → 実行」の仕組みに乗せる。別のスクリプトは作らない。

## Complexity Tracking

なし。
