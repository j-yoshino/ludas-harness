# Research: 既存のファイルの改行コードと BOM を変えない規則

## R1. 節の置き場所: `common/coding-style.md` のどこか

- **Decision**: `common/coding-style.md` の、最後（「Separator Format」の後）に、新しい節「Existing Files」を足す。
- **Rationale**: 規則は、すべてのルートに届く（clarify の決定）。`common` は、`paths` を持たず、常に読み込まれる。「Source File Format」に足す案もあるが、機能 003、004 の本文を見張るテスト（`tests/coding-style-trim.test.mjs` の `KEPT_BODY`、`tests/summaries-unchanged.test.mjs` の `BODY_PREFIX`）が、先頭の 2970 文字を変えないことを求める。「Source File Format」は、その中にある。末尾に足せば、これらを変えずに済む（機能 005 以降と同じ、「節を後ろに足す」）。
- **Alternatives considered**: (a) 「Source File Format」に項目を足す。見張るテストの期待値を変える必要があり、過去の仕様の本文を変える。却下。(b) 「Comments」の前（先頭の 2970 文字の直後）に足す。話題が離れる（Blank Lines の次）。却下。

## R2. 節の名前

- **Decision**: 「Existing Files」。
- **Rationale**: 規則の対象（既存のファイル）を、そのまま名前にする。新しいファイルは対象外（FR-008）なので、「Line Endings」のような、広い名前にしない。

## R3. 手段ごとの違いの根拠

- **Decision**: 規則には、Issue 83 の観察（`Edit` は CRLF と BOM を保つ。Git Bash の `sed -i` と、既存のファイルへの `Write` は、CRLF を LF に変える。`Write` は BOM も落とすことがある）を書く。レビューのときに、実機で確かめた結果は、`Edit` は CRLF と BOM の両方を保ち、`Write` は CRLF を LF に変えたが BOM は残し、Git Bash の `sed -i` は CR をすべて消した。そこで、`Write` の BOM は、「落とすことがある」と書く）。
- **Rationale**: これは、公式規約の記述ではなく、Issue の作成者が、Claude Code の道具で確かめた観察である。公式規約の要約には、書かない。規則の文では、「CRLF を LF に変える」と書き、一般的な性質として断定しすぎない。
- **Risk**: 道具の挙動は、Claude Code の更新で変わりうる。規則の主文は、「改行コードと BOM を変えない」で、手段の違いは、その実現のための注意として添える（変わっても、主文は成り立つ）。

## R4. 検出の確かめ方

- **Decision**: Issue の bash の例を、コードブロックで入れる。結果の読み方（元が CRLF のファイルで、結果が 0 なら、LF にそろっている）を、文で添える。
- **Rationale**: clarify の決定。`size - nocr` は、ファイルの CR の数である。元が CRLF のファイルで、書き換えたあとの CR の数が 0 なら、すべての CR を失っている。
- **Edge**: 元の CR の数が 0（もともと LF のファイル）なら、0 は異常ではない。規則の文に、「元が CRLF のファイルで」と限定して書く。

## R5. 新しいファイルと、既存の BOM の規則との関係

- **Decision**: 節に、「新しいファイルは、この規則の対象ではなく、BOM は、言語ごとの規則に従う」と 1 行で書く。既存の BOM の規則（C++ と C# の File Encoding、common の Source File Format）は、変えない。
- **Rationale**: 「既存のファイルは変えない」と「C++ と C# は BOM つきで保存する」は、対象（既存か新規か）が違うので、食い違わない。1 行書いておくと、読む人が迷わない。

## R6. 公式規約との関係

- **Decision**: 食い違いの記録は、要らない。Epic の C++ コーディング規約は、エンコード、BOM、改行コードに触れていない（Issue 83 の記述）。`SOURCE.md` と公式規約の要約は、変えない。

## R7. 日本語訳と版

- **Decision**: 訳は、`rules-ja/common/coding-style.md` の末尾に、同じ位置で、節「既存のファイル」を足す。`node tools/rules-ja.mjs stamp common/coding-style.md` でハッシュを更新する。版は 0.11.0 から 0.12.0 に上げ、README の版ごとの段落と、`CHANGELOG.md` の項目を足す（機能 010、011 と同じ）。
