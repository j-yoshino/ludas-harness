# Quickstart: 検証の手順

実装のあとに、次を実行して、期待の結果になることを確かめる。

## 前提

- Node.js（`node --test` が使える版）。リポジトリのルートで実行する。

## 1. テスト

```powershell
npm test
```

期待: すべて成功する。この機能の前は 511 件。新しいファイルの項目（FL1〜FL19）を確かめるテストが増える。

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

## 4. ルートごとの導入計画

テストが、8 ルートで導入計画を作る（`tests/route-files.test.mjs`）。期待: `unity` のルートに `unity/folder-layout.md` が入り、ほかの 7 ルートには入らない。

## 5. 公式規約の要約が変わっていないこと

```powershell
git diff --stat develop -- plugins/ludas-harness/rules/cpp/core-guidelines.md plugins/ludas-harness/rules/csharp/ms-coding-conventions.md plugins/ludas-harness/rules/csharp/ms-identifier-names.md plugins/ludas-harness/rules/go/google-style.md plugins/ludas-harness/rules/rust/api-guidelines-naming.md plugins/ludas-harness/rules/unity/unity-style.md plugins/ludas-harness/rules/unreal/epic-coding-standard.md
```

期待: 出力が空。

## 6. 変えないものが、変わっていないこと

```powershell
git diff --stat develop -- specs/001-game-dev-harness specs/002-official-style-rules specs/003-drop-ecc-adopt-okf specs/004-add-own-coding-rules specs/005-import-legacy-rules plugins/ludas-harness/config plugins/ludas-harness/scripts plugins/ludas-harness/skills tools
```

期待: 出力が空。ECC の語は、`tests/ecc-free.test.mjs` が確かめる。

## 7. 規則を読んで、置き場所を決められること（SC-008）

`unity/folder-layout.md` を読んで、次の 3 つのスクリプトの置き場所を決める。期待: 利用者に確認せずに、決まる。

| スクリプト | 機能名のフォルダ |
|------------|------------------|
| プレイヤーのジャンプの入力 | `Player` |
| 距離の表示 | `UI/` の子フォルダ（例: `UI/Distance`） |
| 設定の保存 | `Manager` |

`Core` か `Presentation` かは、Unity に依存するかどうかで決まる（入力と表示は `Presentation`）。
