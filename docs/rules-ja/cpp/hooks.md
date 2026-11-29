<!-- source: rules/cpp/hooks.md · source-sha256: 97c94e0c864c21c58d60992af063203398cd6084b6e00f9bdbe7c052a366a134 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cpp`、`**/*.hpp`、`**/*.cc`、`**/*.hh`、`**/*.cxx`、`**/*.h`、`**/CMakeLists.txt`

# C++ フック

## ビルドフック

C++ の変更をコミットする前に、次のチェックを実行する:

```bash
# Format check
clang-format --dry-run --Werror src/*.cpp src/*.hpp

# Static analysis
clang-tidy src/*.cpp -- -std=c++17

# Build
cmake --build build

# Tests
ctest --test-dir build --output-on-failure
```

## 推奨 CI パイプライン

1. **clang-format** — フォーマットチェック
2. **clang-tidy** — 静的解析
3. **cppcheck** — 追加の解析
4. **cmake build** — コンパイル
5. **ctest** — サニタイザ付きのテスト実行
