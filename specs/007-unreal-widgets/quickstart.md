# Quickstart: 検証の手順

実装のあとに、リポジトリのルートで、次を実行する。

## 1. テスト

```powershell
npm test
```

期待: すべて成功する（この機能の前は 545 件。新しい項目 W1〜W10 を確かめるテストが増える）。

## 2. 訳の鮮度

```powershell
node tools/rules-ja.mjs check
```

期待: 「すべて最新です（14ファイル）」。

## 3. プラグインの検証

```powershell
claude plugin validate --strict plugins/ludas-harness
```

期待: 検証が成功する。

## 4. 変えないものが変わっていないこと

```powershell
git diff --stat develop -- plugins/ludas-harness/rules/unreal/epic-coding-standard.md plugins/ludas-harness/rules/cpp plugins/ludas-harness/config specs/001-game-dev-harness specs/002-official-style-rules specs/003-drop-ecc-adopt-okf specs/004-add-own-coding-rules specs/005-import-legacy-rules specs/006-unity-folder-layout
```

期待: 出力が空（`cpp/coding-style.md` を含む）。

## 5. 版と README

`plugin.json` の `version` が `0.7.0`、README に 0.7.0 の段落があること（`tests/manifest.test.mjs` が確かめる）。
