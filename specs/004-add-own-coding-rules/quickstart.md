# Quickstart: 検証の手順

実装のあとに、次を実行して、期待の結果になることを確かめる。

## 前提

- Node.js（`node --test` が使える版）。リポジトリのルートで実行する。

## 1. テスト

```powershell
npm test
```

期待: すべて成功する。この機能の前は 355 件。追加した項目を確かめるテストが増える。

## 2. 訳の鮮度

```powershell
node tools/rules-ja.mjs check
```

期待: 「すべて最新です（13ファイル）」。

## 3. プラグインの検証

```powershell
claude plugin validate --strict plugins/ludas-harness
```

期待: 検証が成功する。

## 4. ルートごとの導入計画

テストが、8 ルートで導入計画を作る（`tests/route-files.test.mjs`）。期待:

- 全ルートに `common/coding-style.md` が入る。
- `unreal` のルートだけに `unreal/coding-style.md` が入る。
- `index.md` と `SOURCE.md` は、入らない。

## 5. 公式規約の要約が変わっていないこと

```powershell
git diff --stat develop -- plugins/ludas-harness/rules/cpp/core-guidelines.md plugins/ludas-harness/rules/csharp/ms-coding-conventions.md plugins/ludas-harness/rules/csharp/ms-identifier-names.md plugins/ludas-harness/rules/go/google-style.md plugins/ludas-harness/rules/rust/api-guidelines-naming.md plugins/ludas-harness/rules/unity/unity-style.md plugins/ludas-harness/rules/unreal/epic-coding-standard.md
```

期待: 出力が空。

## 6. 過去の仕様書と ECC

```powershell
git diff --stat develop -- specs/001-game-dev-harness specs/002-official-style-rules specs/003-drop-ecc-adopt-okf
```

期待: 出力が空。`plugins/`、`docs/rules-ja/`、`README.md` に、ECC の言及が無いことは、`tests/ecc-free.test.mjs` が確かめる。
