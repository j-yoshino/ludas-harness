# Data Model: 独自のコーディング規則の追加

この機能が扱う、成果物と判断の形。

## 1. 追加する項目（14 個）

各項目の置き場所と、自動の検査（FR-018）が探す語（`marker`）。`marker` は、大文字小文字を区別しない。規則の文面は、英語で書く。

| # | 項目 | 置き場所 | 節の見出し | marker（検査が探す語） |
|---|------|----------|------------|------------------------|
| C1 | 1 ファイル 1 責務 | `common/coding-style.md` | `## One Responsibility per File` | `one responsibility` |
| C2 | エラーの明示 | `common/coding-style.md` | `## Error Reporting` | `assert`、`log`、`cause`、`platform` |
| C3 | 命名 | `common/coding-style.md` | `## Naming` | `abbreviation`、`type name`、`negat`、`id`・`max`・`min`、`receiver` |
| C4 | 制御構文の前後の空行 | `common/coding-style.md` | `## Blank Lines` | `control` |
| C5 | 宣言・定義の前後の空行 | `common/coding-style.md` | `## Blank Lines` | `declaration`、`import`、`enumerator`（対象外の記述） |
| P1 / S1 | const 引数・const 参照 / `in` | `cpp/coding-style.md` / `csharp/coding-style.md` | `## Parameters` | `const`（C++）、`` `in` ``（C#）、`ref` |
| P2 / S2 | `override` の明示 | 同上 | `## Overriding` | `override`、`virtual`（C++） |
| P3 / S3 | アルゴリズム / LINQ | 同上 | `## Algorithms` | `<algorithm>`（C++）、`LINQ`（C#） |
| P4 / S4 | `float` の `f` | 同上 | `## Numeric Literals` | `float`、`f` |
| P5 / S5 | 波括弧必須 | 同上 | `## Control Statements` | `braces` |
| P6 / S6 | `switch` の全列挙定数 | 同上 | `## Control Statements` | `enum`、`switch` |
| P7 / S7 | `default` はエラー処理 | 同上 | `## Control Statements` | `default`、`comment` |
| O1 | 条件式の改行（演算子は行頭） | `csharp/coding-style.md`、`rust/coding-style.md` | `## Line Breaks in Conditions` | `before`、`\|\|`、`&&` |
| U1 | Unity ビルド無効と `-stompmalloc`（と Unreal の `Algo::`） | `unreal/coding-style.md`（新規） | `## Checking Builds`、`## Algorithms` | `unity build`、`-stompmalloc`、`Algo::` |

C++ と C# の 14 行（P と S）は、それぞれのファイルに 7 項目ずつ。合計は、C 5 + P 7 + S 7 + O 2 + U 1 = 22 行だが、依頼の項目としては 14 個（共通 5、条件式の改行 1 [C# と Rust]、C++ と C# にまたがる 7、Unreal 1）。

## 2. 食い違いの判断

research R1 の D1〜D4。各判断は、（項目、要約の記述、ユーザーの決定）を持つ。決定は、`spec.md` の Clarifications に記録済み。

## 3. 変更するファイル

| ファイル | 変更 |
|----------|------|
| `plugins/ludas-harness/rules/common/coding-style.md` | 節を足す（既存の節は不変）。`description` を直す |
| `plugins/ludas-harness/rules/cpp/coding-style.md` | 同上 |
| `plugins/ludas-harness/rules/csharp/coding-style.md` | 同上 |
| `plugins/ludas-harness/rules/rust/coding-style.md` | 節を足す（既存の節は不変）。`description` を直す |
| `plugins/ludas-harness/rules/unreal/coding-style.md` | 新規 |
| `plugins/ludas-harness/rules/index.md` | 新しい行と、変わった `description` |
| `docs/rules-ja/` の対応する 5 ファイル | 訳。スタンプ |
| `plugins/ludas-harness/.claude-plugin/plugin.json` | 版 0.4.0 |
| `README.md` | 0.4.0 の段落 |
| `tests/okf-helpers.mjs` ほか | 14 ファイルの前提に直す |

変えないもの: 公式規約の要約 7 ファイル、Go の `coding-style.md`、`routes.json`、`ludas-rules.mjs`、`tools/rules-ja.mjs`、過去の仕様書。

## 4. 検査の対象になる数

- rules のファイル: 12 から 13（`unreal/coding-style.md` を足す）。`rules/` の `.md` は、`index.md` と `SOURCE.md` を含めて 15。
- 日本語訳: 12 から 13。
- 8 ルートのうち、`unreal/coding-style.md` が入るのは、`unreal` だけ。
