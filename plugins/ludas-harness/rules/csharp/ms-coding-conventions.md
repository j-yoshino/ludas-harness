---
type: Guideline Summary
description: "Condensed rules from the Microsoft C# code conventions."
paths:
  - "**/*.cs"
  - "**/*.csx"
sources:
  - resource: "https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/coding-conventions"
    title: "Microsoft: Common C# code conventions"
    x-ludas-license: "CC BY 4.0"
---
# C# — Microsoft code conventions (condensed)

> This file extends [common/coding-style.md](../common/coding-style.md) with C# specific content.
> **Source**: https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/coding-conventions
> **License**: CC BY 4.0 (source: Microsoft, dotnet/docs). This file is a condensed paraphrase, not a copy.
> **Retrieved**: 2026-11-29
> **Citations**: `(String data)` is the section heading on the source page.
> **Precedence**: engine-specific rules > this file > the `coding-style.md` of this set. Where rules conflict, the higher one wins; non-conflicting rules all apply.
> **Scope note**: the source describes the conventions of Microsoft's documentation team for its own samples; only rules that suit production code are kept here.

## General language practices
- Adopt current language features and retire obsolete constructs (Language guidelines)
- Catch only exceptions you can actually handle; avoid bare `Exception` unless filtered (Language guidelines)
- Throw and catch specific exception types so messages stay meaningful (Language guidelines)
- Use LINQ for collection manipulation when it reads better (Language guidelines)
- Use `async`/`await` for I/O-bound work and watch for deadlocks, using `ConfigureAwait` where suitable (Language guidelines)
- Write `string` and `int`, including `nint` and `nuint`, not the runtime type names (Language guidelines)
- Keep logic simple and clear; avoid convoluted flow (Language guidelines)

## Strings, initialization, collections
- Build short strings with interpolation instead of concatenation (String data)
- Use `StringBuilder` for appending in loops or with large text (String data)
- Choose raw string literals over escape sequences or verbatim strings (String data)
- Put expressions inside interpolation holes rather than using positional placeholders (String data)
- Name record primary constructor parameters in PascalCase (Constructors and initialization)
- Name class and struct primary constructor parameters in camelCase (Constructors and initialization)
- Mark properties `required` instead of forcing values through constructors (Constructors and initialization)
- Initialize every collection type with collection expressions such as `[1, 2]` (Arrays and collections)

## Delegates and events
- Prefer `Func<>` and `Action<>` over declaring custom delegate types (Delegates)
- Invoke such delegates using the signature the generic type defines (Delegates)
- When you must declare a delegate type, instantiate it with the short syntax (Delegates)
- Handle events that never get unsubscribed with a lambda expression (Event handling)

## Exceptions, operators, object creation
- Use `try-catch` for ordinary exception handling (`try-catch` and `using` statements in exception handling)
- Replace a `try-finally` whose finally only calls `Dispose` with `using` (`try-catch` and `using` statements in exception handling)
- Prefer the brace-less `using var` declaration form (`try-catch` and `using` statements in exception handling)
- Use short-circuiting `&&` and `||` rather than `&` and `|` for conditions (`&&` and `||` operators)
- Rely on short-circuiting to guard risky second operands, such as division by a possibly zero value (`&&` and `||` operators)
- Use target-typed `new()` when the variable type equals the created type (`new` operator)
- Skip `new()` when the declared type is an interface or a base class (`new` operator)
- Use object initializers instead of separate property assignments (`new` operator)

## Static members
- Reference static members through their declaring class name (Static members)
- Never qualify an inherited static with a derived class name (Static members)

## LINQ
- Give query variables meaningful names, like `seattleCustomers` (LINQ queries)
- Alias anonymous-type members so they use PascalCase (LINQ queries)
- Rename result properties that would be ambiguous, such as two `Name` values (LINQ queries)
- Declare query and range variables with `var`, overriding the general `var` limits (LINQ queries)
- Align query clauses beneath the `from` clause (LINQ queries)
- Put `where` before other clauses so later steps see filtered data (LINQ queries)
- Reach inner collections with extra `from` clauses instead of `join` (LINQ queries)

## Implicit typing
- Use `var` when the right side makes the type obvious (Implicitly typed local variables)
- Treat `new`, explicit casts, and literals as obvious; method names are not enough (Implicitly typed local variables)
- Avoid `var` when the type is unclear from the initializer (Implicitly typed local variables)
- Do not encode the type in the variable name; name the meaning instead (Implicitly typed local variables)
- Never use `var` as a stand-in for `dynamic`; write `dynamic` for runtime inference (Implicitly typed local variables)
- Use `var` for the counter in `for` loops (Implicitly typed local variables)
- Type `foreach` loop variables explicitly, since element types are rarely obvious (Implicitly typed local variables)
- Take care that `var` in `foreach` does not silently switch `IQueryable` to `IEnumerable` (Implicitly typed local variables)

## Namespaces and usings
- Declare namespaces file-scoped (`namespace X;`) since most files hold one (File scoped namespace declarations)
- Place `using` directives above the namespace, where names are fully qualified (Place the using directives outside the namespace declaration)
- Inside-namespace usings resolve relatively and can break when a dependency adds a namespace (Place the using directives outside the namespace declaration)
- If a using must sit inside a namespace, prefix it with `global::` (Place the using directives outside the namespace declaration)

## Layout and style
- Indent with four spaces and no tab characters (Style guidelines)
- Align code consistently and split long statements across lines (Style guidelines)
- Use Allman braces: each brace on its own line at the current indent (Style guidelines)
- Break lines before binary operators when wrapping is needed (Style guidelines)
- Keep to one statement and one declaration per line (Layout conventions)
- Indent continuation lines by one level when the editor does not (Layout conventions)
- Leave a blank line between methods and between properties (Layout conventions)
- Add parentheses to make expression grouping obvious, unless demonstrating precedence (Layout conventions)

## Comments
- Document types and public members with XML doc comments (Comment style)
- Put each comment on its own line, never trailing code (Comment style)
- Start comment text with a capital letter and finish with a period (Comment style)
- Put exactly one space between `//` and the comment text (Comment style)
