# Data Model: 旧 rules の取り込み

この機能が扱う、成果物と判断の形。

## 1. 追加する項目

各項目の置き場所と、自動の検査が探す語（`marker`、大文字小文字を区別しない）。規則の文面は、英語で書く。

| # | 項目 | 置き場所 | 節の見出し | marker |
|---|------|----------|------------|--------|
| CM1 | コメントは平易な言葉で「なぜ」を書く | `common/coding-style.md` | `## Comments` | `plain`、`why` |
| CM2 | すべての宣言に 1 行の概要コメント + 呼ぶ側に必要なこと。定義側にくり返さない | 同上 | `## Comments` | `one-line summary`、`callers`、`declaration` |
| CM3 | `// TODO:` と `// NOTE:` | 同上 | `## Comments` | `TODO`、`NOTE` |
| CM4 | `bool` の両方の意味 | 同上 | `## Comments` | `true =`、`false =`（または `both`） |
| CM5 | 変更の経緯を残さない | 同上 | `## Comments` | `change history`、`commented-out` |
| CM6 | 日本語のコメントの書式（優先の 1 行を含む） | 同上 | `## Comments` | `Japanese`、`takes precedence over the official` |
| LA1 | インクルード / using の順序 | 同上 | `## Import Order` | `alphabetical` |
| LA2 | グループ内の宣言順 | 同上 | `## Declaration Order` | `abstraction`、`pair`、`insert` |
| LA3 | 1 回しか使わないローカル変数 | 同上 | `## Local Variables` | `used once`、`Unreal Engine` |
| CP1 | 初期化 `{}` / `=` / `()`（優先の 1 行を含む） | `cpp/coding-style.md` | `## Initialization` | `{}`、`=`、`takes precedence over the official` |
| CP2 | `enum class` の `MAX` | 同上 | `## Enumerations` | `MAX` |
| CP3 | 引数の渡し方（値型、それ以外、変更、宣言と定義、ムーブの例外） | 同上 | `## Parameter Passing` | `const T`、`const T&`、`moved` |
| CP4 | インクルードの順序（C++ の詳細） | 同上 | `## Includes` | `own header`、`shallow` |
| CP5 | クラスの並び（4 グループ、アクセス修飾子の書き直し、`protected` の原則禁止と優先の 1 行） | 同上 | `## Class Layout` | `public:`、`protected`、`takes precedence over the official` |
| CP6 | 機能グループの区切り `//--- name ---` | 同上 | `## Feature Groups` | `//---` |
| CS1 | using の順序（共通の `Import Order` を `using` に適用する、1 行） | `csharp/coding-style.md` | `## Using Directives` | `Import Order`、`using` |
| CS2 | `protected` の原則禁止（優先の 1 行を含む） | 同上 | `## Protected Members` | `protected`、`takes precedence over the official` |
| UE1 | メモリ管理の例外 | `unreal/coding-style.md` | `## Memory Management` | `TObjectPtr`、`TWeakObjectPtr`、`TUniquePtr` |
| UE2 | エンジンコンテナと文字列 | 同上 | `## Containers and Strings` | `TArray`、`FString`、`FName`、`FText` |
| UE3 | ヘッダー（`generated.h` が最後） | 同上 | `## Headers` | `generated.h`、`last` |
| UE4 | `new` / `delete` 禁止と生成 | 同上 | `## Object Creation` | `NewObject`、`delete` |
| UE5 | 引数（`UObject` はポインタ。変更しないときは `const`） | 同上 | `## Parameters` | `const` pointer、`UObject` |
| UE6 | 整数型 | 同上 | `## Integer Types` | `uint8`、`smallest` |
| UE7 | ローカル変数の例外（Epic に従う） | 同上 | `## Local Variables` | `const` intermediate、`Epic` |

IDs（CM、LA、CP、CS、UE）は、仕様書の優先度（P1〜P3）と別である。

## 2. 食い違いの判断

research R1 の E1〜E7 と F1。決定は、`spec.md` の Clarifications に記録済み（F1 は実装前に追記する）。

## 3. 変更するファイル

| ファイル | 変更 |
|----------|------|
| `plugins/ludas-harness/rules/common/coding-style.md` | 節を足す（既存の節は不変）。`description` を直す |
| `plugins/ludas-harness/rules/cpp/coding-style.md` | 同上 |
| `plugins/ludas-harness/rules/csharp/coding-style.md` | 同上 |
| `plugins/ludas-harness/rules/unreal/coding-style.md` | 同上 |
| `plugins/ludas-harness/rules/index.md` | 変わった `description` |
| `docs/rules-ja/` の対応する 4 ファイル | 訳。スタンプ |
| `plugins/ludas-harness/.claude-plugin/plugin.json` | 版 0.5.0 |
| `README.md` | 0.5.0 の段落、仕様の一覧に 005 |
| `tests/okf-helpers.mjs` ほか | 見出しと説明の前提に直す |

変えないもの: 公式規約の要約 7 ファイル、Go と Rust の `coding-style.md`、`routes.json`、`ludas-rules.mjs`、`tools/rules-ja.mjs`、過去の仕様書、ルート直下の `rules/`。

## 4. 検査の対象になる数

- rules のファイル: 13 のまま。日本語訳: 13 のまま。`description` は、13 ファイルで重複しない。
- 8 ルートの導入計画: ファイルの集合は、機能 004 と同じ（ファイルを足さない）。
