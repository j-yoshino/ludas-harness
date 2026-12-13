<!-- source: rules/unreal/coding-style.md · source-sha256: 50cc21caae94d8ef438417aba86747d68bf99561c706bbad7db73ef08b964faf -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cpp`、`**/*.h`、`**/*.hpp`、`**/*.Build.cs`、`**/*.Target.cs`

# Unreal Engine Coding Style

## ビルドのチェック

- ゲームをチェックするときは、Unity ビルドを無効にする。各ソースファイルが単独でコンパイルされ、足りないインクルードが、別のファイルに隠されなくなる。
- チェックは、`-stompmalloc` をつけて行う。解放済みのメモリへのアクセスが、古いデータを読まずに、すぐに失敗する。

## アルゴリズム

- 手書きのループの代わりに、合うものがあれば、`Algo::`（たとえば `Algo::Find`）を使う。`TArray` などのエンジンのコンテナで使える。Unreal Engine のコードでは、`<algorithm>` より、これを優先する。

## コメント

- ドキュメントコメントは、`unreal/epic-coding-standard.md` が求める JavaDoc 形式で書く。Unreal Engine のコードでは、`cpp/coding-style.md` の XML 形式より、これが優先する。
- Unreal Engine のコードでも、日本語のコメントを許す。`common/coding-style.md`（コメント）のプロジェクトの規則が、Epic の規約が求める US English より優先する。

## クラスの並び

- Unreal Engine のコードでも、`protected` は使わない。`cpp/coding-style.md`（クラスの並び）のプロジェクトの規則が、`protected` のアクセサを足す Epic の規約より優先する。

## 列挙体

- `UENUM` の `MAX` には `UMETA(Hidden)` を付け、エディターに表示されないようにする。

## メモリ管理

- `std::unique_ptr` と `std::shared_ptr` で所有権を持つ、という C++ Core Guidelines の助言は、エンジンの型には適用しない。`UObject` 型には `UPROPERTY` と `TObjectPtr` を、それ以外の型には、次のエンジンのスマートポインタを使う。
- `UObject` 派生型は、`UPROPERTY()` のフィールドか `TObjectPtr<T>` で持つ。`UPROPERTY` の無い生ポインタは、ガベージコレクションのあとに、ダングリングする。
- オブジェクトより長生きしうる、所有しない参照には、`TWeakObjectPtr<T>` を使う。
- `UObject` ではない型には、`TUniquePtr`、`TSharedPtr`、`TSharedRef`（エンジンのコンテナ）を使う。`std::` のスマートポインタは使わない。

## コンテナと文字列

- エンジンに面するコードでは、`std::vector` や `std::map` の代わりに、`TArray`、`TMap`、`TSet` を使う。
- 文字列の型は、用途で選ぶ。可変の文字列は `FString`、よく比較する識別子は `FName`、ユーザーに見えてローカライズされるテキストは `FText`。ユーザーに見える文字列を `FString` にハードコードしない。

## ヘッダー

- include-what-you-use に従い、前方宣言で、ヘッダーを小さく保つ。
- `#include "X.generated.h"` は、`UCLASS` や `USTRUCT` のヘッダーの、最後のインクルードにする。これは、`cpp/coding-style.md`（インクルード）の順序より優先する。

## オブジェクトの生成

- `new` と `delete` は使わない。生成は、`NewObject`、`CreateDefaultSubobject`、`SpawnActor` で行う。
- 破棄は、ガベージコレクターに任せる。`UObject` を `delete` しない。

## 引数

- `UObject` 派生型は、参照ではなく、ポインタで渡す。関数がそのオブジェクトを変更しないときは、Epic の const の規約のとおり、`const` のポインタ（`const AActor*`）で渡す。
- 値型は、`cpp/coding-style.md`（引数の渡し方）のとおり、値渡しにし、関数が変更しないときは `const` にする。それ以外の `UObject` ではない型は、関数が変更しないときは `const T&`、変更するときは `T&` で渡す。

## 整数型

- `TArray::Num()` と突き合わせる値と、添字は、比較にキャストを要らなくするために、`int32` にする。`-1`（`INDEX_NONE`）を「無し」に使うとき、または符号付きの移動量にも、`int32` を使う。
- それ以外の値は、収まる最小の符号なしの型を選ぶ。設計で個数が決まっているもの（タブ、ノード、カーソル位置、スロットなど）は、255 に収まるので `uint8`、255 を超えうるなら `uint16` にする。広い型にするのは、実行時に増減して、小さな上限が無い値（チャットの件数、サーバーから来るプレイヤー数など）だけである。
- `int8` は符号付きである。範囲が確実に収まる、符号付きの値にだけ使う。
- `Num()` を回すループ変数は、`Num()` の戻り型（`TArray` なら `int32`）にして、比較にキャストを要らなくする。コンテナの中身が少ないからといって、`uint8` に絞らない。

## ローカル変数

- Unreal Engine のコードでは、Epic の規約に従い、複雑な部分式に、`const` の中間変数で名前を付ける。これは、`common/coding-style.md`（ローカル変数）の規則の例外である。
