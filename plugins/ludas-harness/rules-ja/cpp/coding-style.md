<!-- source: rules/cpp/coding-style.md · source-sha256: 92bbb7f2eb96e00789a3b84610495f6345771d76c6a692da637bf3b6039e45fa -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cpp`、`**/*.hpp`、`**/*.cc`、`**/*.hh`、`**/*.cxx`、`**/*.h`、`**/CMakeLists.txt`

# C++ コーディングスタイル

## ファイルのエンコーディング

- ソースファイルは、**BOM つき**の UTF-8 で保存する。BOM がないと、MSVC など、システムのコードページに頼るツールが、非 ASCII のコメントや文字列リテラルを誤って読み、文字化けすることがある。

## コメント

- ドキュメントコメントは、Doxygen 形式（`@brief`、`@param`、`\brief`）ではなく、**XML 形式**（`/// <summary>`、`<param>`、`<returns>`）で書く

## 引数

- 関数が変更しない引数は、`const` にする。大きなオブジェクトは、`const` 参照で渡す。

## オーバーライド

- 仮想関数をオーバーライドする関数には、すべて `override` をつける。`virtual` は、重ねて書かない。

## アルゴリズム

- 手書きのループの代わりに、合うものがあれば、`<algorithm>` の関数を使う。Unreal Engine のプロジェクトは例外で、代わりに `Algo::` を使う（`unreal/coding-style.md` を見る）。

## 数値リテラル

- `float` のリテラルには、すべて接尾辞 `f` をつける。`1.0` ではなく `1.0f` と書く。`double` のリテラルには、接尾辞をつけない。

## 制御構文

- `if`、`else`、`for`、`while`、`do` には、文が 1 つでも、必ず波括弧をつける。
- `enum` で `switch` を分岐させるときは、すべての列挙子の `case` を書く。
- `default` ケースは、エラーを扱う。想定外の値を、ログに出すか、アサートする。空にしてよいのは、意図があるときだけで、理由をコメントに書く。

## ループ

- `while` ループは、すべて `while (1)` と書く。無限ループ（`break` か `return` でしか抜けないループ）も同じである。`while (true)`、`while (i < count)` のような条件つきの `while`、`do` ループは書かず、無限ループを `for (;;)` でも書かない。書き方を 1 つにすると、検索しやすくなり、レビューで書き方が話題になることもなくなる。
- ストリームやリーダーから読むループや、`while (std::getline(stream, line))` のように条件の中で値を取り出すループも、例外にしない。`for` ではなく `while (1)` で書き、本体で値を取り出し、失敗したら `break` で抜ける。
- 範囲の要素を順にたどるときは、範囲 `for` を使う。1 つのループ変数の初期化、条件、更新を、`for` の 3 つの部分すべてに書けるとき（回数を数える、リストの `next` ポインターをたどる、など）は、`for` を使う。ほかは `while (1)` で書く。`for (; condition;)` のような、条件があって更新のない `for` は書かない。
- `while (1)` のループを抜ける条件は、ループの本体に `if` で書き、`break` か `return` で抜ける。出口が `while` の行に隠れず、本体にあるようにするためである。`while` の条件には入れない。
- 本体を必ず 1 回は実行するときは、`break` で抜ける `if` を本体の最後に置く。このように最後で確認するループでは、`continue` を使わない。確認が飛ばされるためである。
- マクロの本体を包む `do { } while (0)` は、ループではないので、この節の対象外である。

```cpp
// Bad
while (!IsFinished())
{
    Update();
}

// Good
while (1)
{
    if (IsFinished())
    {
        break;
    }

    Update();
}
```

- 公式規約には、無限ループの書き方の規則がない。C++ Core Guidelines の ES.87 は、整数を条件に使うときは、明示的に比べるよう求める。整数は、3 つ以上の値を取りうるためである。無限ループのリテラルの `1` には、触れていない。
- ES.77 は、`break` と `continue` をできるだけ少なくするよう求める。長いループの本体では、見落としやすいためである。この節は、条件を書けるところでも、`while` ループの出口を `break` か `return` にするよう求める。すべての `while` ループを `while (1)` と書き、条件つきの `while` と `do` ループを書かないのは、プロジェクトの規則で、公式規約と食い違うところでは、この規則が公式規約に優先する。
- `while (1)` は、`core-guidelines.md` の ES.72 よりも優先する。無限ループは、カウンターがあっても `while (1)` と書く。
- `core-guidelines.md` の ES.73 の `while` ループも、`while (1)` と `break` で書く。

## 初期化

- 型の既定値での初期化は、ブレースで書く。`int tmp{};` は 0、`MyClass* node{};` は nullptr。
- 既定値以外の値での初期化は、`=` で書く。`int hitPoint = 100;`、`std::string label = "Player";`。宣言に直接続くブレースへ値を入れない（`int hitPoint{100};` は不可）。`=` の後ろのブレースは、要素を与えるものなので可（`std::vector<int> indices = { 1, 2, 3 };`）。
- `()` を使うのは、`=` で書けないときだけ。コンストラクターが `explicit` のとき、またはブレースだと別のオーバーロードが選ばれるとき。`std::lock_guard<std::mutex> lock(mutex);` は `explicit`、`std::vector<int> buffer(5);` はゼロ初期化された要素 5 個で、`{5}` だと値 5 が 1 個になる。
- この規則は、どこでも `{}` での初期化を優先する、という公式規約より優先する。

## 列挙体

- `enum class` の最後の列挙子として、必ず `MAX` を定義する。`enum class SceneType { Title, MainGame, MAX };`。
- `MAX` は、`for` 文の終端など、個数としてだけ使う。値ではない。これは「制御文」の `case` の規則の例外で、`switch` に `case` は書かず、`default` の、想定外の値と同じ扱いにする。

