# Implementation Plan: ゲーム開発用ハーネス

**Branch**: `001-game-dev-harness` | **Date**: 2026-11-29 | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification from `/specs/001-game-dev-harness/spec.md`

## Summary

ハーネスを、Claude Code のプラグイン＋マーケットプレイスとして配る（ADR-0002）。プラグイン `ludas-harness` は次を持つ。

- 依存宣言: anvil-harness のみ（FR-002）。Unity と Unreal Engine の公式プラグインは依存にせず、`setup` が、ルートに合うほうだけを、利用者の確認を得て導入する（FR-003、Unity のライセンス条件のため）。
- ECC 由来の rules: ハーネス側が正として持つ（ECC v2.2.3 を出どころとして記録、FR-011）。ECC のプラグインは入れない（ADR-0001）。
- `setup` スキル: 利用者との対話（ルートの選択、確認）を受け持つ。
- 依存のない Node.js スクリプト 1 本: rules のコピー・更新・取り除き、変更の判定、`permissions.deny` の追記を、決まった手順で行う（FR-005、FR-009、FR-012、FR-016、FR-017）。

対話は `setup` スキル、ファイル操作と判定はスクリプト、と分ける。スクリプトは入出力が決まっているので、テストファースト（憲法 III）で作れる。

## Technical Context

**Language/Version**: JavaScript（ES Modules）、Node.js 18 以上（開発環境は v22.21.0）。外部パッケージは使わない。

**Primary Dependencies**: なし（Node.js 標準の `node:fs`、`node:crypto`、`node:path`、`node:test` のみ）。プラグインの依存は anvil-harness のみ。ルートに応じて導入するのは、`unity@unity-agent-plugin`（Unity のとき）、`unreal-engine-skills-for-claude-code@claude-plugins-official`（Unreal Engine のとき）。

**Storage**: ファイル。導入先に、rules（`.claude/rules/ludas/`）、導入記録（`.claude/rules/ludas/.manifest.json`）、止める設定（`.claude/settings.json`）を書く。

**Testing**: `node --test`（標準のテストランナー）。マニフェストの検証に `claude plugin validate --strict`。

**Target Platform**: Claude Code（Windows、macOS、Linux）。Codex と Antigravity は対象外（FR-014）。

**Project Type**: Claude Code プラグイン＋マーケットプレイス（anvil-harness と同じ形）

**Performance Goals**: 導入手順の実行は、利用者の応答待ちを除いて 5 秒以内（rules は30ファイル未満）。

**Constraints**: 変更済みの rules は決して変更・削除しない（FR-017）。再実行しても差分を出さない（FR-012）。ECC の rules 以外を取り込まない（FR-007）。bash に依存しない（Windows で動かすため）。

**Scale/Scope**: ルート4つ（機能 002 で8つに）、rules 21ファイル（`common` 6、言語ごとに5×3。機能 002 で33ファイルに）、スクリプト1本、スキル1つ。

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| 原則 | 判定 | 根拠 |
|------|------|------|
| I. 工程の順序を守る | 通過 | 要件定義（grill-with-docs）→ DDD（GLOSSARY.md、ADR）→ SDD（spec、clarify、plan）の順で進めた。次は tasks → TDD → レビュー。 |
| II. 用語は GLOSSARY.md に従う | 通過 | ハーネス、対象プロジェクト、既製エンジン、自作ゲーム、ルートを、本計画でも同じ意味で使う。 |
| III. テストファースト | 通過 | スクリプトの全コマンドに、先にテストを書く（`tasks.md` で順序を固定する）。スキルとマニフェストは、`claude plugin validate` とクイックスタートで検証する。 |
| IV. 仕様がすべての起点 | 通過 | 各設計判断に、対応する FR を `research.md` で紐づけた。 |
| V. シンプルさを保つ | 通過（理由あり） | スクリプトを足す理由は `research.md` R5 に記録した。外部パッケージは使わない。 |

**設計後の再判定**: 通過。違反はないので、Complexity Tracking は空。

## Project Structure

### Documentation (this feature)

```text
specs/001-game-dev-harness/
├── plan.md              # This file (/speckit-plan command output)
├── research.md          # Phase 0 output
├── data-model.md        # Phase 1 output
├── quickstart.md        # Phase 1 output
├── contracts/           # Phase 1 output
│   ├── ludas-rules-cli.md
│   └── manifests.md
└── tasks.md             # Phase 2 output (/speckit-tasks command - NOT created by /speckit-plan)
```

### Source Code (repository root)

```text
.claude-plugin/
└── marketplace.json              # ludas-marketplace。allowCrossMarketplaceDependenciesOn を宣言する

plugins/
└── ludas-harness/
    ├── .claude-plugin/
    │   └── plugin.json           # name、version、dependencies（anvil-harness のみ）
    ├── skills/
    │   └── setup/
    │       └── SKILL.md          # 利用者との対話。スクリプトを呼ぶ
    ├── scripts/
    │   └── ludas-rules.mjs       # check-anvil / plan / apply / merge-deny
    ├── config/
    │   ├── routes.json           # ルート → rules セット、エンジンのプラグイン、知らせる文言の対応
    │   └── deny.json             # 止めるスキルの一覧
    └── rules/                    # ハーネスが持つ rules（正）
        ├── SOURCE.md             # ECC の出どころ（タグ、コミット、除外したファイル）
        ├── common/
        ├── cpp/
        ├── csharp/
        └── rust/

tests/
├── fixtures/                     # 導入先の状態を再現する最小のディレクトリ
├── check-anvil.test.mjs
├── plan-apply.test.mjs
├── modified-rules.test.mjs
├── route-change.test.mjs
└── merge-deny.test.mjs

docs/adr/                         # 既存（0001、0002）
GLOSSARY.md                       # 既存
package.json                      # `npm test`（= `node --test`）を呼ぶだけ。外部パッケージなし
```

**Structure Decision**: anvil-harness と同じく、マーケットプレイスをリポジトリ直下、プラグインを `plugins/ludas-harness/` に置く。テストはプラグインに同梱されないよう、リポジトリ直下の `tests/` に置く。Codex 用のディレクトリは作らない（FR-014）。リポジトリ直下の `package.json` は、`npm test` を `node --test` に結びつけるだけの設定で、この環境（Node 22）では `node --test tests/` とディレクトリを指定すると動かないため、引数なしの `node --test`（Node 18 以降で自動検出）を使うために置く。

## Complexity Tracking

違反なし。
