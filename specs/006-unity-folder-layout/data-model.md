# Data Model: Unity ルートのフォルダ構成の規則

この機能が扱う、成果物と判断の形。

## 1. 追加する項目

すべて、新しいファイル `unity/folder-layout.md` に置く。各項目の節の見出しと、自動の検査が探す語（`marker`、大文字小文字を区別しない）。規則の文面は、英語で書く（contracts/folder-layout.md §3）。

| # | 項目 | 節の見出し | marker |
|---|------|------------|--------|
| FL1 | 制作物は `Assets/@<ProjectName>/` の下だけ | `## Own and Imported Assets` | `Assets/@<ProjectName>/`、`nothing else` |
| FL2 | プロジェクト名を知らないときは、利用者に確認する | 同上 | `ask the user`、`<ProjectName>` |
| FL3 | 取り込んだものは `Assets/` 直下にそのまま置き、手を入れない | 同上 | `imported`、`do not edit` |
| FL4 | `@` を付ける理由と、分ける理由 | 同上 | `sorts`、`licence` |
| FL5 | 種類別フォルダ 14 種の名前と用途 | `## Asset Type Folders` | 14 の名前（`` `Scenes`: `` の形） |
| FL6 | `Models` と `Meshes` は 1 つ。決まっていないときは確認する | 同上 | `choose one`、`ask the user` |
| FL7 | 使うまで作らない | 同上 | `only when you first need it` |
| FL8 | `Scripts` の最上位は `Core` と `Presentation`。`noEngineReferences` | `## Scripts` | `Core`、`Presentation`、`noEngineReferences` |
| FL9 | 参照の向きは `Presentation` → `Core` | 同上 | `may reference`、`must not reference` |
| FL10 | その下は機能名。`UI` の下は画面や部品ごと | 同上 | `by feature`、`child folder` |
| FL11 | `Scripts` に番号をつけない | 同上 | `Do not number`、`digit` |
| FL12 | 機能名は、何に変化を与えるかで決める（3 つの分類と問い） | `## Feature Folders` | `what the code changes`、`UI/`、`Manager`、`disappear` |
| FL13 | 例のフォルダ名は、ゲームごとに置き換える | 同上 | `Replace`、`common to every game` |
| FL14 | Scene のパスと、番号 = `buildIndex` | `## Screens` | `Scenes/<buildIndex>_<Name>/`、`buildIndex` |
| FL15 | `Scripts` と `Scenes` 以外は画面ごとに分ける | 同上 | `Prefabs/3_InGame/` |
| FL16 | 共通は `<Type>/100_Common/` | 同上 | `100_Common` |
| FL17 | 名前空間: プロジェクト名で始め、`@` と `Scripts` を含めない | `## Namespaces` | `MyGame.Core.Player`、`without the` |
| FL18 | `unity-style.md` の規則を、この配置に適用する | 同上 | `unity/unity-style.md` |
| FL19 | 公式規約より優先する（逆ドメイン名表記） | 同上 | `takes precedence over the official`、`reverse domain` |

IDs（FL）は、仕様書の優先度（P1〜P3）と別である。

## 2. 食い違いの判断

research R1 の E1。決定は、`spec.md` の Clarifications に記録済み。

## 3. 変更するファイル

| ファイル | 変更 |
|----------|------|
| `plugins/ludas-harness/rules/unity/folder-layout.md` | 新規 |
| `plugins/ludas-harness/rules/index.md` | `# unity` の節に 1 行 |
| `plugins/ludas-harness/rules/SOURCE.md` | 3 行目の文を、実態に合わせる |
| `plugins/ludas-harness/.claude-plugin/plugin.json` | 版 0.6.0 |
| `docs/rules-ja/unity/folder-layout.md` | 新規（訳。スタンプ） |
| `README.md` | 0.6.0 の段落。機能の一覧に「006: Unity ルートのフォルダ構成の規則」 |
| `tests/okf-helpers.mjs` | `KEPT_FILES`、`ROUTE_FILES`、`FOLDER_LAYOUT_HEADINGS`、`FOLDER_LAYOUT_ITEMS` |
| `tests/okf-bundle.test.mjs`、`okf-index.test.mjs`、`source-record.test.mjs`、`translation.test.mjs`、`manifest.test.mjs` | 数と版 |
| `tests/unity-folder-layout.test.mjs` | 新規 |

## 4. 範囲外

利用者の判断で、`Resources`、`Plugins`、`Editor`、`Editor Default Resources`、`Gizmos`、`StreamingAssets` は、規則に書かない（spec の Clarifications）。

## 5. 変えないファイル

公式の要約 7 件、既存の 6 つの `coding-style.md`（本文）、`routes.json`、`ludas-rules.mjs`、`tools/rules-ja.mjs`、`config/deny.json`、`skills/setup`、`specs/001`〜`specs/005`。

## 6. 検査の語

| 語 | 意味 |
|----|------|
| 項目 | 規則の 1 つの決まり。FL1〜FL19 |
| marker | 項目が、規則のファイルの該当の節に書かれていることを、機械で確かめるための語 |
| 種類別フォルダ | `Assets/@<ProjectName>/` の直下に置く 14 種のフォルダ |
