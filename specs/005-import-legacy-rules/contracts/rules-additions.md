# Contract: 追加する rules の形

機能 003・004 の契約に従う。ここでは、この機能で足す部分と、変える部分だけを書く。

## 1. 変更するファイルの `description`

追加した内容が分かるように、英語 1 行で直す。形（二重引用符、1 行、`"` と `\` を含まない）は、003 のまま。13 ファイルで重複しない。

| ファイル | 新しい `description`（案） |
|----------|----------------------------|
| `common/coding-style.md` | `Project-specific rules shared by all languages: source file format, grouping, responsibility, error reporting, naming, layout, comments, import order, declaration order, and local variables.` |
| `cpp/coding-style.md` | `Project-specific C++ rules: file encoding, comments, parameters, overriding, literals, control statements, initialization, enumerations, parameter passing, includes, and class layout.` |
| `csharp/coding-style.md` | `Project-specific C# rules: file encoding, formatting, parameters, overriding, literals, control statements, line breaks, using directives, and protected members.` |
| `unreal/coding-style.md` | `Project-specific Unreal Engine rules: checking builds with unity build disabled and -stompmalloc, using Algo::, documentation comments, memory management, containers and strings, headers, object creation, parameters, integer types, and local variables.` |

`rust/coding-style.md` と `go/coding-style.md` は、変えない。

## 2. `rules/index.md`

- 4 つの変更した `description` を反映する。並びと、リンクの一覧は、機能 004 のまま（13 ファイル）。

## 3. 節の見出しと順序

既存の節のあとに、data-model §1 の順で足す。

- `common`: `Comments`、`Import Order`、`Declaration Order`、`Local Variables`
- `cpp`: `Initialization`、`Enumerations`、`Parameter Passing`、`Includes`、`Class Layout`、`Feature Groups`
- `csharp`: `Using Directives`、`Protected Members`
- `unreal`: `Memory Management`、`Containers and Strings`、`Headers`、`Object Creation`、`Parameters`、`Integer Types`、`Local Variables`

## 4. 追加する節の約束

- 既存の節の本文は、1 文字も変えない。
- 規則は、英語の箇条書き 1 行 1 文を基本とする。コード例は、理解に必要なものだけ。例に、名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使わない。
- 「公式規約より優先する」と書く規則は、3 つの規則、4 か所。`{}` の初期化（C++）、日本語のコメント（共通）、`protected`（C++ と C# の 2 か所）。書き方は、`this rule takes precedence over the official guideline` を含む 1 文。
- Unreal の規則のファイルの `Local Variables` と `Parameters` は、Epic に従う。共通の `Local Variables` は、Unreal を除くと書き、`unreal/coding-style.md` を指す。
- C++ の `Includes` は、`generated.h` の例外を書かない（Unreal の規則に書く）。

## 5. 日本語訳

- `docs/rules-ja/<セット>/coding-style.md` を、英語の構造に合わせて訳す（共通、C++、C#、Unreal）。見出し、箇条書き、コードブロックの数を、英語と合わせる。
- 1 行目のハッシュは、`node tools/rules-ja.mjs stamp <セット>/coding-style.md` で書く。
