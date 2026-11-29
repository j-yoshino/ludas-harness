<!-- source: rules/cpp/coding-style.md · source-sha256: 62212dce10c20e84e1a3cf002abcd0ab91e5a0a3ce8850c0a396b06ff55d21c3 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cpp`、`**/*.hpp`、`**/*.cc`、`**/*.hh`、`**/*.cxx`、`**/*.h`、`**/CMakeLists.txt`

# C++ コーディングスタイル

> このファイルは [common/coding-style.md](../common/coding-style.md) を C++ 固有の内容で拡張する。

## モダン C++（C++17/20/23）

- C 形式の構文より**モダンな C++ の機能**を優先する
- 型が文脈から明らかな場合は `auto` を使う
- コンパイル時定数には `constexpr` を使う
- 構造化束縛を使う: `auto [key, value] = map_entry;`

## リソース管理

- **どこでも RAII** — 手動の `new`/`delete` は使わない
- 排他的所有には `std::unique_ptr` を使う
- `std::shared_ptr` は共有所有が本当に必要な場合にのみ使う
- 生の `new` より `std::make_unique` / `std::make_shared` を使う

## 命名規則

- 型/クラス: `PascalCase`
- 関数/メソッド: `snake_case` または `camelCase`（プロジェクトの規約に従う）
- 定数: `kPascalCase` または `UPPER_SNAKE_CASE`
- 名前空間: `lowercase`
- メンバ変数: `snake_case_`（末尾アンダースコア）または `m_` プレフィックス

## フォーマット

- **clang-format** を使う — スタイル論争はしない
- コミット前に `clang-format -i <file>` を実行する
