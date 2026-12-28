# 契約: 足す文章と直す文章

## 英語（`rules/unreal/coding-style.md`、"## Object Creation" の節の次）

````markdown
## Object Validity

- Check whether a reference to a `UObject`-derived type is usable with `IsValid()`. Do not use `!= nullptr`, `== nullptr` or an implicit conversion to `bool` for it (`if (Object)`, `!Object`, `Object &&`, `Object ?`, `if (UFoo* Foo = Cast<UFoo>(X))`). Write the last one as `if (UFoo* Foo = Cast<UFoo>(X); IsValid(Foo))`. `IsValid()` returns true only for an object that is non-null, reachable and not pending kill or garbage, while a comparison with `nullptr` lets an object that is marked for destruction pass.
- This applies to the condition of `check`, `ensure` and `ensureAlways` too. There is no exception, not even right after the object is created.
- Check an interface reference through its object: `IsValid(Interface.GetObject())` for `TScriptInterface`, and `IsValid(Cast<UObject>(InterfacePtr))` for a raw interface pointer.
- The `IsValid()` of this section is the global function, for `UObject`-derived types only, not for other types such as `F` structs and classes. The `IsValid()` member function of a pointer type such as `TWeakObjectPtr` or `TSharedPtr` is outside this section, so keep using it. `IsValid()` does not replace how a reference is held: a member without `UPROPERTY`, raw pointer or `TObjectPtr`, is not safe from garbage collection, and `IsValid()` cannot make it safe (Memory Management).

```cpp
// Bad: an actor that is marked for destruction passes.
check(TargetActor != nullptr);

// Good
check(IsValid(TargetActor));
```
````

Widgets の節の、2 つ目の箇条の次の文を直す。ほかの文は変えない。

- 変更前: `` Check it for `nullptr` before you use it. ``
- 変更後: `` Check it with `IsValid()` before you use it. ``

## 日本語（`rules-ja/unreal/coding-style.md`、同じ位置）

````markdown
## オブジェクトの有効性

- `UObject` 派生の型の参照が使えるかは、`IsValid()` で判定する。`!= nullptr`、`== nullptr`、`bool` への暗黙の変換（`if (Object)`、`!Object`、`Object &&`、`Object ?`、`if (UFoo* Foo = Cast<UFoo>(X))`）で代用しない。最後の形は、`if (UFoo* Foo = Cast<UFoo>(X); IsValid(Foo))` と書く。`IsValid()` が true を返すのは、`nullptr` でなく、到達可能で、破棄予定でもゴミでもないオブジェクトだけである。`nullptr` との比較は、破棄を指示されたオブジェクトを通してしまう。
- `check`、`ensure`、`ensureAlways` の条件式も同じである。例外はない。オブジェクトを生成した直後でも同じである。
- インターフェイスの参照は、中身のオブジェクトを判定する。`TScriptInterface` は `IsValid(Interface.GetObject())`、インターフェイスの生ポインターは `IsValid(Cast<UObject>(InterfacePtr))` とする。
- この節の `IsValid()` はグローバル関数で、`UObject` 派生の型だけに使う。`F` で始まる構造体やクラスなど、ほかの型には使わない。`TWeakObjectPtr` や `TSharedPtr` などのポインター型のメンバー関数 `IsValid()` は、この節の対象外で、そのまま使う。`IsValid()` は、参照の持ち方の代わりにもならない。`UPROPERTY` のないメンバーは、生ポインターでも `TObjectPtr` でも GC に対して安全でなく、`IsValid()` でも安全にならない（メモリ管理）。

```cpp
// 悪い例: 破棄を指示された Actor も通る。
check(TargetActor != nullptr);

// 良い例
check(IsValid(TargetActor));
```
````

Widgets の節の文は、「使う前に `nullptr` を確認する。」を「使う前に `IsValid()` で判定する。」に直す。

## Memory Management の節の文

英語:

- 変更前: `` - Hold a `UObject`-derived type in a `UPROPERTY()` field or in a `TObjectPtr<T>`. A raw pointer without `UPROPERTY` dangles after garbage collection. ``
- 変更後: `` - Hold a `UObject`-derived type in a `UPROPERTY()` member, as `TObjectPtr<T>`. A member without `UPROPERTY`, raw pointer or `TObjectPtr`, is not safe from garbage collection. ``

日本語の変更後:

- `` - `UObject` 派生の型は、`UPROPERTY()` を付けたメンバーに、`TObjectPtr<T>` で持つ。`UPROPERTY` のないメンバーは、生ポインターでも `TObjectPtr` でも GC に対して安全でない。 ``

## README と CHANGELOG.md の 0.17.0 の要約（同じ文）

`0.17.0` では、Unreal の rules に、`UObject` の有効性の判定の規則を足しました（機能 017）。`UObject` 派生の参照が使えるかは、`!= nullptr` ではなく `IsValid()` で判定します。`check` と `ensure` の条件式も同じです。インターフェイスは、中身の `UObject` を判定します。`BindWidgetOptional` のメンバーの判定も `IsValid()` にそろえ、メモリ管理の節の `TObjectPtr` の説明も直しました。導入先では、更新したあとに `/ludas-harness:setup` を再実行すると、反映されます。
