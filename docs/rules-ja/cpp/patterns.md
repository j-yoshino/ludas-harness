<!-- source: rules/cpp/patterns.md · source-sha256: 4d7d98f88728010f991705a76a289b9f354ea16668f6fe8c426d1bbe4851fe78 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cpp`、`**/*.hpp`、`**/*.cc`、`**/*.hh`、`**/*.cxx`、`**/*.h`、`**/CMakeLists.txt`

# C++ パターン

> このファイルは [common/patterns.md](../common/patterns.md) を C++ 固有の内容で拡張する。

## RAII (Resource Acquisition Is Initialization)

リソースの寿命をオブジェクトの寿命に結び付ける:

```cpp
class FileHandle {
public:
    explicit FileHandle(const std::string& path) : file_(std::fopen(path.c_str(), "r")) {}
    ~FileHandle() { if (file_) std::fclose(file_); }
    FileHandle(const FileHandle&) = delete;
    FileHandle& operator=(const FileHandle&) = delete;
private:
    std::FILE* file_;
};
```

## Rule of Five/Zero

- **Rule of Zero**: カスタムのデストラクタ、コピー/ムーブコンストラクタ、代入演算子を必要としないクラスを優先する
- **Rule of Five**: デストラクタ/コピーコンストラクタ/コピー代入/ムーブコンストラクタ/ムーブ代入のいずれかを定義するなら、5つすべてを定義する

## 値セマンティクス

- 小さい型や trivial な型は値渡しにする
- 大きい型は `const&` で渡す
- 値で返す（RVO/NRVO に任せる）
- シンクパラメータにはムーブセマンティクスを使う

## エラー処理

- 例外的な状況には例外を使う
- 存在しないかもしれない値には `std::optional` を使う
- 想定内の失敗には `std::expected`（C++23）または result 型を使う
