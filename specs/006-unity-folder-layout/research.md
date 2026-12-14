# Phase 0 Research: Unity ルートのフォルダ構成の規則

調べた事実と、決めたこと。判断が必要だった食い違いは、ユーザーが決めた内容を記録する（FR-014）。

## R1. 新しい規則と、公式規約の要約の食い違い

新しい規則（制作物と取り込み、種類別、`Scripts`、機能名、画面ごと、名前空間）を、Unity ルートに届く 3 つの要約（`unity/unity-style.md`、`csharp/ms-coding-conventions.md`、`csharp/ms-identifier-names.md`）と、`common/coding-style.md`、`csharp/coding-style.md` に突き合わせた。

### 食い違い（ユーザーが決めた。spec の Clarifications に記録する）

| ID | 新しい規則 | 食い違う記述 | 決定 |
|----|------------|--------------|------|
| E1 | 名前空間の先頭を、プロジェクト名（`@` を除く）にする（`MyGame.Core.Player`） | `csharp/ms-identifier-names.md`「Name namespaces descriptively, using reverse domain name notation」 | 新しい規則を採用。`unity/unity-style.md` の例（`MyGame.AI`、`MyGame.UI`）と同じ形で、組織名を足さない。規則に、公式規約より優先する旨を 1 行（`this rule takes precedence over the official guideline`） |

E1 は、plan の中で見つけ、ユーザーが決めた。ほかに、食い違いは見つからなかった。

### 食い違いではない（両立する）項目

| 新しい規則 | 関連する記述 | 扱い |
|------------|--------------|------|
| 名前空間は、フォルダの階層と同じにする（`@` と `Scripts` を除く） | `unity/unity-style.md`「Mirror the folder structure in the namespace hierarchy」 | 一致。要約は、どのフォルダから始めるかを決めていないので、新しい規則が、`@プロジェクト名/Scripts/` の下から始めると、具体化する。矛盾ではない |
| 名前空間は、PascalCase で、記号を含めない | `unity/unity-style.md`「Write namespaces in PascalCase, with no underscores or special symbols」 | 一致。`@` は記号なので、名前空間には含めない（新しい規則は、`@` を除く） |
| `Scripts` のフォルダに番号をつけない | `unity/unity-style.md`（数字で始まる名前空間は、PascalCase の規則に合わない） | 一致。番号をつけない理由の裏づけになる |
| ファイルスコープの名前空間 | `csharp/ms-coding-conventions.md`「Declare namespaces file-scoped」 | 両立。宣言の形と、名前の決め方は、別の話 |
| 1 ファイルに 1 つの `MonoBehaviour`、ファイル名をクラス名にする | `unity/unity-style.md`「Allow one MonoBehaviour per file」 | 両立。置くフォルダの規則と、ファイル名の規則は、別の話 |
| 名前空間の PascalCase | `csharp/ms-identifier-names.md`「Use PascalCase for types, namespaces and every public member」 | 一致 |
| `Resources` は必要なときだけ使う | 要約に、`Resources` の記述はない | 該当なし |
| `Editor`、`Plugins` は、Unity が特別扱いする名前 | 要約に、特別なフォルダの記述はない | 該当なし。置き場所の制約は、R9 |

### 規則に書かない項目

| 項目 | 理由 |
|------|------|
| `Scripts` の下の、機能名のフォルダの一覧（`Player`、`Enemy` など） | ゲームごとに違う。例として示すだけで、規則にしない（FR-011） |
| 種類別フォルダの下の階層（`Audio` を `BGM` と `SE` に分けるなど） | 最上位だけを決める。Issue 65 の範囲 |
| 既存のプロジェクトのフォルダの移行 | 範囲外（spec の Assumptions） |

## R2. 新しいファイルの名前と置き場所

- **決定**: `rules/unity/folder-layout.md`。種別は `Rule`。
- **理由**: 既存の `Rule` の名前は、セットごとの `coding-style.md`（コードの書き方）。この機能の内容は、フォルダの置き場所で、コードの書き方ではないので、`coding-style.md` の名前にはしない。機能の名前（`unity-folder-layout`）と合う。
- **却下した案**: `unity/coding-style.md`（内容と名前が合わない。既存の 6 つの `coding-style.md` の見出しの検査も、7 つ目を想定していない）。`common/` に置く案（Unity だけの規則なので、ほかのルートに届いてしまう。FR-002 に反する）。

