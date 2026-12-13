---
type: Guideline Summary
description: "Condensed rules from the Epic C++ Coding Standard for Unreal Engine."
paths:
  - "**/*.cpp"
  - "**/*.h"
  - "**/*.hpp"
  - "**/*.Build.cs"
  - "**/*.Target.cs"
sources:
  - resource: "https://dev.epicgames.com/documentation/unreal-engine/epic-cplusplus-coding-standard-for-unreal-engine"
    title: "Epic Games: Epic C++ Coding Standard for Unreal Engine"
    x-ludas-license: "No licence permitting reproduction was found"
---
# Unreal Engine — Epic C++ coding standard (condensed)

> This file extends [common/coding-style.md](../common/coding-style.md) with Unreal Engine specific content. It applies on top of the C++ rules of this project.
> **Source**: https://dev.epicgames.com/documentation/unreal-engine/epic-cplusplus-coding-standard-for-unreal-engine
> **License**: No licence permitting reproduction was found for the source (Epic Games). This file is a condensed paraphrase, not a copy.
> **Retrieved**: 2026-11-29
> **Citations**: `(命名規則)` is the section heading on the source page (Japanese).
> **Precedence**: this file > the C++ rules of this project (official language rules, e.g. C++ Core Guidelines) > the `coding-style.md` of this set. Where rules conflict, the higher one wins; non-conflicting rules all apply.

## Class layout
- Order class members for readers: public interface first, then protected and private parts (クラスの構成)

## Naming
- Write names and comments in US English (命名規則)
- Use PascalCase for types, variables and functions, without underscores between words (命名規則)
- Prefix every type name with a capital letter so it differs from its instances (命名規則)
- Prefix by kind: T templates, U UObject-derived, A AActor-derived, S widgets, I abstract interfaces, E enums, F most other classes and structs (命名規則)
- Structs modelled on Epic's concept pattern take the C prefix (命名規則)
- Choose the correct prefix because UnrealHeaderTool relies on it; typedefs take the prefix of their target type (命名規則)
- Prefix every bool variable with b, for example `bIsReady` (命名規則)
- Prefix template type parameters with In to tell them from member aliases of the same meaning (命名規則)
- Do not apply type-prefix letters to template type parameters or aliases built on them (命名規則)
- Name macros in upper case with underscores and a UE_ prefix (命名規則)
- Make names clear, unambiguous and descriptive; the wider the scope, the more descriptive, so do not over-abbreviate (命名規則)
- Declare one variable per line so each can carry its own comment (命名規則)
- Name types and variables as nouns, and methods as verbs describing the effect or the returned value (命名規則)
- Phrase bool-returning functions as true/false questions, such as `IsVisible()` (命名規則)
- Name procedures with a clear verb plus object; avoid vague verbs like Handle or Process (命名規則)
- Prefix by-reference output parameters with Out; combine with b for bools, as in `bOutResult` (命名規則)
- Make a function name describe its return value so the meaning of true or a number is obvious (命名規則)

## Portable types
- Use plain int only where width does not matter; use sized types for serialized or replicated data (移植可能な C++ のコード)
- Use fixed-width aliases: uint8, int8, uint16, int16, uint32, int32, uint64, int64 (移植可能な C++ のコード)
- Use bool, float, double and TCHAR; never assume their size and never use BOOL (移植可能な C++ のコード)
- Use PTRINT for integers that hold pointers (移植可能な C++ のコード)

## Standard library
- Do not mix UE idioms and standard-library idioms inside one API; consistency matters most (標準ライブラリの使用)
- Prefer `<atomic>` over the legacy TAtomic in new code (標準ライブラリの使用)
- Use `<type_traits>` where it overlaps UE traits; write new traits with lowercase value/type members (標準ライブラリの使用)
- Use `<initializer_list>` for brace-initialization support (標準ライブラリの使用)
- Confine `<regex>` to editor-only code (標準ライブラリの使用)
- `std::numeric_limits` and the `<cmath>` floating-point functions are allowed anywhere (標準ライブラリの使用)
- Use memcpy and memset directly only for a clear performance gain; otherwise use FMemory (標準ライブラリの使用)
- Avoid standard containers and strings except in interop code (標準ライブラリの使用)

## Comments
- Write self-explanatory code with meaningful names instead of cryptic ones (ガイドライン)
- Comment on why or intent, never restate what the line does (ガイドライン)
- Rewrite confusing code rather than excusing it with a comment (ガイドライン)
- Do not write comments that contradict the code (ガイドライン)
- Update comments when the intent of the code changes (フォーマットの例)
- Use JavaDoc-style comments; code documents the implementation, comments document intent (フォーマットの例)
- Put a method comment once, at its public declaration, and cover only what callers need (フォーマットの例)
- A class comment states the problem it solves and why it exists (フォーマットの例)
- Document parameters with units, expected ranges, impossible values and status-code meanings (フォーマットの例)
- Skip an explicit @return when the purpose already states the return value (フォーマットの例)
- Optionally add @warning, @note, @see or @deprecated, each on its own line (フォーマットの例)

