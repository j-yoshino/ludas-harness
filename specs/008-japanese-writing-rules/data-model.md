# Data Model: 日本語で書く文章の表記規則

## 1. 追加する項目

すべて、新しいファイル `common/japanese-writing.md` に置く。「marker」は、自動の検査が探す語（大文字小文字を区別する）。

| # | 項目 | 節の見出し | marker |
|---|------|------------|--------|
| JW1 | 規則の対象: コメント、ドキュメント、コミットメッセージ、PR の本文、issue、チャットの 6 種 | `## Scope` | `comments`、`documents`、`commit messages`、`pull request`、`issues`、`chat` |
| JW2 | 語尾が `-er`、`-or`、`-ar` の語は、長音符を付けたカタカナで書く | `## Long Vowel Marks` | `-er`、`-or`、`-ar` |
| JW3 | 長音の例: コンピューター、コンストラクター | 同上 | `コンピューター`、`コンストラクター` |
| JW4 | 日本語の文字（かなと漢字）と、半角の英数字の間に、半角スペースを入れる（全角の句読点とかっこは「全角文字」だが、JW6 で別に扱うので、この規則の対象にしない。レビュー指摘 1） | `Put a half-width space between Japanese text (kana or kanji) and a half-width letter or digit` |
| JW5 | 半角スペースの例: `12 時 00 分 00 秒`、`私は NuGet パッケージをインストールした` | 同上 | `12 時 00 分 00 秒`、`NuGet パッケージ` |
| JW6 | 全角の句読点とかっこの隣には、半角スペースを入れない | 同上 | `punctuation`、`brackets` |
| JW7 | 例外: コードブロック、識別子、URL、パスは対象外 | `## Exceptions` | `code blocks`、`identifiers`、`URLs`、`paths` |
| JW8 | 例外: 固有名詞、公式の用語、引用は、原文のまま | 同上 | `proper nouns`、`quotations`、`as written` |
| JW9 | 日本語のコメントは全ルートで許す。公式規約（Unreal Engine の US English）より優先する | `## Japanese Comments` | `every route`、`takes precedence over the official`、`US English` |

## 2. 変えるファイル

| ファイル | 変更 |
|----------|------|
| `plugins/ludas-harness/rules/common/japanese-writing.md` | 新規（`type: Rule`、`description`、`paths` なし） |
| `plugins/ludas-harness/rules/common/coding-style.md` | Comments 節の、「日本語でコメントを書くとき」の 1 項目を消す |
| `plugins/ludas-harness/rules/unreal/coding-style.md` | Comments の参照の 1 文を、新しいファイルを指すように直す |
| `plugins/ludas-harness/rules/csharp/coding-style.md` | Comments の参照の 1 文を、同じく直す |
| `plugins/ludas-harness/rules/index.md` | `# common` に、新しいファイルの 1 行 |
| `plugins/ludas-harness/rules/SOURCE.md` | 3 行目の「7つのファイル」を、8 つ（`japanese-writing.md` を含む）に直す |
| `docs/rules-ja/common/japanese-writing.md` | 新規（訳、スタンプ） |
| `docs/rules-ja/common/coding-style.md`、`unreal/coding-style.md`、`csharp/coding-style.md` | 訳を直し、スタンプし直す |
| `plugins/ludas-harness/.claude-plugin/plugin.json`、`README.md` | 版 0.8.0、0.8.0 の段落 |
| `tests/` | research.md §4 のとおり |

## 3. 変えないもの

公式の要約 7 件、`routes.json`、`cpp/`、`go/`、`rust/`、`unity/` の rules、`scripts/`、`skills/`、`tools/`、`specs/001`〜`specs/007`、`common/coding-style.md` の先頭 2970 文字。
