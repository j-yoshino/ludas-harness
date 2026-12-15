# Quickstart: 009 の検証

前提: リポジトリのルートで、Node.js が使える。

## 自動で確かめる

```powershell
npm test
node tools/rules-ja.mjs check
```

どちらも成功すること（`check` は「すべて最新です（15ファイル）」）。

## 手で確かめる（一時ディレクトリの中）

1. 空のプロジェクトを作り、訳なしで導入する。

   ```powershell
   node plugins/ludas-harness/scripts/ludas-rules.mjs apply --project <空のディレクトリ> --route unity
   ```

   `docs/` ができていないこと（SC-002）。

2. 同じプロジェクトに、訳つきで導入する。

   ```powershell
   node plugins/ludas-harness/scripts/ludas-rules.mjs apply --project <同じディレクトリ> --route unity --translations
   ```

   `docs/ludas-rules-ja/` に、Unity のルートの rules と同じ数の訳と `.manifest.json` があり、`.claude/rules/` の下に訳がないこと（SC-001、SC-003）。

3. 訳を 1 つ書き換えて、同じコマンドを再実行する。書き換えた訳が残ること（SC-004）。

4. ルートを `unreal` に変えて `plan --translations` を実行する。Unity にだけ必要だった訳が `remove` で、`requiresApproval` が `true` であること。`--approve-removal` なしの `apply` は、終了コード 2 で、何も変わらないこと（SC-005）。

5. `--translations` なしで `plan` を実行する。変更していない訳が `remove` として出ること（FR-017）。

6. `plugins/ludas-harness/.claude-plugin/plugin.json` の版が `0.9.0` であること（SC-008）。