## R3. 読み込み条件（`paths`）

- **決定**: `Assets/**` の 1 つだけ。
- **理由**: フォルダ構成の規則は、`Assets/` の下のファイルを作るとき、動かすときに要る。`**/*.cs` だと、画像やシーンなど、スクリプト以外を置くときに読み込まれない。`Assets/**` なら、すべての種類のアセットを覆う。`common/coding-style.md` のように `paths` を持たない案（常に読み込む）は、Unity 以外の作業にも読み込まれるので、却下した。
- **確かめること**: `Assets/**` は、003 の固定の形（`paths` は、二重引用符で囲んだ文字列の一覧）で書ける。

## R4. 導入の仕組みへの影響

- **事実**: `ludas-rules.mjs` は、ルートの `ruleSets` のディレクトリにある `.md` を、すべて列挙する（`readdirSync`）。ファイルを足すだけで、`unity` のルートに届く。`routes.json` と、スクリプトは、変えなくてよい。
- **導入済みの環境**: 版を上げて更新すると、導入計画で、新しいファイルが `add` になる。旧い版の導入先は、ほかのファイルと同じ扱い。
- **決定**: スクリプト、`routes.json`、`tools/rules-ja.mjs` は、変えない（FR-002）。

## R5. 数が変わるテスト

新しいファイルで、ファイルの数を固定したテストが変わる。次のテストを、先に直す（Red）。

| テスト | 変わる点 |
|--------|----------|
| `tests/okf-helpers.mjs` | `KEPT_FILES` に 1 行（14 ファイル）。`ROUTE_FILES.unity` に 1 行。`CODING_STYLE_HEADINGS` は、6 つの `coding-style.md` のままで変えない。新しいファイルの見出しの一覧を足す（`FOLDER_LAYOUT_HEADINGS`） |
| `tests/okf-bundle.test.mjs` | description の重複なし: 13 → 14 |
| `tests/okf-index.test.mjs` | リンクの一覧: 13 → 14 |
| `tests/source-record.test.mjs` | 残るファイル: 13 → 14。`.md` の計: 15 → 16 |
| `tests/translation.test.mjs` | 13 ファイル → 14 ファイル（公式規約の要約 7 ＋ `coding-style.md` 6 ＋ フォルダ構成 1） |
| `tests/route-files.test.mjs` | `ROUTE_FILES` から求める。unity に 1 ファイル |
| `tests/manifest.test.mjs` | 版 0.6.0。README の段落 |
| `tests/summaries-unchanged.test.mjs` | 変えない（要約 7 件が、変わっていないことを守る） |
| 新規 `tests/unity-folder-layout.test.mjs` | 項目ごとの marker（data-model §1）と、優先の 1 行、`paths`、ルート |

## R6. `/ludas-harness:setup`（FR-018）

- **事実**: `skills/setup/SKILL.md` は、ルートを選ばせ、スクリプト `ludas-rules.mjs` に、rules のコピーを任せる。コピーしたファイルは、導入先で変更されると、更新の対象から外れる（`keep-modified`）。
- **決定**: 変えない。プロジェクト名は、規則に「利用者に確認する」と書くだけにする（spec の Clarifications）。名前を導入先のファイルに書き込む方式は、別の機能で設計する。

## R7. plan で見つけた、仕様の穴

| ID | 内容 | 決定 |
|----|------|------|
| G1 | `Editor` のスクリプトの名前空間が、仕様にない | （取り下げ。範囲外）ユーザーが決めた: プロジェクト名 + `Editor` + 階層（`@MyGame/Editor/Tools/` → `MyGame.Editor.Tools`）。spec の FR-013 に足す |
| G2 | `rules/SOURCE.md` の 1 文が、「5 つの `coding-style.md`（種別 `Rule`）」と書いており、すでに実態（6 つ）と合っていない | 新しいファイルを足すので、この文を実態に合わせて直す（`Rule` の独自規則のファイルは、7 つ）。テストが文面を固定していないかは、実装で確かめる |

## R8. 日本語訳

- `docs/rules-ja/unity/folder-layout.md` を新しく作り、`node tools/rules-ja.mjs stamp unity/folder-layout.md` で、ハッシュを書く。`check` は、14 ファイルで成功する。
- 訳の形は、機能 004、005 と同じ。見出し、箇条書き、コードブロックの数を、英語と合わせる。コード、識別子、フォルダ名は、原文のまま。

