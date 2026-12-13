# Implementation Plan: 公式規約の取り込みと、ゲームサーバーのルート

**Branch**: `002-official-style-rules`（git のブランチ: `feature/official-style-rules`） | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/002-official-style-rules/spec.md`

## Summary

機能 001 のプラグイン `ludas-harness` に、次を足す。コードの変更は、ほぼ要らない。ルートの定義が `config/routes.json` のデータで、スクリプトに、ルートや言語のべた書きがないため（確認済み）。

- **ルート 4 → 8**: ゲームサーバー（Go／C#／C++／Rust）を足す。`config/routes.json` の4件を8件にする。`setup` スキルは、種別 → 言語の2段階で聞く。
- **rules のセット**: `go`、`unity`、`unreal` を足し、`cpp`、`csharp`、`rust` に公式規約の要約を足す。ECC の Go の rules（5ファイル）を、固定コミットから取り込む。
- **公式規約の要約 7ファイル**: 転記せず、自分の言葉で要約し、出典・ライセンス・優先順位を冒頭に持たせる（ADR-0003）。
- **日本語訳 33ファイル**: `docs/rules-ja/<セット>/<ファイル>` に置く。各訳の先頭に、英語版のハッシュを持たせ、古いとテストが失敗する。
- **版**: プラグインを `0.2.0` にする。
- **記録・文書の更新**: `SOURCE.md`、README、`SKILL.md`、機能 001 の文書を、8ルートに合わせる。

テスト先行（憲法 III）で進める。ルートの対応、要約ファイルの形、訳の鮮度、既存の導入先への再実行を、先にテストで固定する。

## Technical Context

**Language/Version**: JavaScript（ES Modules）、Node.js 18 以上。外部パッケージは使わない（機能 001 と同じ）。

**Primary Dependencies**: なし（`node:fs`、`node:crypto`、`node:path`、`node:test`）。既存のスクリプトの `hashContent` を、訳の鮮度の検査に再利用する。

**Storage**: ファイル。`plugins/ludas-harness/rules/` に rules、`docs/rules-ja/` に日本語訳、`plugins/ludas-harness/config/routes.json` にルートの定義。

**Testing**: `node --test`（`npm test`）。`claude plugin validate --strict`。

**Target Platform**: Claude Code（Windows、macOS、Linux）。

**Project Type**: Claude Code プラグイン＋マーケットプレイス（機能 001 と同じ）

**Performance Goals**: 導入手順の実行時間は、利用者の応答待ちを除いて 5 秒以内（rules は33ファイルまで増える）。

**Constraints**:
- 要約は、出典の文章を写さない（ADR-0003）。1ファイル150行を目安に、検査の上限は160行。
- 導入先に入るのは `rules/<セット>/` の `.md` だけ。`docs/rules-ja/` は、導入先に入らない。
- 既存の導入先で、変更した rules は、再実行でも変更も削除もされない（機能 001 の FR-017）。

**Scale/Scope**: ルート8、rules のセット7、rules 33ファイル（ECC 由来26、要約7）、日本語訳33ファイル、新しいテスト4ファイルと、既存テストの更新。

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. 工程の順序を守る | 通過 | 要件定義（grill-with-docs）→ DDD（GLOSSARY.md、ADR-0003）→ SDD（spec、clarify、plan）の順。次は checklist（任意）→ tasks → TDD → レビュー。 |
| II. 用語は GLOSSARY.md に従う | 通過 | ルート（8つ）、種別、ゲームサーバー、公式規約を、用語集に追加済み。仕様と計画は同じ意味で使う。 |
| III. テストファースト | 通過 | 新しい要約・訳・ルートは、先にテストを書く（`tasks.md` で順序を固定）。要約の「正確さ」だけは、機械では確かめられない（ADR-0003）。 |
| IV. 仕様がすべての起点 | 通過 | 各設計判断を、FR に紐づけた。FR-013 と機能 001 の FR-007 の食い違いは、了承を得て、FR-013 に例外を明記し、FR-024 を足して解消した（research R10）。 |
| V. シンプルさを保つ | 通過（理由あり） | 開発用のツール `tools/rules-ja.mjs` を1つ足す（research R6 に理由）。外部パッケージは使わない。スクリプト本体は変えない。 |

**設計後の再判定**: 通過。

### 仕様の修正（了承済み、2026-11-29）

調査で、既存の ECC 由来の rules に、ECC のスキルへの参照（`See skill: ...`）が10行残っていることが分かった（機能 001 の FR-007 に反する。検出パターンが拾えていなかった）。ECC の Go の rules にも3か所ある。

- 決定: ECC のルール（rules）以外への参照は、すべて外す。導入先の第三者は ECC 自体を導入しないので、ECC を名指しする記述は、ライセンスの表記を除いて不要。優先順位の説明も、「そのセットの `coding-style.md`」と書き、ECC という語を使わない。
- 仕様の修正: FR-013 に「ECC への言及の除去は例外」を明記し、FR-024（導入先に入る rules は、ECC を名指しする記述を持たない）と SC-009 を足した。
- 影響: 既存の9ファイルの10行（`cpp` の4ファイル、`csharp` の1ファイル、`rust` の4ファイル）と、Go の4ファイル（3ファイルの `Reference` 節と、`hooks.md` の1行）を、取り込み時の手直しとして直し、`SOURCE.md` に記録する。

## Project Structure

### Documentation (this feature)

```text
specs/002-official-style-rules/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── routes.md
│   └── rules-file-formats.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json        # 版を 0.2.0 に
├── config/routes.json                # 4件 → 8件
├── skills/setup/SKILL.md             # 種別 → 言語の2段階。ルートの表を8件に
├── scripts/ludas-rules.mjs           # 変更なし（見込み）。hashContent を、検査から再利用する
└── rules/
    ├── SOURCE.md                     # ECC 26ファイル、公式規約の節を追加
    ├── common/                       # 変更なし（See skill の除去を除く）
    ├── cpp/        + core-guidelines.md
    ├── csharp/     + ms-identifier-names.md, ms-coding-conventions.md
    ├── rust/       + api-guidelines-naming.md
    ├── go/         ECC の5ファイル + google-style.md          （新しいセット）
    ├── unity/      unity-style.md                              （新しいセット）
    └── unreal/     epic-coding-standard.md                     （新しいセット）

