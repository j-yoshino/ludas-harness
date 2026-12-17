# Contract: 「Existing Files」の本文

この契約は、`rules/common/coding-style.md` に足す英語の本文と、日本語訳の本文を固定する。実装は、この文のとおりに書く。直すときは、この契約を先に直す。

## 英語（`rules/common/coding-style.md`、最後に足す）

````markdown
## Existing Files

Applies to every file that already exists when you change it:

- Keep the line ending and the BOM of the file as they are. Do not change CRLF to LF, and do not drop the BOM.
- Where files are managed by line-based differences (for example, Perforce), a changed line ending makes the whole file a change. `p4 diff -ds` then reports the whole file as one change, and a submit puts every line into the history.
- Change the file with `Edit`, which keeps both the CRLF and the BOM. `sed -i` and other Bash commands, and `Write` over an existing file, change CRLF to LF, and `Write` also drops the BOM.
- When only a script can change the file, ask the user before you start.
- After the script, check that the file did not become all LF:

```bash
size=$(wc -c < "$file")
nocr=$(tr -d '\r' < "$file" | wc -c)
echo $((size - nocr))
```

- For a file that was CRLF, a result of 0 means that every CR is gone and the file became LF. Restore the CRLF.
- A new file is not covered by this rule. Its BOM follows the rule of its language.
````

注: 実装では、4 つのバッククォートの外側の囲みを除いた中身を、そのまま書く。コードブロックの中は、3 つのバッククォートで囲む。

## 日本語訳（`rules-ja/common/coding-style.md`、最後に足す）

````markdown
## 既存のファイル

変更するときに、すでにあるファイルすべてに適用する。

- ファイルの改行コードと BOM は、そのまま保つ。CRLF を LF に変えず、BOM を落とさない。
- 行単位の差分でファイルを管理するところ（たとえば Perforce）では、改行コードが変わると、ファイル全体が変更になる。`p4 diff -ds` は、ファイル全体を 1 つの変更として報告し、submit すると、すべての行が変更履歴に入る。
- ファイルは、`Edit` で変える。`Edit` は、CRLF と BOM の両方を保つ。`sed -i` などの Bash と、既存のファイルへの `Write` は、CRLF を LF に変え、`Write` は BOM も落とす。
- スクリプトでしか書き換えられないときは、始める前に、利用者に確認する。
- スクリプトのあとで、ファイルが LF だけになっていないかを確かめる。

```bash
size=$(wc -c < "$file")
nocr=$(tr -d '\r' < "$file" | wc -c)
echo $((size - nocr))
```

- 元が CRLF のファイルで、結果が 0 なら、CR がすべてなくなり、ファイルが LF になっている。CRLF に戻す。
- 新しいファイルは、この規則の対象ではない。BOM は、言語ごとの規則に従う。
````

## 構造の対応

- 英語と日本語訳は、見出し 1 つ、箇条書き 7 つ（コードブロックをはさんで 2 つに分かれる箇条書きを含む）、コードブロック 1 つで同じ。コードブロックの中身は、英語と同じ。
- 箇条書きの数: 英語は 7（主文、理由、手段、確認、検出の導入、読み方、新しいファイル）。
