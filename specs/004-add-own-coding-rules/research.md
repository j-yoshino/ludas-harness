# Phase 0 Research: 独自のコーディング規則の追加

調べた事実と、決めたこと。判断が必要だった食い違いは、ユーザーが決めた内容を記録する（FR-010）。

## R1. 追加する項目と、公式規約の要約の食い違い

14 項目を、7 つの要約（`cpp/core-guidelines.md`、`csharp/ms-coding-conventions.md`、`csharp/ms-identifier-names.md`、`go/google-style.md`、`rust/api-guidelines-naming.md`、`unity/unity-style.md`、`unreal/epic-coding-standard.md`）と、すでにある独自規則（5 つの `coding-style.md`）に突き合わせた。

### 食い違い（ユーザーが決めた。spec の Clarifications に記録済み）

| ID | 追加する項目 | 食い違う記述 | 決定 |
|----|--------------|--------------|------|
| D1 | 条件式の改行: `\|\|` と `&&` の後（行末） | `csharp/ms-coding-conventions.md`「Break lines before binary operators when wrapping is needed」（行頭） | 公式規約を採用。演算子は行頭。追加する項目は取り下げる。言語ごとの推奨を調べた結果（R2）を踏まえ、規則は C# と Rust の規則のファイルだけに置く |
| D2 | 命名: 略語禁止（全言語） | `go/google-style.md`「Name receivers with one or two letters, an abbreviation of the type」 | Go のレシーバー名だけ、公式規約を採用。それ以外の Go の名前には、略語禁止を適用 |
| D3 | 宣言・定義の 1 つずつの前後に空行 | `go/google-style.md`「Order imports as … with a blank line between groups」 | `import`・`using`・`#include`・`use` は対象外。グループの間にだけ空行を入れる |
| D4 | 制御構文等は `Algo` を使う（項目 7） | `unreal/epic-coding-standard.md`「Do not mix UE idioms and standard-library idioms inside one API」 | `Algo` は Unreal の `Algo::`。Unreal では `Algo::`、他の C++ では `<algorithm>` |

### 実装中に見つかった食い違い（ユーザーが決めた）

| ID | 追加した記述 | 食い違う記述 | 決定 |
|----|--------------|--------------|------|
| N1 | 略語禁止（全言語） | `rust/api-guidelines-naming.md` C-ITER・C-CONV・C-CASE（`iter`、`as_`・`to_`・`into_`、`mut`、型パラメーター `T`、ライフタイム `'a`） | 公式規約を採用。これらの名前は略語のままでよい |
| N2 | 略語禁止（全言語） | `go/google-style.md`（パッケージ名は短い小文字、変数名の長さはスコープに合わせる） | 例外にしない。略語禁止の目的（第三者に分からない名前を防ぐ）を優先する。レシーバー名だけが例外 |

### 食い違いではない（両立する）項目

| 追加する項目 | 関連する記述 | 扱い |
|--------------|--------------|------|
| const 引数・const 参照 | `cpp/core-guidelines.md` F.16・F.17、`unreal/epic-coding-standard.md`「Const correctness」 | 一致。追加の規則は、引数が対象 |
| `override` の明示 | `cpp/core-guidelines.md` C.128（`virtual`、`override`、`final` は 1 つだけ）、`unreal/epic-coding-standard.md`「Override と Final」 | 一致。C++ の規則には、`virtual` を重ねず `override` だけを書く、と添える |
| LINQ・アルゴリズム | `csharp/ms-coding-conventions.md`「Use LINQ … when it reads better」 | 要約は「読みやすければ」。追加の規則は「使えるなら」で、より強い。矛盾ではない |
| 波括弧必須 | `unreal/epic-coding-standard.md`「Always use braces for single-statement blocks」、`csharp/ms-coding-conventions.md`（Allman braces） | 一致 |
| `default` はエラー処理 | `unreal/epic-coding-standard.md`「Always include a default case in switch statements」 | 一致。`default` を必ず書く点は同じ。追加の規則は、`default` の中身を決める |
| 否定形の bool 名禁止 | `unreal/epic-coding-standard.md`（`b` 接頭辞）、`unity/unity-style.md`（bool は動詞で始める）、`rust/api-guidelines-naming.md`（C-FEATURE: `no-abc` を避ける） | 一致 |
| 略語禁止（Go 以外） | `csharp/ms-identifier-names.md`「Skip abbreviations and acronyms unless they are universally understood」、`unity/unity-style.md`、`unreal/epic-coding-standard.md`（over-abbreviate しない） | 一致。追加の規則は、より強い |
| 宣言・定義の前後の空行 | `csharp/ms-coding-conventions.md`「Leave a blank line between methods and between properties」 | 一致。追加の規則は、より広い（フィールドなども対象） |
| エラーの明示 | `go/google-style.md`「Never discard an error silently」、`cpp/core-guidelines.md`（Error handling） | 一致 |