docs/
├── adr/                              # 0003 を追加済み
└── rules-ja/                         # 日本語訳 33ファイル（導入先には入らない）
    ├── common/ cpp/ csharp/ rust/ go/ unity/ unreal/

tools/
└── rules-ja.mjs                      # 訳の鮮度の確認と、ハッシュの更新（開発用。プラグインには同梱しない）

tests/
├── helpers.mjs                       # DEFAULT_RULES に go／unity／unreal を追加
├── foundation.test.mjs               # ルート8件、セットの実在（更新）
├── plan-apply.test.mjs               # 8ルートの対応（更新）
├── route-change.test.mjs             # 種別をまたぐ選び直し（追加）
├── source-record.test.mjs            # 26＋7ファイル、ECC 言及の検出パターン（更新）
├── official-rules.test.mjs           # 要約ファイルの形（新規）
├── translation.test.mjs              # 訳の存在と鮮度（新規）
├── rules-ja-tool.test.mjs            # 開発用ツール tools/rules-ja.mjs の check と stamp（新規）
├── upgrade.test.mjs                  # 旧い導入先への再実行（新規）
└── manifest.test.mjs                 # 版 0.2.0（更新）

README.md                              # 8ルート、訳の置き場（更新）
specs/001-game-dev-harness/            # ルートが4つの記述を更新（FR-022）
```

**Structure Decision**: 機能 001 の構成をそのまま使う。新しい rules のセットは、`rules/` 直下のディレクトリを足すだけで、`routes.json` の `ruleSets` から参照できる。日本語訳は、プラグインに同梱せず（導入先に入らない）、`docs/` に置く。開発用ツールは、プラグインの外の `tools/` に置く。

## Complexity Tracking

違反なし。`tools/rules-ja.mjs` を足す理由は、research R6 に書いた。
