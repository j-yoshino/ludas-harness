# Quickstart: 検証の手順

ハーネスが仕様どおりに動くことを、端から端まで確かめる手順。実装コードは含めない。契約は [contracts/](./contracts/)、データの形は [data-model.md](./data-model.md) を参照する。

## 前提

- Node.js 18 以上、`claude` コマンド、Git
- 検証用の空の対象プロジェクトを、一時ディレクトリに作る（`git init` 済み）
- anvil-harness を導入済みで、そのプロジェクトで `/anvil-harness:setup` を実行済み（手順 3 を除く）

## 自動テスト

```bash
npm test
claude plugin validate .claude-plugin/marketplace.json --strict
claude plugin validate plugins/ludas-harness --strict
```

期待: すべて成功する。

## 手順 1: マーケットプレイスの追加と導入（US1、FR-001・FR-002・FR-003）

```bash
claude plugin marketplace add <このリポジトリのパス、または GitHub の owner/repo>
claude plugin install ludas-harness@ludas-marketplace --scope project
```

期待:
- 導入に成功し、依存の anvil-harness も一緒に入る。Unity と Unreal Engine のプラグインは、まだ入っていない（FR-003）。
- **U1 の確認**: 孫の依存（`i-have-adhd` など）の許可エラーが出ない。出た場合は、`allowCrossMarketplaceDependenciesOn` の項目を直す。
- `claude plugin details ludas-harness` に、ECC のプラグインが含まれない（FR-007）。

## 手順 2: ルートの選択と rules の導入（US1、FR-004・FR-005・FR-006、SC-001・SC-002）

`/ludas-harness:setup` を実行し、ルートに `Unity` を選ぶ。

期待:
- 確認を求められたうえで、`unity@unity-agent-plugin` が導入される。`unreal-engine-skills-for-claude-code` は導入されない（FR-003）。
- `.claude/rules/ludas/` に `common/` と `csharp/` の rules だけがある。`cpp/` と `rust/` はない（SC-002）。
- `common/` に `agents.md`、`code-review.md`、`development-workflow.md`、`hooks.md` がない（research R3）。
- `.claude/rules/ludas/.manifest.json` に、`route` と、ファイルごとのハッシュが記録されている。

他のルート（`unreal`、`custom-cpp`、`custom-rust`、`server-go`、`server-csharp`、`server-cpp`、`server-rust`）も、別の空のプロジェクトで同様に確かめる（セットの対応は [data-model.md](./data-model.md)）。`unreal` では Unreal のプラグインだけ、`custom-cpp` と `custom-rust` ではどちらも導入されない。エンジンのプラグインの導入を断っても、rules の導入は完了する。

## 手順 3: anvil-harness が未実行のとき（US3、FR-010、SC-006）

anvil-harness の導入手順を実行していない別のプロジェクトで、`/ludas-harness:setup` を実行する。

期待:
- 「先に `/anvil-harness:setup` を実行してください」と案内される。
- `.claude/rules/ludas/` も、`.claude/settings.json` の `permissions.deny` も、変更されていない。

## 手順 4: rules が読み込まれること（U2 の確認）

手順 2 のプロジェクトで、C# のファイルを開いて作業を始める。

期待: `.claude/rules/ludas/csharp/` の rules が読み込まれる。読み込まれない場合は、rules の出力先を平らな形に変える（research U2）。

## 手順 5: 再実行しても差分が出ない（FR-012、SC-004）

手順 2 のプロジェクトで、`/ludas-harness:setup` を同じルートでもう一度実行する。

```bash
git add -A && git diff --cached --stat   # 再実行の前に取っておく
# /ludas-harness:setup を再実行したあと
git status --short                         # 再実行の前の状態から、新しい変更が出ない
```

期待: 再実行の前後で、ファイルの内容も、導入記録も、変わらない。

## 手順 6: 導入先で変更した rules は守られる（US1 の6、FR-017、SC-007）

1. `.claude/rules/ludas/csharp/testing.md` に1行足す。
2. `/ludas-harness:setup` を、同じルートで実行する。

期待:
- `csharp/testing.md` は、足した1行のまま（内容が実行の前後で一致する）。
- 「変更済みのため残した」と知らされる。

## 手順 7: ルートの選び直し（US1 の5、FR-016）

手順 6 のプロジェクトで、`/ludas-harness:setup` を実行し、ルートに `Unreal Engine` を選ぶ。

期待:
- 取り除かれる rules の一覧（`csharp/` のうち未変更のもの）が示され、確認を求められる。
- 断ると、rules は1つも変わらない。
- 承認すると、未変更の `csharp/` が取り除かれ、`cpp/` が入る。変更済みの `csharp/testing.md` は残り、知らされる。
- 前のルートの Unity のプラグインは取り除かれず、残っていることが知らされる。Unreal のプラグインは、確認のうえで導入される。

## 手順 8: 止める設定と Vulkan の告知（FR-009、FR-013、SC-003）

- 手順 2 のあとの `.claude/settings.json` に、`config/deny.json` の項目がすべてある。既存の `enabledPlugins` は消えていない。
- ルートに `custom-cpp` を選んだとき、「Vulkan 向けの指針は含まれません」と知らされる。
- 止める設定が実際に効くかは、確認しない（U3）。実行結果の報告に、確認していないことが書かれている。

## 手順 9: 出どころの記録（US4、FR-011、SC-005）

```bash
cat plugins/ludas-harness/rules/SOURCE.md
```

期待: ECC のリリースタグ `v2.2.3` とコミット `c05b2d6614f62f6db0047669aa4eefb223d478f9`、取り込んだファイルの一覧、除外したファイルと理由、手直しの内容が書かれている。