## 引数の渡し方

- 関数が変更しない値型（基本型やコピーの軽い型）は、`const T` の値渡しにする。変更しない、それ以外の型は、`const T&` で渡す。関数が呼び出し元のために変更する引数は、どの型でも `T&` で渡す。
- 宣言の `const` と、定義の `const` を、一致させる。
- 保存先（コンテナー、メンバー、所有権を受け取る `std::unique_ptr`）へムーブする引数は、どの型でも値渡しにし、ムーブで変更されるので、非 `const` のままにする。

```cpp
// Bad: the parameters are not modified, but they are not const.
void SetHitPoint(int hitPoint);

void AddPlayer(std::string name);

// Good: const by value for a value type, const reference for any other type.
void SetHitPoint(const int hitPoint);

void AddPlayer(const std::string& name);

// Good: a parameter that is modified for the caller is a non-const reference.
void Damage(int& hitPoint);

// Good: a parameter that is moved into storage is a non-const value.
void Store(std::unique_ptr<Widget> widget);
```

このファイルの例は、短くするために、要点でない箇所の概要コメントを省いている。例は、他のルートのコードと同じく、`std::` の型と空白を使う。Unreal Engine のコードでは、エンジンの型とタブを使う（`unreal/coding-style.md` と Epic の規約を見る）。

## インクルード

- ファイル自身のヘッダーを先頭に置き、1 行空けてから、他の include を並べる。
- 他の include は、パスの `/` の数が少ない（階層が浅い）ものを先にする。同じ階層の中は、アルファベット順にする。相対パス（`../`）は、絶対パスの後に置く。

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

## クラスの並び

- クラスのメンバーは、4 つのグループに分けて並べる。public 関数、public 変数（やむを得ない場合のみ。データだけの `struct` は除く）、private 関数、private 変数。グループごとに、アクセス修飾子を書き直す。直前と同じでも省略しない。繰り返し書かれた `public:` と `private:` が、今どのグループを読んでいるかを示す。
- `protected` は、原則使わない。継承先で、設計から外れた使い方ができてしまい、バグの温床になるためである。この規則は、`protected` を許す公式規約より優先する。
- グループの中は、`common/coding-style.md`（宣言の順序）のとおりに並べる。コンストラクターとデストラクターは、グループの先頭に並べて置く。

```cpp
class InventoryWindow
{
public:
    // Creates the window in the closed state.
    InventoryWindow();

    // Releases the item list.
    ~InventoryWindow();

    // Opens the window.
    void Open();

    // Closes the window.
    void Close();

    // Updates the selection every frame.
    void Update();

    // Draws the window.
    void Draw() const;

    // Whether the window is open. true = open, false = closed.
    bool IsOpen() const;

    // Index of the selected item. -1 when nothing is selected.
    int GetSelectedIndex() const;

private:
    // Rebuilds the item list from the inventory.
    void RebuildItemList();

    // Applies the current filter to the item list.
    void ApplyFilter();

private:
    // true = open, false = closed.
    bool isOpen{};

    // Index of the selected item. -1 when nothing is selected.
    int selectedIndex{};
};
```

## 機能グループ

- 複数のサブシステムを駆動するクラスでは、メンバーが機能グループに分かれる。各機能グループの先頭メンバーの上に、区切りコメント `//---< Screen >---`（`common/coding-style.md` の区切りの形式のとおり）を、そのメンバーと同じインデントで置く。直後に空行を 1 行入れ、そのメンバー自身の 1 行コメントを書く。
- C++ のクラスのメンバーには、`common/coding-style.md`（グルーピング）の区切りの規則に代えて、この規則を適用する。
- 機能グループも、「宣言の順序」のグループである。メンバーは抽象度の順に並べ、対は隣接させる。コンストラクターとデストラクターは、アクセス区分の先頭、最初の機能グループの前に置く。
- 機能グループは、1 つのアクセス区分の内側に収まり、2 つの区分に跨らない。4 つのアクセス区分の順序は変えず、機能グループに `public:` を付け直さない。
- ハイフンと半角スペースは、`common/coding-style.md`（区切りの形式）のとおりに書く。桁を揃えるための埋め草は入れない。
- 名前が指すのは、メンバーではなくグループである。3 語以内の名詞で、動詞は使わない。機能グループが 1 つだけのクラスには、区切りコメントを置かない。
- 区切りコメントは、ヘッダーだけに書く。`.cpp` は、ヘッダーの並びを、メンバー単位でそのまま繰り返す。
- 新しいメンバーは、所属する機能の区切りコメントの直下に入れ、アクセス区分の末尾に足さない。問い合わせ・述語は、その機能グループの末尾に置く。機能グループの最後のメンバーが居なくなったら、同じ変更で区切りコメントも消す。機能名を変えたら、区切りコメントも変える。

```cpp
class LobbyScene
{
public:
    //---< Screen >---

    // Enters the lobby. All child windows start closed.
    void Enter();

    // Leaves the lobby. Open child windows are closed here.
    void Exit();

    //---< Inventory >---

    // Opens the inventory. Does nothing when it is already open.
    void OpenInventory();

    // Number of the selected item. -1 when nothing is selected.
    int GetSelectedItemIndex() const;
};
```

## 命名

- 型と関数は PascalCase、変数・メンバー・引数は camelCase で名付ける。この規則は、`underscore_style` を好む公式規約より優先する。Unreal Engine のコードは、代わりに Epic の規約に従う（`unreal/coding-style.md` を見る）。
