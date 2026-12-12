<!-- source: rules/cpp/coding-style.md · source-sha256: 36be6d641b9a6962cee58459ef17839987a81b722f2510a8c78dab77b4b4f285 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cpp`、`**/*.hpp`、`**/*.cc`、`**/*.hh`、`**/*.cxx`、`**/*.h`、`**/CMakeLists.txt`

# C++ コーディングスタイル

## ファイルのエンコーディング

- ソースファイルは、**BOM つき**の UTF-8 で保存する。BOM がないと、MSVC など、システムのコードページに頼るツールが、非 ASCII のコメントや文字列リテラルを誤って読み、文字化けすることがある。

## コメント

- ドキュメントコメントは、Doxygen 形式（`@brief`、`@param`、`\brief`）ではなく、**XML 形式**（`/// <summary>`、`<param>`、`<returns>`）で書く
