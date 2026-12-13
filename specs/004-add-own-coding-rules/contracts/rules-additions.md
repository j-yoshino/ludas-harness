# Contract: 追加する rules の形

機能 003 の契約（`specs/003-drop-ecc-adopt-okf/contracts/okf-rules-bundle.md`）に従う。ここでは、この機能で足す部分と、変える部分だけを書く。

## 1. 新しいファイル `unreal/coding-style.md`

```text
---
type: Rule
description: "Project-specific Unreal Engine rules: checking builds with unity build disabled and -stompmalloc, using Algo::, and documentation comments."
paths:
  - "**/*.cpp"
  - "**/*.h"
  - "**/*.hpp"
  - "**/*.Build.cs"
  - "**/*.Target.cs"
---
```

- フロントマターは、003 の固定の形（`type`、`description`、`paths` の順、二重引用符の 1 行、BOM なし、1 行目は `---`）。
- `paths` は、`unreal/epic-coding-standard.md` と同じ。
- 本文の見出しは `# Unreal Engine Coding Style`。節は、`## Checking Builds` と `## Algorithms`。

## 2. 変更するファイルの `description`

追加した内容が分かるように、英語 1 行で直す。形（二重引用符、1 行、`"` と `\` を含まない）は、003 のまま。

| ファイル | 新しい `description`（案） |
|----------|----------------------------|
| `common/coding-style.md` | `Project-specific rules shared by all languages: source file format, grouping, responsibility, error reporting, naming, and layout.` |
| `cpp/coding-style.md` | `Project-specific C++ rules: file encoding, comments, parameters, overriding, literals, and control statements.` |
| `csharp/coding-style.md` | `Project-specific C# rules: file encoding, formatting, parameters, overriding, literals, control statements, and line breaks.` |
| `rust/coding-style.md` | `Project-specific Rust rules: file encoding and line breaks in conditions.` |

## 3. `rules/index.md`

- `# unreal` に、`* [Unreal Engine Coding Style](unreal/coding-style.md) - <description>` を足す。並びは、機能 003 の決まり（ディレクトリ名の順、ファイル名の順）。
- 3 つの変更した `description` を反映する。
- 見出しのリンクの一覧は、13 ファイルと過不足なく一致する。

## 4. 追加する節の約束

- 既存の節の本文は、1 文字も変えない。新しい節は、既存の節のあとに足す。
- 規則は、英語の箇条書き 1 行 1 文を基本とする。コード例は、理解に必要なものだけ。
- 食い違いの判断で「追加する項目を採用」した規則には、公式規約より優先することを 1 行で書く。今回は、N2（Go のパッケージ名と短い変数名）が該当し、共通の規則の命名の節に書く。それ以外は、公式規約を採用か、対象を狭めたので、1 行は不要。
- Unreal Engine のコメントの形式（JavaDoc）と、末尾の空行は、公式規約（Epic、gofmt、rustfmt）を採用する。Unreal の規則の「コメント」の節と、共通の規則の「空行」の節に書く。
- Go の例外（レシーバー名は略語でよい）は、共通の規則の命名の節の中に、1 文で書く。

## 5. 日本語訳

- `docs/rules-ja/<セット>/coding-style.md` を、英語の構造に合わせて訳す（共通、C++、C#、Unreal の新規）。
- 1 行目のハッシュは、`node tools/rules-ja.mjs stamp <セット>/coding-style.md` で書く。
