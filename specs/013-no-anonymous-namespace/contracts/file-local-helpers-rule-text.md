# Contract: 「File-Local Helpers」の本文

この契約は、`rules/cpp/coding-style.md` に足す英語の本文と、日本語訳の本文を固定する。実装は、この文のとおりに書く。直すときは、この契約を先に直す。

## 英語（`rules/cpp/coding-style.md`、「Includes」の次に足す）

````markdown
## File-Local Helpers

- Do not use an unnamed namespace (`namespace { ... }`) or a file-scope `static` for a function, constant or type that only one `.cpp` file uses. Put it in a namespace named after the file, such as `VisualLobbySceneInfo` for `VisualLobbyScene.cpp`. A `static` class member is not covered.
- Make the name from the file name. The ending (`Info` in the example) is up to the project. If a class has the same name as the file, do not give the namespace that same name. The name must be unique among the `.cpp` files of the build: if files in different folders share a base name, add the folder or module name.
- This is a rule to keep the build from breaking, not a matter of taste. A unity build puts several `.cpp` files into one translation unit. If two files each put a helper with the same name in an unnamed namespace (or as `static`), the helpers end up in the same scope and the build fails with a redefinition error. Each author sees no problem in their own file, and the error appears later, in a file that neither of them touched, when the set of files in the unity build changes. A name made from the file name does not collide as long as it is unique among the `.cpp` files of the build. Keep it unique for another reason too: a function in a named namespace has external linkage, unlike one in an unnamed namespace or a `static` function, so a repeated name can also fail at link time.

```cpp
// Unnamed namespace: if another .cpp has MAX_RETRY_COUNT too, the unity build fails.
namespace
{
    constexpr int MAX_RETRY_COUNT = 3;
}

// Namespace named after the file: no collision.
namespace VisualLobbySceneInfo
{
    constexpr int MAX_RETRY_COUNT = 3;
}
```

- C++ Core Guidelines SF.22 asks for an unnamed namespace for internal entities. It does not mention unity builds. This rule is a project rule, and it takes precedence over the official guideline wherever they differ.
- Epic's standard puts internals in a nested `Private` namespace. This rule uses a name made from the file name, so the helpers of different files stay apart even in one module.
````

注: 実装では、4 つのバッククォートの外側の囲みを除いた中身を、そのまま書く。コードブロックの中は、3 つのバッククォートで囲む。

## 日本語訳（`rules-ja/cpp/coding-style.md`、同じ位置に足す）

````markdown
## ファイルの中だけの補助

- 1 つの `.cpp` ファイルだけが使う関数、定数、型には、無名名前空間（`namespace { ... }`）と、ファイルスコープの `static` を使わない。ファイル名から付けた名前の名前空間に入れる。たとえば `VisualLobbyScene.cpp` なら、`VisualLobbySceneInfo` にする。クラスのメンバーの `static` は、対象ではない。
- 名前は、ファイル名から付ける。末尾の `Info` は例で、プロジェクトが決める。ファイル名と同じ名前のクラスがあるときは、名前空間に、同じ名前を付けない。名前は、ビルドに含まれる `.cpp` の中で一意にする。別のフォルダーに同じ名前のファイルがあるときは、フォルダー名かモジュール名を足す。
- これは、見た目の好みではなく、ビルドを壊さないための規則である。ユニティビルドは、複数の `.cpp` を 1 つの翻訳単位にまとめる。別のファイルが、それぞれの無名名前空間（または `static`）に、同じ名前の補助を置くと、同じ範囲に入って、再定義のコンパイルエラーになる。どちらの作者も、自分のファイルだけでは問題がなく、ユニティビルドにまとめるファイルの組み合わせが変わったときに、どちらも触っていないファイルで、あとから突然エラーが出る。ファイル名から付けた名前は、ビルドに含まれる `.cpp` の中で一意であれば、衝突しない。一意にする理由は、もう 1 つある。名前付きの名前空間の関数は、無名名前空間や `static` の関数と違って、外部リンケージを持つので、同じ名前が重なると、リンクのエラーにもなる。

```cpp
// Unnamed namespace: if another .cpp has MAX_RETRY_COUNT too, the unity build fails.
namespace
{
    constexpr int MAX_RETRY_COUNT = 3;
}

// Namespace named after the file: no collision.
namespace VisualLobbySceneInfo
{
    constexpr int MAX_RETRY_COUNT = 3;
}
```

- C++ Core Guidelines の SF.22 は、内部の要素を無名名前空間に置くことを求める。ユニティビルドには、触れていない。この規則は、プロジェクトの規則で、公式規約と食い違うところでは、公式規約より優先する。
- Epic の規約は、内部の実装を、入れ子の `Private` 名前空間に置くとしている。この規則は、ファイル名から付けた名前を使うので、同じモジュールの別のファイルの補助とも、名前が分かれる。
````

## 構造の対応

- 英語と日本語訳は、見出し 1 つ、箇条書き 5 つ、コードブロック 1 つ（`cpp`）で同じ。コードブロックの中身は、英語と同じ（コメントも英語のまま）。
