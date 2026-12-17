# Contract: 区切りコメントの規則の本文

この契約は、直したあとの規則の本文を固定する。実装は、この文のとおりに書く。直すときは、この契約を先に直す。

形の定義（ハイフンの数、半角スペース、名前の置き換え）は、全言語に届く `common` に置く。`cpp` は、それに従う。

## 英語

### `rules/common/coding-style.md`「Separator Format」（箇条書き 4 つ）

````markdown
## Separator Format

- Write a group separator comment (Grouping) as `//---< Screen >---` in every language, with the same indent as the first member of the group. The C++ details are in `cpp/coding-style.md` (Feature Groups).
- Replace `Screen` with the name of the group, and write everything else as it is, including `<` and `>`. Write exactly three hyphens after `//` and three after `>`, and one half-width space between `<` and the name and between the name and `>`.
- The `<` and `>` show where the name starts and ends, so the separator is easy to tell from a ruled line comment such as `//------`.
- Do not rewrite an existing separator in the old form (`//--- Screen ---`) only for this rule. Use the new form for a separator you write or change.
````

### `rules/cpp/coding-style.md`「Feature Groups」（変える 2 行と、例のコード 2 行）

````markdown
- When a class drives several subsystems, its members fall into feature groups. Put a separator comment `//---< Screen >---` (the form of `common/coding-style.md`, Separator Format) above the first member of each feature group, with the same indent as the member, and one blank line after it, then the one-line comment of the member.
````

````markdown
- Write the hyphens and the spaces as `common/coding-style.md` (Separator Format) says. Do not pad the line to align columns.
````

例のコードの区切りは、`//---< Screen >---` と `//---< Inventory >---`。

## 日本語訳

### `rules-ja/common/coding-style.md`「区切りの形式」（箇条書き 4 つ）

````markdown
## 区切りの形式

- グループの区切りコメント（グルーピング）は、すべての言語で `//---< Screen >---` と書き、グループの先頭のメンバーと同じインデントにする。C++ の細目は、`cpp/coding-style.md`（機能グループ）のとおりである。
- `Screen` を、グループの名前に置き換える。ほかは、`<` と `>` も含めて、そのまま書く。ハイフンは、`//` の直後と `>` の直後に、ちょうど 3 本ずつ入れ、`<` と名前の間、名前と `>` の間に、半角スペースを 1 つずつ入れる。
- `<` と `>` で、名前の始まりと終わりが分かるので、`//------` のような罫線のコメントと、見分けが付きやすい。
- 既存の区切りコメントが古い形（`//--- Screen ---`）でも、この規則のためだけには書き直さない。新しく書くときと、変更するときは、新しい形にする。
````

### `rules-ja/cpp/coding-style.md`「機能グループ」

````markdown
- 複数のサブシステムを駆動するクラスでは、メンバーが機能グループに分かれる。各機能グループの先頭メンバーの上に、区切りコメント `//---< Screen >---`（`common/coding-style.md` の区切りの形式のとおり）を、そのメンバーと同じインデントで置く。直後に空行を 1 行入れ、そのメンバー自身の 1 行コメントを書く。
````

````markdown
- ハイフンと半角スペースは、`common/coding-style.md`（区切りの形式）のとおりに書く。桁を揃えるための埋め草は入れない。
````

同じ節の、`区切り線` の 3 か所は、`区切りコメント` に直す（用語集の「区切りコメント」にそろえる）。例のコードは、英語と同じ（`//---< Screen >---`、`//---< Inventory >---`）。

## 構造の対応

- 英語と日本語訳は、`common` の節の箇条書き 4 つ、`cpp` の節の箇条書きとコードブロックの数が、同じ。コードブロックの中身は、英語と同じ。