### すでにある独自規則との食い違い

なし。残してある節（BOM、最終行の空行、区切りコメント、C++ の XML 形式コメント、C# の `=>`）は、追加する項目と、対象が重ならない。

## R2. 演算子の位置の、言語ごとの推奨

| 言語 | 位置 | 根拠 |
|------|------|------|
| Rust | 行頭（代入演算子だけは、演算子のあとで改行） | The Rust Style Guide（Expressions）。`rustfmt` が従う |
| C# | 行頭 | Microsoft の .NET Coding Conventions。`.editorconfig` の `dotnet_style_operator_placement_when_wrapping = beginning_of_line` で強制できる。ページは、例であって、決まりではないと断っている |
| Go | 行末のみ | 言語の仕様（Semicolons）。行が識別子・リテラル・`)` などで終わると、文の終わりが入る。行頭に置くと、構文エラー |
| C++ | 慣例が割れている | Google C++ Style Guide は、行末が多いが、行頭も許し、そろえることを求める。Epic と Unity の要約には、規定がない |

**Decision**（ユーザーが決めた）: 規則は、C# と Rust の規則のファイルだけに置く（行頭）。共通の規則、C++、Go には置かない。

## R3. 項目の置き場所

- 共通（`common/coding-style.md`）: 1 ファイル 1 責務、エラーの明示、命名、制御構文の前後の空行、宣言・定義の前後の空行（5 項目）
- 条件式の改行（演算子は行頭）: `csharp/coding-style.md` と `rust/coding-style.md`
- C++（`cpp/coding-style.md`）と C#（`csharp/coding-style.md`）: const 引数・const 参照（C# は `in`）、`override`、アルゴリズム（C++ は `<algorithm>`、C# は LINQ）、`float` の `f`、波括弧必須、`switch` の全列挙定数、`default` はエラー処理（7 項目ずつ）
- Unreal（`unreal/coding-style.md`、新規）: Unity ビルド無効と `-stompmalloc`、Unreal の `Algo::`（1 項目と、項目 7 の Unreal 側）

**Decision**: 新しい Unreal のファイル名は、他のセットの独自規則と同じ `coding-style.md` にする（`unreal/coding-style.md`）。公式規約の要約は `epic-coding-standard.md` のまま。

## R4. 追加の方法

既存の節（`## File Encoding` など）は、本文を変えない（FR-008）。新しい節を、既存の節のあとに足す。既存のテスト `coding-style-trim.test.mjs` は、5 つのファイルの本文の全文を固定している（`KEPT_BODY`）。節を足すと、全文は一致しなくなる。このテストは、「元の本文が、そのまま、先頭にある」ことを確かめる形に変える。

## R5. 導入の仕組みは、変えない

`routes.json` の `ruleSets` は、ディレクトリ単位でファイルを選ぶ。`unreal/` に `.md` を足せば、Unreal のルートだけに届く。`harnessFilesFor` は、変えない。更新時の扱い（変更していないファイルは更新、変更したファイルは残す）は、既存の仕組みのとおり。

## R6. 要約に書かれていない注意（報告のみ。この機能では、規則にしない）

- C# の `in` は、大きな構造体で意味がある。`int` や `float` のような小さな値に付けると、かえって遅くなることがある。規則は、「変更しない引数は `in`」と簡潔に書く依頼なので、そのまま書く。気になる場合は、見直しの機能で扱う。
- Unity では、LINQ が毎回メモリを確保する（GC の負荷）。毎フレーム動く処理に LINQ を使うと、問題になりうる。見直しの機能で扱う。

## R7. 版と文書

- プラグインの版: 0.3.0 から 0.4.0（rules の追加なので、マイナー）。
- README: 0.4.0 の段落を足す。ECC の語は書かない。
- `rules/index.md`: `unreal/coding-style.md` を足し、変更したファイルの `description` を直す。
- 日本語訳: 変更した 5 ファイル（共通、C++、C#、Rust、Unreal の新規）を訳し、スタンプする。Go は、変えないので、そのまま。
