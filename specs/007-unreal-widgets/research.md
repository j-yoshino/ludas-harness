# Research: Unreal のウィジェットの規則

## 1. 公式の要約との食い違い（FR-005、SC-004）

対象: `unreal/epic-coding-standard.md`、`cpp/core-guidelines.md`、`cpp/coding-style.md`、`common/coding-style.md`。

| 調べたこと | 結果 |
|------------|------|
| `BindWidget`、`BindWidgetOptional`、`Transient`、ウィジェット（UMG）に触れる記述 | なし。Epic の要約に、`S` 接頭辞（Slate のウィジェット）の 1 行があるだけで、UMG の結び付けとは別の話 |
| `nullptr` の確認、`ensureAlways`、`check` に触れる記述 | なし。Epic の要約は、`NULL` ではなく `nullptr` を使う、とだけ書く（食い違わない） |
| `UPROPERTY` に触れる記述 | `unreal/coding-style.md` の Memory Management（`UObject` は `UPROPERTY` に入れる）と、Epic の列挙型の 1 行。新しい `Transient` の規則は、これに足すだけで、矛盾しない |

**決定**: 食い違いは、なし。「公式規約より優先する」の 1 行は、書かない。

## 2. 節の位置と見出し

- 決定: 見出しは `## Widgets`。`Integer Types` の後、`Local Variables` の前に置く。
- 理由: 既存の節は、機能 004 の順（建物の全体から細部）に並ぶ。`Local Variables` は、「Epic の標準に従う」という例外の節で、最後に置く流れを保つ。
- 検討した別案: `Bound Widgets` と `Cached Widgets` に分ける（Clarifications で却下。1 つの節にまとめる）。

## 3. 規則の内容の確認

- `BindWidget` は、子の WBP にその名前のウィジェットがないと、WBP のコンパイルが失敗する。`BindWidgetOptional` は、ないときに `nullptr` になる。これは、Issue 70 の記述で、Unreal の仕様と合う。
- `GetWidgetFromName` で取得したウィジェットは、`UObject` 型なので、`UPROPERTY` に入れる（Memory Management）。`Transient` は、保存しない印を、そこに足すだけ。
- 規則は、「使いまわす WBP の親クラス」を主な対象にする。単独の WBP でも、画面によってあるかないかが変わる場合は、同じ規則に従う。

## 4. 影響するテスト

| テスト | 影響 |
|--------|------|
| `tests/okf-helpers.mjs` の `CODING_STYLE_HEADINGS[unreal/coding-style.md]` | 見出しの一覧に `Widgets` を足す（順序つき） |
| `unreal/coding-style.md` の `description` を比べるテスト | `description` を変えるので、期待値を直す。`rules/index.md` の 1 行も同じ文字列にする |
| `tests/added-rules-unreal.test.mjs` | 新しい項目 W1〜W10 を足す |
| `tests/okf-bundle.test.mjs` ほか、ファイルの数を比べるテスト | ファイルを足さないので、変わらない（14） |
| `tests/manifest.test.mjs` | 版 0.7.0、README の 0.7.0 の確認に直す |
| `tests/summaries-unchanged.test.mjs` | 公式の要約は変えないので、そのまま通る |

`description` の文字列は、実装のとき、`grep` で期待値の出どころを洗い出し、1 つの出どころにそろえる（tasks で確認）。

## 5. setup への影響

なし。`ludas-rules.mjs` は、ルートのディレクトリの `.md` を列挙する。ファイルが増えないので、変わらない。導入済みの環境には、版が上がるので、更新が届く。

## 6. 仕様の穴

なし。Edge Cases は、spec に書いたとおり。
