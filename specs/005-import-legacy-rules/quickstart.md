# Quickstart: 検証の手順

実装のあとに、次を実行して、期待の結果になることを確かめる。

## 前提

- Node.js（`node --test` が使える版）。リポジトリのルートで実行する。

## 1. テスト

```powershell
npm test
```

期待: すべて成功する。この機能の前は 420 件。追加した項目を確かめるテストが増える。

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

テストが、8 ルートで導入計画を作る（`tests/route-files.test.mjs`）。期待: ファイルの集合は、機能 004 と同じ。

## 5. 公式規約の要約が変わっていないこと

```powershell
git diff --stat develop -- plugins/ludas-harness/rules/cpp/core-guidelines.md plugins/ludas-harness/rules/csharp/ms-coding-conventions.md plugins/ludas-harness/rules/csharp/ms-identifier-names.md plugins/ludas-harness/rules/go plugins/ludas-harness/rules/rust plugins/ludas-harness/rules/unity plugins/ludas-harness/rules/unreal/epic-coding-standard.md
```

期待: 出力が空。

## 6. 過去の仕様書と ECC、接頭辞

```powershell
git diff --stat develop -- specs/001-game-dev-harness specs/002-official-style-rules specs/003-drop-ecc-adopt-okf specs/004-add-own-coding-rules
```

期待: 出力が空。ECC の語は、`tests/ecc-free.test.mjs` が確かめる。規則のファイルに、名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使った例が無いことは、新しいテストが確かめる。