> **範囲の変更**: 利用者の判断で、`Resources`、`Plugins`、`Editor`、`Editor Default Resources`、`Gizmos`、`StreamingAssets` は、この機能で扱わない（spec の Clarifications）。以下の R7 の G1、G3、G4 と、R9 の表のうち、これらに関する行は、記録として残すが、規則には反映しない。

## R9. Unity の公式ドキュメントの確認（`Editor` と特別なフォルダ）

Unity 6000.6 のマニュアルを読んだ（2026-12-13）。出典は、次の 5 ページ。

- P1: https://docs.unity.com/ja-jp/engine/6000.6/manual/get-started/project-configuration/special-folders
- P2: https://docs.unity.com/ja-jp/engine/6000.6/manual/programming-environment/script-compilation/assembly-definition-files/script-compile-order-folders
- P3: https://docs.unity.com/ja-jp/engine/6000.6/manual/programming-environment/script-compilation/assembly-definition-files/class-assembly-definition-importer
- P4: https://docs.unity.com/ja-jp/engine/6000.6/manual/programming-environment/script-compilation/assembly-definition-files/assembly-definitions-referencing
- P5: https://docs.unity.com/ja-jp/engine/6000.6/manual/programming-environment/script-compilation/assembly-definition-files/assembly-definitions-creating

| 事実 | 出典 | 規則への影響 |
|------|------|--------------|
| `Editor` フォルダは、`Assets` の直下でも、どの階層でも有効。数に制限がない | P1 | `@プロジェクト名/Editor` に置いてよい（spec の決定と矛盾しない） |
| `Editor` のスクリプトは、エディタ専用のアセンブリ（`Assembly-CSharp-Editor`）に入り、ビルドには含まれない。`Editor` 内の `MonoBehaviour` は、GameObject に付けられない | P1、P2 | `Editor` を、`Scripts` の外に分ける理由になる |
| assembly definition は、「Platforms」で「Any Platform」を外し、Editor だけを含めると、エディタ専用にできる。ほかのフォルダの Editor スクリプトは、asmref で、その asmdef を指す | P5 | FL24: `Editor` に、Editor だけの assembly definition を置く |
| 既定のアセンブリは、assembly definition のアセンブリを、自動で参照する（Auto Referenced）。assembly definition は、既定のアセンブリを参照できない | P3、P4 | `Editor` の assembly definition が、`Core` と `Presentation` を参照できる。逆はできない |
| 「No Engine References」を有効にすると、`UnityEngine` と `UnityEditor` への参照が、アセンブリに足されない | P3 | `Core` の `noEngineReferences` の裏づけ（FL11） |
| `Editor Default Resources`、`Gizmos`、`StreamingAssets` は、プロジェクトに 1 つで、`Assets` の直下だけ | P1 | 規則にしない（利用者の判断で、この機能の範囲外にした。G4） |
| `Resources` は、数に制限がなく、どの階層でも有効。ビルドの大きさが増える | P1 | `@プロジェクト名/Resources` に置いてよい。必要なときだけ使う（FL8） |
| `Plugins` は、サードパーティのプラグイン用。`Assets` のどこに置くかは、ページに書かれていない | P1、P2 | 取り込んだプラグインは、`@プロジェクト名` の外（取り込まれた階層のまま）。自作の `Plugins` を `@プロジェクト名` の下に置いてよいかは、確認できなかった |

確認できなかったこと。

- ビルドに入るコードが `UnityEditor` を使うとどうなるか、`#if UNITY_EDITOR` の使い方は、読んだページに書かれていなかった。規則には書かない。
- assembly definition がある `Editor` フォルダで、フォルダ名が意味を失うかは、ページに直接の記述がなく、推測にとどまる。規則には、フォルダ名と assembly definition の両方で、`Editor` を分ける形で書く。

### R7 への追記

| ID | 内容 | 決定 |
|----|------|------|
| G3 | `Editor` の assembly definition が、仕様にない | （取り下げ。範囲外） |
| G4 | `Editor Default Resources`、`Gizmos`、`StreamingAssets` が `Assets` の直下だけで、「制作物は `@プロジェクト名` の下だけ」と衝突する | 利用者が、ややこしいので、この機能で扱わないと決めた。規則に書かない。必要になったら、別の機能で足す |
