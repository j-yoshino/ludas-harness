# ludas-harness

ゲーム開発用の rules・フロー・プラグインを、複数の対象プロジェクトへ届けるハーネスです。
[anvil-harness](https://github.com/j-yoshino/anvil-harness) の開発フロー（要件定義 → DDD → SDD → TDD → レビュー）に、ゲーム開発用の rules と導入手順を加えます。工程は増やしません。

用語は [GLOSSARY.md](GLOSSARY.md)、判断の経緯は [docs/adr/](docs/adr/) にあります。

> **対応しているエージェント**: Claude Code のみ動作を確認しています。Codex と Antigravity への対応は将来の目標で、検証していません。

## ルート

導入するときに、対象プロジェクトの作り方（ルート）を1つ選びます。ルートに合う rules だけが入ります。

| ルート | 導入される rules | エンジンのプラグイン |
|--------|------------------|----------------------|
| Unity | 共通と C# | `unity@unity-agent-plugin` |
| Unreal Engine | 共通と C++ | `unreal-engine-skills-for-claude-code@claude-plugins-official` |
| 自作ゲーム（C++ と Vulkan） | 共通と C++ | なし |
| 自作ゲーム（Rust と Vulkan） | 共通と Rust | なし |

- エンジンのプラグインは、ルートに合うものだけを、確認のうえで導入します。Unity のプラグインのライセンスが、Unity を使うプロジェクトに限るためです。
- **自作ゲームの Vulkan 向けの指針は、含まれていません。** 必要になったら、別の機能として足します。
- rules は、[ECC](https://github.com/affaan-m/ECC)（MIT License）の rules を元に、このハーネスが持っています。出どころ、除外したファイル、手直しは [SOURCE.md](plugins/ludas-harness/rules/SOURCE.md) にあります。ECC のプラグインは入れません。

## 導入（Claude Code）

先に、anvil-harness を導入し、その導入手順を実行しておきます。

```bash
claude plugin marketplace add j-yoshino/anvil-harness
claude plugin install anvil-harness@anvil-marketplace --scope project
```

プロジェクトで `/anvil-harness:setup` を実行したあと、ludas-harness を導入します。

```bash
claude plugin marketplace add j-yoshino/ludas-harness
claude plugin install ludas-harness@ludas-marketplace --scope project
```

導入後、プロジェクトで `/ludas-harness:setup` を実行します。

1. anvil-harness の導入手順が済んでいるかを確認します。未実行なら、先に実行するよう案内して止まります（代わりには実行しません）。確認するのは、プロジェクトの `.claude/settings.json` だけです（`settings.local.json` やユーザー設定は見ません）。
2. ルートを選びます。
3. 選んだルートの rules を、`.claude/rules/ludas/` に導入します。
4. 開発フローで使わないスキルを止める設定を、`.claude/settings.json` に足します（実際に止まるかは確認していません）。
5. ルートに合うエンジンのプラグインを、確認のうえで導入します。

### 再実行したとき

- 導入先で変更した rules は、変更も削除もされません（残したことが知らされます）。変更していない rules だけが、最新版へ更新されます。
- 「変更した」とは、改行コード（CRLF と LF）を除いて、導入時の内容と違うことです。変更の有無を判定できないとき（導入記録がない、壊れている、そのファイルの記録がない、知らない新しい形式）は、変更したものとして扱います。
- ルートを選び直すと、前のルートの未変更の rules が取り除かれます。取り除く前に、一覧が示され、確認を求められます。断ると、何も変わりません。前のルートのエンジンのプラグインは、取り除きません。

## 開発フロー

anvil-harness の開発フローに従います。各工程と使うスキルは、[anvil-harness の README](https://github.com/j-yoshino/anvil-harness#readme) と、[憲法](.specify/memory/constitution.md)の「開発フローの制約」にあります。

実装の不備を直すときは、anvil-harness の[不具合修正のフロー](https://github.com/j-yoshino/anvil-harness#%E4%B8%8D%E5%85%B7%E5%90%88%E4%BF%AE%E6%AD%A3%E3%81%AE%E3%83%95%E3%83%AD%E3%83%BC)（`systematic-debugging` → `test-driven-development` → `requesting-code-review`）に従います。

## 必要なもの

- Node.js 18 以上（導入手順のスクリプトとテストに使います）
- Windows では、Unreal Engine のプラグインのセッション開始フックに bash（Git Bash か WSL）が要る場合があります。bash がなくても、ハーネスの導入手順は完了します（フックだけが動きません）。

## 開発（このリポジトリ）

```bash
npm test
claude plugin validate .claude-plugin/marketplace.json --strict
claude plugin validate plugins/ludas-harness --strict
```

テストは Node.js の標準のテストランナー（`node --test`）で、外部パッケージは使いません。仕様と計画は [specs/001-game-dev-harness/](specs/001-game-dev-harness/) にあります。
