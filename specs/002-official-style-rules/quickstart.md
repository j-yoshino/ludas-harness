# Quickstart: 検証の手順

機能 002 が、仕様どおりに動くことを確かめる。契約は [contracts/](./contracts/)、データの形は [data-model.md](./data-model.md) を参照する。

## 前提

- 機能 001 の quickstart の前提（Node.js 18 以上、`claude` コマンド、Git）
- このブランチ（`feature/official-style-rules`）の作業ツリー

## 自動テスト

```bash
npm test
node tools/rules-ja.mjs check
claude plugin validate .claude-plugin/marketplace.json --strict
claude plugin validate plugins/ludas-harness --strict
```

期待: すべて成功する。`rules-ja.mjs check` は、33ファイルすべてで「最新」と表示する。

## 手順 1: 8つのルートの対応（US1、US2、SC-001、SC-002）

8つのルートそれぞれで、空の対象プロジェクトに導入し、導入された rules のセットを確かめる。

```bash
node plugins/ludas-harness/scripts/ludas-rules.mjs plan --project <空のディレクトリ> --route server-csharp
```

期待:
- `server-go`: `common` と `go`。`server-csharp`: `common` と `csharp`（`unity` は入らない）。`server-cpp`: `common` と `cpp`（`unreal` は入らない）。`server-rust`: `common` と `rust`。
- どのサーバーのルートも、`enginePlugin` が `null`、`notices` が空。
- `unity` は `common`、`csharp`、`unity`。`unreal` は `common`、`cpp`、`unreal`。

## 手順 2: `setup` が2段階で聞く（US1、FR-002）

一時プロジェクトにプラグインを導入し（機能 001 の quickstart 手順 1）、`/ludas-harness:setup` を `claude -p` で実行する。

期待:
- まず種別（Unity／Unreal Engine／自作ゲーム／ゲームサーバー）を聞く。
- ゲームサーバーを選ぶと、言語（Go／C#／C++／Rust）を聞く。Unity を選ぶと、言語を聞かない。
- ゲームサーバー（Go）を選ぶと、`.claude/rules/ludas/common/` と `go/` が入り、エンジンのプラグインの導入も、Vulkan の告知もない。

## 手順 3: 公式規約の要約の形（US2、SC-003）

```bash
head -12 plugins/ludas-harness/rules/go/google-style.md
wc -l plugins/ludas-harness/rules/*/*.md | sort -n | tail -3
```

期待: 冒頭に、`paths:`、`extends` の行、`Source`、`License`、`Retrieved`、`Precedence` がある。どのファイルも160行以下。

## 手順 4: 日本語訳（US3、SC-004）

1. `rules/go/google-style.md` の末尾に1行足す（作業ツリーだけ。コミットしない）。
2. `node tools/rules-ja.mjs check` を実行する。

期待: `docs/rules-ja/go/google-style.md` が「古い」と表示され、終了コード `1`。足した行を戻すか、`stamp` で更新すると、「最新」に戻る。

導入先に、`docs/` のファイルが入らないことも確かめる（手順 1 の導入先で、`.claude/rules/ludas/` の下に `docs` がない）。

## 手順 5: 旧い導入先への再実行（US4、SC-005）

1. 機能 001 の版（`0.1.0`。`git stash` またはタグ、`develop` の `2565391`）で、Unity ルートを一時プロジェクトに導入する。
2. 導入先で、`.claude/rules/ludas/csharp/coding-style.md` に1行足す。
3. 新しい版で、`apply --route unity` を実行する。

期待:
- 新しい rules（`csharp/ms-identifier-names.md`、`csharp/ms-coding-conventions.md`、`unity/unity-style.md`）が `add` される。
- 変更した `csharp/coding-style.md` は、変更も削除もされず、`keep-modified` として知らされる。
- プラグインの版が `0.2.0`。

## 手順 6: 出どころ記録（US5、SC-006）

```bash
sed -n 1,60p plugins/ludas-harness/rules/SOURCE.md
```

期待: ECC の26ファイル、除外した4ファイル、取り込み時の手直し（`See skill` の除去を含む）、公式規約の7つの出典（URL、ライセンス、取得した日）がある。

## 手順 7: 文書の更新（FR-022、SC-008）

```bash
grep -rn "4つのルート\|ルートは4つ\|4 routes" README.md plugins/ludas-harness/skills specs/001-game-dev-harness
```

期待: 該当なし（8つのルートに更新済み）。README のルートの表に、サーバーの4つがある。

## 手順 8: 要約の正確さ（人が確かめる。U3）

各要約ファイルの、規則の項目を3つ選び、末尾の引用（節）を頼りに、出典の該当箇所と見比べる。

期待: 要約が出典の趣旨と合っている。出典の文を、そのまま写していない。
