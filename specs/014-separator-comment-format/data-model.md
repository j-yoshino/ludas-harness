# Data Model: 区切りコメントの形式 `//---< 名前 >---`

この機能は、データを持たない。変えるのは、rules の文章と、それを見張るテストだけである。ここでは、直す項目（SF1〜SF6）と、直す既存の期待値を定める。

## 1. 直す項目

英語と日本語訳の本文は、[contracts/separator-rule-text.md](contracts/separator-rule-text.md) に固定する。

| ID | 場所 | 内容 | 満たす要件 |
|----|------|------|------------|
| SF1 | `common` の「Separator Format」 | 形を `//---< Screen >---` で示す。「`<` と `>` は、そのまま書く。グループの名前になるのは、名前の部分だけ」と文で書く。置き換えの記号（`<name>`）は使わない | FR-001、FR-003、FR-005 |
| SF2 | 同じ節 | 理由（1 行）: `<` と `>` で、名前の始まりと終わりが分かり、`//------` のような罫線のコメントと見分けが付く。検索のしやすさは書かない | FR-004 |
| SF3 | 同じ節 | 既存の古い形（`//--- Screen ---`）を、この規則のためだけに書き直さない。新しく書くときと、変更するときは、新しい形にする | FR-002 |
| SF4 | `cpp` の「Feature Groups」の 1 つ目の行 | 区切りコメントを `//---< Screen >---`（`common` の形のとおり）と書く。使う場所と書き方（字下げ、直後の空行）は、変えない | FR-003、FR-006 |
| SF5 | 同じ節のハイフンの行 | 「`//` の直後と `>` の直後に、ちょうど 3 本ずつ。`<` と名前の間、名前と `>` の間に、半角スペースを 1 つずつ」に直す。桁を揃える埋め草は入れない | FR-001、FR-006 |
| SF6 | 同じ節の例のコード | `//--- Screen ---` と `//--- Inventory ---` を、`//---< Screen >---` と `//---< Inventory >---` にする | FR-007 |

## 2. 足す、または直すファイル

| ファイル | 変更 |
|----------|------|
| `plugins/ludas-harness/rules/common/coding-style.md` | SF1〜SF3。箇条書きは 1 つから 3 つになる |
| `plugins/ludas-harness/rules/cpp/coding-style.md` | SF4〜SF6。箇条書きと節の数は、変わらない |
| `plugins/ludas-harness/rules-ja/common/coding-style.md`、`rules-ja/cpp/coding-style.md` | 同じ内容に直し、`stamp` でハッシュを更新 |
| `GLOSSARY.md` | **区切りコメント**を足す（日本語で書く文章の規則に従う） |
| `plugins/ludas-harness/.claude-plugin/plugin.json` | 版を 0.14.0 にする |
| `README.md`、`CHANGELOG.md` | 0.14.0 の段落と項目を足す |

`description` と `rules/index.md` は、変えない（節の名前の一覧で、変わらない）。

## 3. 直す既存の期待値

| ファイル | 直す内容 |
|----------|----------|
| `tests/imported-rules-common.test.mjs` | 「区切りコメントの形式は、全言語で …」の期待値を、`//---< Screen >---` と `every language` にする（`//--- <name> ---` の一致を外す） |
| `tests/manifest.test.mjs` | 版 0.14.0、README の 0.14.0 の段落 |

直さないもの: `tests/okf-helpers.mjs` の `CP6`（`/\/\/---/`。`//---<` にも一致する）、`BODY_PREFIX`、`KEPT_BODY`（節の位置が、本文の先頭の外）、`CODING_STYLE_HEADINGS`（節は足さない）、C++ の `description` の完全一致（変えない）。

## 4. 新しいテスト（`tests/separator-comment-format.test.mjs`）

| 見張るもの | 項目 |
|------------|------|
| `common` の「Separator Format」に `//---< Screen >---`、`every language`、`Write \`<\` and \`>\` as they are` があり、置き換えの記号 `<name>` がない | SF1 |
| 同じ節に、`ruled line comment`、`//------` があり、検索（`search`、`grep`）の語がない | SF2 |
| 同じ節に、古い形 `//--- Screen ---` を書き直さない旨と、新しい形を使う旨がある。箇条書きは 3 つ | SF3 |
| `cpp` の「Feature Groups」の本文に `//---< Screen >---` があり、`<name>` がない | SF4 |
| 同じ節に、`three hyphens after`、`after \`>\`` がある | SF5 |
| 例のコードが `//---< Screen >---` と `//---< Inventory >---` で、古い形がない。`rules/` 全体で、古い形 `//--- ` は、SF3 の 1 か所だけ | SF6 |
| 公式規約の要約 7 件と `SOURCE.md` に、新しい形がない | FR-008 |
| 日本語訳: 同じ位置、コードブロックが英語と同じ、箇条書きの数が同じ、必須の語（`<` `>` は書く文字、罫線、書き直さない） | FR-009 |
