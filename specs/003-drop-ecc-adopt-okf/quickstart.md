# Quickstart: 検証の手順

実装のあとに、機能が働いていることを確かめる手順。リポジトリのルートで実行する。

## 前提

- Node.js（`npm test` が動くこと）
- `claude` コマンド（プラグインの検証用）

## 1. テストの一式

```powershell
npm test
```

期待: すべて成功する。含まれる検査は次のとおり。
- ECC の言及が、`plugins/`、`docs/rules-ja/`、`README.md` に無い（SC-001）
- `rules/` が 14 ファイル（SC-002）
- 12 ファイルの、フロントマターの形（SC-003、SC-008）
- 8 ルートの導入で入るファイルの一覧（SC-004）
- 旧い導入先の更新で、削除と保持が正しい（SC-005）

## 2. 日本語訳の鮮度

```powershell
node tools/rules-ja.mjs check
```

期待: 「すべて最新です（12ファイル）」。

## 3. プラグインの検証

```powershell
claude plugin validate --strict plugins/ludas-harness
```

期待: 通る。`plugin.json` の版が `0.3.0`。

## 4. ECC の言及が無いこと（手で確認する場合）

```powershell
Get-ChildItem -Recurse -File plugins, docs/rules-ja, README.md | Select-String -Pattern '\bECC\b|Everything Claude Code|affaan|ecc:|See skill'
```

期待: 何も出ない（spec の FR-004 のパターン。大文字小文字は区別しない。範囲は SC-001 のとおりで、`GLOSSARY.md`、`docs/adr/`、`specs/` は対象外）。

## 5. ルートごとの導入

空の対象プロジェクトで、`ludas-rules.mjs plan` を 8 つのルートに実行し、`contracts/okf-rules-bundle.md` の「配布」の表と一致することを確かめる。`index.md` と `SOURCE.md` が、どのルートの計画にも入らないことも確かめる。

## 6. 旧い導入先の更新

旧い版（0.2.1）の rules を、1 つのルートで導入した状態を作る（ファイルの中身は、ダミーの文でよい。導入記録のハッシュが、そのダミーと一致していれば足りる）。削除対象のファイルを 1 つ書き換えてから、新しい版で `plan` を実行する。

期待（導入記録にあるファイルについて）:
- 削除対象で、変更していないファイルが、`remove`（`requiresApproval` が真）
- 書き換えた 1 ファイルが、`keep-modified`
- そのルートの `coding-style.md` が、変更していなければ `update`、変更していれば `keep-modified`
- 公式規約の要約が、変更していなければ `update`

導入記録がない旧い導入先（0.1.0 など）は、記録にないファイルを触らない（機能 002 から変わらない）。

この手順は、テストの旧い導入先の再現（フィクスチャ）で自動化する。
