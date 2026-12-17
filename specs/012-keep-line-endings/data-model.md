# Data Model: 既存のファイルの改行コードと BOM を変えない規則

この機能は、データを持たない。変えるのは、rules の文章と、それを見張るテストだけである。ここでは、足す節の項目（EL1〜EL7）と、直す既存の期待値を定める。

## 1. 足す節の項目

節の名前は「Existing Files」。`rules/common/coding-style.md` の最後（「Separator Format」の後）に置く。本文の英語は、[contracts/existing-files-rule-text.md](contracts/existing-files-rule-text.md) に固定する。

| ID | 内容 | 満たす要件 |
|----|------|------------|
| EL1 | 節の導入の 1 行（対象は、変更するときにすでにあるファイル） | FR-001、FR-008 |
| EL2 | 改行コードと BOM を、変更の前後で変えない。CRLF を LF にせず、BOM を落とさない | FR-001 |
| EL3 | 理由: 行単位の差分で管理するところ（例: Perforce）では、改行コードが変わるとファイル全体が変更になる。`p4 diff -ds` と submit | FR-002 |
| EL4 | 手段ごとの違い: `Edit` は CRLF と BOM を保つ。Git Bash の `sed -i` と、既存のファイルへの `Write` は CRLF を LF に変える。`Write` は BOM も落とすことがある | FR-003 |
| EL5 | スクリプトでしか書き換えられないときは、始める前に利用者に確認する | FR-004 |
| EL6 | 書き換えの前後の確認: bash のコードブロック（`wc -c` と `tr -d '\r'` で CR の数を数え、`head -c 3` と `od` で BOM を確かめる）と、結果の読み方（前後で同じ。減っていれば LF に変わった行がある。元が CRLF で 0 なら、全体が LF。元に戻す） | FR-005、FR-007 |
| EL7 | 新しいファイルは対象外。BOM は、言語ごとの規則に従う | FR-008 |

## 2. 足す、または直すファイル

| ファイル | 変更 |
|----------|------|
| `plugins/ludas-harness/rules/common/coding-style.md` | 節「Existing Files」を最後に足す。`description` の末尾に、`existing files` を足す |
| `plugins/ludas-harness/rules/index.md` | common の一覧の説明文を、`description` と同じにする |
| `plugins/ludas-harness/rules-ja/common/coding-style.md` | 節「既存のファイル」を、同じ位置に足す。`stamp` でハッシュを更新 |
| `GLOSSARY.md` | **既存のファイルの形**を足す（日本語で書く文章の規則に従う） |
| `plugins/ludas-harness/.claude-plugin/plugin.json` | 版を 0.12.0 にする |
| `README.md`、`CHANGELOG.md` | 0.12.0 の段落と項目を足す |

`description` の新しい値（common）:

```text
Project-specific rules shared by all languages: source file format, grouping, responsibility, error reporting, naming, layout, comments, import order, declaration order, local variables, and existing files.
```

実装時に、現在の値（`...import order, declaration order, and local variables.` の形）を読んで、`and local variables` を `local variables, and existing files` に直す（現在の文字列は、`tests/added-rules-common.test.mjs` と `tests/imported-rules-common.test.mjs` に、完全一致で書かれている）。

## 3. 直す既存の期待値（節を足すと、ずれるもの）

| ファイル | 直す内容 |
|----------|----------|
| `tests/okf-helpers.mjs` | `CODING_STYLE_HEADINGS` の `common/coding-style.md` の末尾に、`Existing Files` を足す |
| `tests/added-rules-common.test.mjs` | `description` の完全一致を、新しい値にする |
| `tests/imported-rules-common.test.mjs` | `description` の完全一致を、新しい値にする |
| `tests/manifest.test.mjs` | 版 0.12.0、README の 0.12.0 の段落 |

直さないもの: `KEPT_BODY`（`coding-style-trim.test.mjs`）と `BODY_PREFIX`（`summaries-unchanged.test.mjs`）は、本文の先頭を見張る。節を末尾に足すので、そのまま通る。

## 4. 新しいテスト（`tests/keep-line-endings.test.mjs`）

| 見張るもの | 項目 |
|------------|------|
| 節が、「Separator Format」の直後にある（最後の節であることは見張らない。後の機能が節を後ろに足しても、壊れない） | EL1 |
| 改行コードと BOM を変えない（CRLF、LF、BOM の語） | EL2 |
| 理由: `Perforce`、`p4 diff -ds`、whole file | EL3 |
| 手段: `Edit`、`sed -i`（Git Bash）、`Write`、BOM を落とすことがある | EL4 |
| 事前の確認（ask the user、before） | EL5 |
| コードブロック（`wc -c`、`tr -d '\r'`、`od`）と、結果の読み方（前後で比べる）。ブロックを実際に動かして、CRLF+BOM、LF、部分的な変換の結果を確かめる | EL6 |
| 新しいファイルは対象外 | EL7 |
| `description` と `index.md` の一致 | 契約 |
| 日本語訳: 節の位置、コードブロックが英語と同じ、必須の語 | FR-010 |
| 公式規約の要約と `SOURCE.md` に、この節の語がない | FR-009 |
