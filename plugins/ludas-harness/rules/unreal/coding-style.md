---
type: Rule
description: "Project-specific Unreal Engine rules: checking builds with unity build disabled and -stompmalloc, using Algo::, documentation comments, memory management, containers and strings, headers, object creation, parameters, integer types, widgets, and local variables."
paths:
  - "**/*.cpp"
  - "**/*.h"
  - "**/*.hpp"
  - "**/*.Build.cs"
  - "**/*.Target.cs"
---
# Unreal Engine Coding Style

## Checking Builds

- When you check the game, disable the unity build, so that each source file compiles on its own and a missing include is not hidden by another file.
- Run the check with `-stompmalloc`, so that access to freed memory fails at once instead of reading stale data.

## Algorithms

- Use `Algo::` (for example `Algo::Find`) in place of a hand-written loop when one fits. It works with engine containers such as `TArray`; prefer it to `<algorithm>` in Unreal Engine code.

## Comments

- Write documentation comments in the JavaDoc style that `unreal/epic-coding-standard.md` asks for. In Unreal Engine code this takes precedence over the XML format of `cpp/coding-style.md`.
- Write a summary comment on every declaration, private ones included, as `common/coding-style.md` (Comments) asks, and not only on the public declaration; this takes precedence over the Epic standard. Do not repeat it on the definition.
- When you omit `@return` because the purpose line states the result, write both meanings of a `bool` result in the purpose line (`true = ...`, `false = ...`), as `common/coding-style.md` (Comments) asks.
- Japanese comments are allowed in Unreal Engine code too: the project rule in `common/japanese-writing.md` takes precedence over the US English that the Epic standard asks for.

## Class Layout

- Do not use `protected` in Unreal Engine code either: the project rule in `cpp/coding-style.md` (Class Layout) takes precedence over the Epic standard that adds `protected` accessors.

## Enumerations

- Mark `MAX` of a `UENUM` with `UMETA(Hidden)`, so that it does not show in the editor.

## Memory Management

- The C++ Core Guidelines advice to hold ownership with `std::unique_ptr` and `std::shared_ptr` does not apply to engine types: use `UPROPERTY` and `TObjectPtr` for `UObject` types, and the engine smart pointers below for other types.
- Hold a `UObject`-derived type in a `UPROPERTY()` member, as `TObjectPtr<T>`. A member without `UPROPERTY`, raw pointer or `TObjectPtr`, is not safe from garbage collection.
- Use `TWeakObjectPtr<T>` for a non-owning reference that can outlive the object.
- For a type that is not a `UObject`, use `TUniquePtr`, `TSharedPtr` or `TSharedRef` (engine containers). Do not use `std::` smart pointers.

## Containers and Strings

- In code that faces the engine, use `TArray`, `TMap` and `TSet` in place of `std::vector` and `std::map`.
- Choose the string type by its use: `FString` for a mutable string, `FName` for an identifier that is compared often, `FText` for text the user sees and that is localized. Do not hard-code a string the user sees in an `FString`.

## Headers

- Follow include-what-you-use: keep headers small with forward declarations.
- Put `#include "X.generated.h"` last among the includes of a `UCLASS` or `USTRUCT` header. This takes priority over the order of `cpp/coding-style.md` (Includes).

## Object Creation

- Do not use `new` or `delete`. Create objects with `NewObject`, `CreateDefaultSubobject` or `SpawnActor`.
- Leave destruction to the garbage collector. Do not `delete` a `UObject`.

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

## Parameters

- Pass a `UObject`-derived type by pointer, not by reference. When the function does not modify the object, pass a pointer to `const` (`const AActor*`), as the Epic standard asks for const correctness.
- Pass any non-`UObject` type, a value type included, as `const T&` when the function does not modify it, and as `T&` when it modifies it for the caller, as the Epic standard asks. This is the exception to the by-value rule of `cpp/coding-style.md` (Parameter Passing). A parameter that is moved into storage is passed by value, as in `cpp/coding-style.md` (Parameter Passing).

## Integer Types

- A value that is compared with `TArray::Num()` or used as an index is `int32`, so that the comparison needs no cast. Use `int32` also when `-1` (`INDEX_NONE`) means "none" or when the value is a signed movement.
- For any other value, choose the smallest unsigned type that holds it. A count that the design fixes (tabs, nodes, cursor positions, slots) fits in 255, so use `uint8`; use `uint16` when it can exceed 255. Use `uint8` for a constant or a value that the design sets: a value that comes from `Num()` stays `int32`, so that no narrowing conversion happens. A tab index that is compared with `Num()` is `int32`, while the number of tabs that the design fixes is `uint8`. Use a wider type only for a value that grows or shrinks at run time with no small upper limit, such as a chat message count or a player count that comes from the server.
- `int8` is signed: use it only for a signed value whose range surely fits.
- Give a loop variable over `Num()` the return type of `Num()` (`int32` for `TArray`), so that the comparison needs no cast. Do not narrow it to `uint8` because the container is small.

## Widgets

- In a parent class of a widget blueprint (WBP) that several screens share, bind a widget with `meta = (BindWidgetOptional)` when some screens have it and others do not. `meta = (BindWidget)` fails to compile the WBP of any screen that has no widget of that name, and so that screen can no longer use the parent class.
- A `BindWidgetOptional` member is `nullptr` on a screen that has no such widget. Check it with `IsValid()` before you use it. Do not use `ensureAlways` or `check` for it: a missing widget is expected on those screens, so it is not an error.
- Keep `meta = (BindWidget)` for a widget that every screen has.
- With `BindWidget` and `BindWidgetOptional`, the name of the widget in the WBP must match the name of the member.
- Mark a member that you fetch yourself (for example with `GetWidgetFromName`) and keep in a field with `UPROPERTY(Transient)`. You fill it at run time, so the engine must not serialize this reference. This follows the rule above to hold a `UObject` in a `UPROPERTY`. This does not apply to a member bound with `BindWidget` or `BindWidgetOptional`, because the engine fills those.
- The member names below only show the rules: follow the naming rules of each project.

```cpp
// Every screen has it. A screen without it fails to compile.
UPROPERTY(meta = (BindWidget))
TObjectPtr<UTextBlock> TitleText;

// Some screens have it. It is nullptr on a screen without it.
UPROPERTY(meta = (BindWidgetOptional))
TObjectPtr<UButton> CloseButton;

// Fetched with GetWidgetFromName. Not serialized.
UPROPERTY(Transient)
TObjectPtr<UWidget> CachedWidget;
```

## Local Variables

- In Unreal Engine code, follow the Epic standard: name a complex sub-expression with a `const` intermediate variable. This is the exception to the rule of `common/coding-style.md` (Local Variables).
