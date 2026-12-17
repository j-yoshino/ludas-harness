# Quickstart: ループの書き方の規則（C++ と C#）

実装したあとに、動いていることを確かめる手順。内容の詳細は、[contracts/loops-rule-text.md](contracts/loops-rule-text.md) と [data-model.md](data-model.md) にある。

## 前提

- リポジトリのルートで、`feature/loop-rules` ブランチにいる。
- Node.js が入っている。

## 1. 自動のテスト

```powershell
npm test
```

- すべて通る（新しい `tests/loop-rules.test.mjs` を含む）。

## 2. 日本語訳が最新

```powershell
node tools/rules-ja.mjs check
```

- 「すべて最新です（15ファイル）」と示される。

## 3. 規則の中身を目で確かめる

- `plugins/ludas-harness/rules/cpp/coding-style.md` の「Loops」に、`while (1)`、抜ける条件の書き方、コード例、ES.87 と ES.77 の記述がある。
- `plugins/ludas-harness/rules/csharp/coding-style.md` の「Loops」に、`while (true)` と、同じ抜ける条件の規則がある。
- `rules/` に、規則が禁じる書き方の無限ループが、コードブロックの中にない:

```powershell
git grep -n -E "while \((true|1)\)|for \(;;\)" -- plugins/ludas-harness/rules
```

- ヒットは、「Loops」の節の中だけである。文の中には、禁じる書き方の名前も出る。コードブロックの中は、勧める書き方（C++ は `while (1)`、C# は `while (true)`）だけである。

## 4. 変えていないものの確認

```powershell
git diff --stat develop -- plugins/ludas-harness/rules/SOURCE.md plugins/ludas-harness/config plugins/ludas-harness/scripts plugins/ludas-harness/skills
```

- 何も出ない（`SOURCE.md`、`routes.json`、スクリプト、スキルは変わらない）。公式規約の要約 7 件も、`git diff` に出ない。

## 5. 版と要約

- `plugin.json` の `version` が `0.11.0`。
- README に `0.11.0` の段落があり、`CHANGELOG.md` に `## 0.11.0` の項目がある。
- `ECC` の言及は、`plugins/`、`README.md`、`CHANGELOG.md` に 0 件。

## 6. 公式優先の確認

- C++ の「Loops」の最後に、公式規約との関係（ES.87、ES.77、この規則が優先すること）が書かれている。
