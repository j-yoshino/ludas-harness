<!-- source: rules/cpp/security.md · source-sha256: 238c8a1ae83133affc5c2fc4dc00550d662e2a491598fd60c0e0c7e25ed4aea4 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cpp`、`**/*.hpp`、`**/*.cc`、`**/*.hh`、`**/*.cxx`、`**/*.h`、`**/CMakeLists.txt`

# C++ セキュリティ

> このファイルは [common/security.md](../common/security.md) を C++ 固有の内容で拡張する。

## メモリ安全性

- 生の `new`/`delete` は使わない — スマートポインタを使う
- C 形式の配列は使わない — `std::array` または `std::vector` を使う
- `malloc`/`free` は使わない — C++ のメモリ確保を使う
- 絶対に必要な場合を除き `reinterpret_cast` を避ける

## バッファオーバーフロー

- `char*` より `std::string` を使う
- 安全性が重要な場合は、境界チェック付きアクセスとして `.at()` を使う
- `strcpy`、`strcat`、`sprintf` は使わない — `std::string` または `fmt::format` を使う

## 未定義動作

- 変数は必ず初期化する
- 符号付き整数のオーバーフローを避ける
- null ポインタやダングリングポインタを参照外しにしない
- CI でサニタイザを使う:
  ```bash
  cmake -DCMAKE_CXX_FLAGS="-fsanitize=address,undefined" ..
  ```

## 静的解析

- 自動チェックには **clang-tidy** を使う:
  ```bash
  clang-tidy --checks='*' src/*.cpp
  ```
- 追加の解析には **cppcheck** を使う:
  ```bash
  cppcheck --enable=all src/
  ```