## Const correctness
- Pass arguments as const pointers or references when the function does not modify them (Const を正しく設定する)
- Mark methods const when they do not mutate the object (Const を正しく設定する)
- Iterate containers with const references when the loop does not modify them (Const を正しく設定する)
- Make by-value parameters and locals const too, keeping declaration and definition identical (Const を正しく設定する)
- Exception: by-value parameters that will be moved into a container stay non-const (Const を正しく設定する)
- For a const pointer itself, put const after the star; references cannot be reseated (Const を正しく設定する)
- Never return a const value type; const pointers or references to const are fine (Const を正しく設定する)

## Modern C++ in UE
- The engine builds as C++20 at minimum; avoid compiler-specific features unless wrapped in macros (C++11 とモダン言語の記法)
- Use static_assert for compile-time checks (静的アサート)
- Mark overrides with override and sealed types with final (Override と Final)
- Use nullptr, never the NULL macro (Nullptr)
- Avoid auto except for lambdas, verbose iterator types and template code; keep types visible (オート)
- Do not use C++20 structured bindings (オート)
- When auto is allowed, still spell out const, & and * (オート)
- Prefer range-based for over explicit iterators, including TMap and TFieldRange loops (Range-Based for)
- Keep lambdas short, a few statements at most; document non-trivial ones like functions (Lambda と匿名関数)
- Capture explicitly, never with [&] or [=] (Lambda と匿名関数)
- In deferred lambdas, capture no locals or members by reference; pointer captures, including `this`, risk crashes (Lambda と匿名関数)
- Bind deferred lambdas with CreateWeakLambda or CreateSPLambda, or capture TWeakObjectPtr/TWeakPtr (Lambda と匿名関数)
- Comment why a deferred lambda's captures are safe when these rules are not followed (Lambda と匿名関数)
- Give large lambdas, or ones returning another call, an explicit return type (Lambda と匿名関数)
- Use `enum class` with an explicit underlying type, including for UENUM, not namespace enums (強い型付けの列挙型)
- UPROPERTY enums use the enum class directly instead of TEnumAsByte; Blueprint-exposed ones stay uint8 (強い型付けの列挙型)
- Use ENUM_CLASS_FLAGS for flag enums, include a None = 0 value, and compare against None (強い型付けの列挙型)
- Move with MoveTemp; returning containers and strings by value is cheap (ムーブ セマンティクス)
- Default member initializers are a judgement call, more suited to game code than engine code (デフォルト メンバー初期化子)

## Formatting
- Put braces on their own lines, even for one-line functions (中括弧)
- Always use braces for single-statement blocks, including if and else (If - Else)
- Align each else-if with its opening if (If - Else)
- Indent execution blocks with tabs set to four columns; use spaces only for alignment, also in C# (タブとインデント)
- Make switch fallthrough explicit with a break, return, or fallthrough comment; empty stacked cases are exempt (Switch 文)
- Always include a default case in switch statements (Switch 文)
- Attach pointer and reference symbols to the type, as in `FFoo* Ptr` (一般的なスタイルの問題)
- Do not put a space between a function name and its opening parenthesis (一般的なスタイルの問題)
- Wrap string literals in TEXT() (一般的なスタイルの問題)
- Name complex sub-expressions with const intermediate variables (一般的なスタイルの問題)
- Do not shadow variables from outer scopes (一般的なスタイルの問題)
- Prefer named constants over anonymous literals in calls (一般的なスタイルの問題)
- Resolve compiler warnings; suppress with #pragma only as a last resort (一般的なスタイルの問題)
- Hoist repeated work out of loops (一般的なスタイルの問題)
- Leave a trailing blank line at the end of every `.cpp` and `.h` file, for gcc (一般的なスタイルの問題)
- Do not define non-trivial static variables in headers; declare them `extern` and define them in the `.cpp` (一般的なスタイルの問題)
- Keep sweeping behaviour-neutral changes, such as whitespace or mass renames, apart from behaviour changes (一般的なスタイルの問題)
- Initialize a variable close to where it is used, and split long methods into named sub-methods (一般的なスタイルの問題)
- Keep debug code out of check-ins unless it is finished and useful (一般的なスタイルの問題)

## Namespaces, includes, encapsulation
- Do not use namespaces for UCLASS or USTRUCT types; put new non-reflected APIs under `UE::` (名前空間)
- Put internals in a nested Private namespace, and never place macros in namespaces (名前空間)
- Never write using declarations at global scope, not even in .cpp files, because of unity builds (名前空間)
- Name files without type prefixes, such as Scene.cpp (物理的な依存関係)
- Guard every header with `#pragma once` (物理的な依存関係)
- Prefer forward declarations; include precisely the headers needed and never rely on transitive includes (物理的な依存関係)
- Do not include standard headers from other headers or the monolithic Core.h (物理的な依存関係)
- Inline only trivial accessors or where profiling shows a gain; be more careful with `FORCEINLINE` (物理的な依存関係)
- Put cross-module definitions in the public directory and everything else in private (物理的な依存関係)
- Declare members private unless part of the public or protected interface; add protected accessors (カプセル化)
- Mark classes not meant for derivation as final (カプセル化)
