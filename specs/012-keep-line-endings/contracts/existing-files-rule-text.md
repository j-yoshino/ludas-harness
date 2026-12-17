# Contract: 「Existing Files」の本文

この契約は、`rules/common/coding-style.md` に足す英語の本文と、日本語訳の本文を固定する。実装は、この文のとおりに書く。直すときは、この契約を先に直す。

## 英語（`rules/common/coding-style.md`、最後に足す）

````markdown
## Existing Files

Applies to every file that already exists when you change it:

- Keep the line ending and the BOM of the file as they are. Do not change CRLF to LF, and do not drop the BOM. A file whose lines end differently keeps each line as it is; do not make them uniform.
- Where files are managed by line-based differences (for example, Perforce), a changed line ending makes the whole file a change. `p4 diff -ds` then reports the whole file as changed, and a submit puts every line into the history.
- Change the file with `Edit`, which keeps both the CRLF and the BOM. In Git Bash, `sed -i` and `Write` over an existing file change CRLF to LF, and `Write` may also drop the BOM.
- When only a script can change the file, ask the user before you start.
- Check the file before and after the script with the commands below (set `file` to the path of the file):

```bash
file=path/to/file
size=$(wc -c < "$file")
nocr=$(tr -d '\r' < "$file" | wc -c)
echo $((size - nocr))
head -c 3 "$file" | od -An -tx1
```

- The first number is the count of CR characters. It must be the same before and after: a smaller number means that lines became LF, and 0 for a file that was CRLF means that the whole file became LF. The last line shows the first 3 bytes: `ef bb bf` is a BOM, and it must stay. Restore the CRLF and the BOM if either changed.
- A new file is not covered by this rule. Its BOM follows the rule of its language.
````

注: 実装では、4 つのバッククォートの外側の囲みを除いた中身を、そのまま書く。コードブロックの中は、3 つのバッククォートで囲む。

## 日本語訳（`rules-ja/common/coding-style.md`、最後に足す）

````markdown
## 既存のファイル

変更するときに、すでにあるファイルすべてに適用する。

- ファイルの改行コードと BOM は、そのまま保つ。CRLF を LF に変えず、BOM を落とさない。改行が混ざったファイルは、各行をそのまま保ち、そろえない。
- 行単位の差分でファイルを管理するところ（たとえば Perforce）では、改行コードが変わると、ファイル全体が変更になる。`p4 diff -ds` は、ファイル全体を変更として報告し、submit すると、すべての行が変更履歴に入る。
- ファイルは、`Edit` で変える。`Edit` は、CRLF と BOM の両方を保つ。Git Bash の `sed -i` と、既存のファイルへの `Write` は、CRLF を LF に変える。`Write` は、BOM も落とすことがある。
- スクリプトでしか書き換えられないときは、始める前に、利用者に確認する。
- スクリプトの前と後に、次のコマンドでファイルを確かめる（`file` には、ファイルのパスを入れる）。

```bash
file=path/to/file
size=$(wc -c < "$file")
nocr=$(tr -d '\r' < "$file" | wc -c)
echo $((size - nocr))
head -c 3 "$file" | od -An -tx1
```

- 1 行目の数は、CR の数で、前と後で同じでなければならない。数が減っていれば、LF に変わった行があり、元が CRLF のファイルで 0 なら、ファイル全体が LF になっている。最後の行は、先頭の 3 バイトで、`ef bb bf` は BOM であり、残っていなければならない。どちらかが変わっていたら、CRLF と BOM を元に戻す。
- 新しいファイルは、この規則の対象ではない。BOM は、言語ごとの規則に従う。
````

## 構造の対応

- 英語と日本語訳は、見出し 1 つ、箇条書き 7 つ（コードブロックをはさんで 2 つに分かれる箇条書きを含む）、コードブロック 1 つで同じ。コードブロックの中身は、英語と同じ。
- 箇条書きの数: 英語は 7（主文、理由、手段、確認、検出の導入、読み方、新しいファイル）。
