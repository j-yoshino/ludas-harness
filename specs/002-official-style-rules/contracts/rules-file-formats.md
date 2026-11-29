# Contract: rules のファイルの形

要約のファイルと、日本語訳の形を定める。`tests/official-rules.test.mjs` と `tests/translation.test.mjs` が、この契約を検査する。

## 公式規約の要約のファイル（`rules/<セット>/<出典>.md`）

```markdown
---
paths:
  - "<glob>"
---
# <言語またはエンジン> — <出典の名前> (condensed)

> This file extends [common/coding-style.md](../common/coding-style.md) with <言語> specific content.
> **Source**: <出典の URL>
> **License**: <出典のライセンス>. This file is a condensed paraphrase, not a copy.
> **Retrieved**: <YYYY-MM-DD>
> **Citations**: <引用の形の説明。例: `(F.15)` = C++ Core Guidelines のルール ID>
> **Precedence**: <優先順位>

## <見出し>
- <自分の言葉の規則> (<出典の節>)
```

| 検査 | 内容 |
|------|------|
| frontmatter | 先頭が `---` で始まり、`paths:` と、1つ以上の glob がある |
| `extends` | `> This file extends [common/coding-style.md](../common/coding-style.md)` の行がある |
| `Source` | `> **Source**:` の行に `https://` で始まる URL があり、research の R4 の URL と一致 |
| `License` | `> **License**:` の行がある |
| `Retrieved` | `> **Retrieved**:` の行に `YYYY-MM-DD` がある |
| `Precedence` | `> **Precedence**:` の行がある |
| 行数 | 160行以下 |
| リンク | 相対リンクが、`rules/` の中の実在するファイルを指す |

**優先順位の書き方**:
- 言語の公式規約（`cpp`、`csharp`、`rust`、`go`）: `engine-specific rules > this file > the coding-style.md of this set.`
- エンジン固有（`unity`、`unreal`）: `this file > the language's official rules (…) > the coding-style.md.`

**書いてはならないこと**:
- 出典の文を、そのまま写すこと（機械では確かめられない。人が、出典と見比べて確かめる: ADR-0003）。
- ECC を名指しする記述（`ECC` という語、ECC のエージェント、スキル、コマンド、フックへの言及を含む）。出どころとライセンスの表記は、導入先に入らない `SOURCE.md` に置く（FR-007、FR-024）。

## 日本語訳のファイル（`docs/rules-ja/<セット>/<ファイル名>.md`）

```markdown
<!-- source: rules/<セット>/<ファイル名>.md · source-sha256: <64桁の16進数> -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

<本文（地の文を日本語に訳したもの）>
```

| 検査 | 内容 |
|------|------|
| 1行目 | `<!-- source: rules/<セット>/<ファイル名>.md · source-sha256: <ハッシュ> -->` の形で、`<セット>/<ファイル名>` が、この訳のパスと一致する |
| 鮮度 | `source-sha256` が、現在の英語版の `hashContent`（LF にそろえた SHA-256）と一致する |
| 注記 | 2行目に「英語の rules が正で、これは参考訳です」を含む |
| 対応 | `rules/` の33ファイルすべてに訳がある。対応する英語版がない訳はない |
| 導入 | 導入先に、`docs/` のファイルは入らない |

失敗したときのメッセージには、期待する1行目（ハッシュを含む）を出す。

## 開発用ツール `tools/rules-ja.mjs`

```text
node tools/rules-ja.mjs check                 # 33ファイルの訳の有無と鮮度を表示する
node tools/rules-ja.mjs stamp <セット>/<ファイル名>   # 訳の1行目のハッシュを、現在の英語版のものに書き換える
```

- `check` は、古い、または欠けている訳があれば、終了コード `1`。
- `stamp` は、訳の本文を変えず、1行目だけを書き換える。訳が存在しなければ、終了コード `1`。
