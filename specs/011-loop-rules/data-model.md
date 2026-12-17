# Data Model: ループの書き方の規則（C++ と C#）

この機能は、実行時のデータを持たない。足すのは、rules の文章である。ここでは、足す項目と、自動の検査が探す語を決める（機能 004 の `ADDED_ITEMS` と同じ形）。

## 1. 足す項目

置き場所は、`rules/` からの相対パス。節の見出しは、すべて `Loops`。語は、大文字小文字を区別しない正規表現。

| ID | 置き場所 | 内容 | 検査が探す語 |
|----|----------|------|--------------|
| LP1 | `cpp/coding-style.md` | 無限ループは `while (1)` と書く。`while (true)`、`for (;;)`、`do` は使わない | `while (1)`、`while (true)`、`for (;;)`、`` `do` loop `` |
| LP2 | `csharp/coding-style.md` | 無限ループは `while (true)` と書く。`for (;;)` と `do` は使わない | `while (true)`、`for (;;)`、`` `do` loop `` |
| LP3 | `cpp/coding-style.md` | 抜ける条件を、ループの本体に `if` で書き、`break` で抜ける | `loop body`、`break`、`so that the exit`（理由の文） |
| LP4 | `csharp/coding-style.md` | 同上 | `loop body`、`break`、`so that the exit`（理由の文） |
| LP5 | `cpp/coding-style.md` | 公式規約との関係（公式に規則がないこと、ES.87、ES.77、この規則が優先すること） | `ES.87`、`ES.77`、`takes precedence over the official` |
| LP6 | `cpp/coding-style.md`、`csharp/coding-style.md` | コード例。C++ は `while (1)`、C# は `while (true)`。例の中に `break` がある | コードブロック内の `while (1)` / `while (true)`、`break;` |

## 2. 規則の置き場所と順序

- 節「Loops」は、「Control Statements」の直後に置く。
- C# では、「Line Breaks in Conditions」の直後（「Using Directives」の前）に置く。機能 004 の完了時点の本文（先頭の 1331 文字。`tests/summaries-unchanged.test.mjs` が見張る）を変えないためである。
- 節の中の順序は、無限ループの書き方（LP1、LP2）→ 抜ける条件（LP3、LP4）→ コード例（LP6）→（C++ だけ）公式規約との関係（LP5）。

## 3. 変わる既存の期待値

| 場所 | 変更 |
|------|------|
| `tests/okf-helpers.mjs` の `CODING_STYLE_HEADINGS` | C++ は「Control Statements」の次に、C# は「Line Breaks in Conditions」の次に `Loops` を足す |
| `rules/cpp/coding-style.md`、`rules/csharp/coding-style.md` の `description` と、`rules/index.md` の一覧 | C++ は `control statements` のあとに、C# は `line breaks` のあとに、`loops` を足す（3 か所の文字列がそろう） |
| `tests/added-rules-lang.test.mjs`、`tests/imported-rules-lang.test.mjs` の `description` の期待値 | 同じ文字列に直す |
| `tests/manifest.test.mjs` | 版を 0.11.0 に、README の段落と CHANGELOG の項目の確認を足す |

## 4. 変えないもの

公式規約の要約 7 件、`rules/SOURCE.md`、`config/routes.json`、スクリプト `ludas-rules.mjs`、スキル、過去の仕様（001〜010）。
