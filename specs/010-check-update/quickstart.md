# Quickstart: 010

## 自動

```powershell
npm test
node tools/rules-ja.mjs check
```

`tests/update-check.test.mjs` が、ローカルの HTTP サーバーを配布元の代わりにして、古い・同じ・新しい・判定不能・取得不能、変更の一覧、変更済みの rules、訳、要約、読むだけ、を確かめる。

## 手動（一時的な導入先）

1. 一時ディレクトリに、`unity` で `ludas-rules.mjs apply` を実行して導入する。
2. `.claude/rules/ludas/.manifest.json` の `harnessVersion` を、古い版（例: `0.5.2`）に書き換える。
3. `node plugins/ludas-harness/scripts/ludas-rules.mjs check-update --project <dir>` を実行し、`outdated` と変更の一覧が出ることを確かめる。
4. rules を 1 つ変更してから、もう一度実行し、`modified: true` が付くことを確かめる。
5. ネットワークを切って実行し、`unavailable` と理由が出ること、導入先のファイルが変わっていないことを確かめる。
6. 導入先のファイルの一覧を、実行の前後で比べ、差がないことを確かめる。
