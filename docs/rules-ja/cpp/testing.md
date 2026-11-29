<!-- source: rules/cpp/testing.md · source-sha256: de3ae122704a88ba38327c6e8272ea37acef21df51245cfd08e9d5153585b301 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cpp`、`**/*.hpp`、`**/*.cc`、`**/*.hh`、`**/*.cxx`、`**/*.h`、`**/CMakeLists.txt`

# C++ テスト

> このファイルは [common/testing.md](../common/testing.md) を C++ 固有の内容で拡張する。

## フレームワーク

**GoogleTest**（gtest/gmock）を **CMake/CTest** と組み合わせて使う。

## テストの実行

```bash
cmake --build build && ctest --test-dir build --output-on-failure
```

## カバレッジ

```bash
cmake -DCMAKE_CXX_FLAGS="--coverage" -DCMAKE_EXE_LINKER_FLAGS="--coverage" ..
cmake --build .
ctest --output-on-failure
lcov --capture --directory . --output-file coverage.info
```

## サニタイザ

CI では常にサニタイザを付けてテストを実行する:

```bash
cmake -DCMAKE_CXX_FLAGS="-fsanitize=address,undefined" ..
```
