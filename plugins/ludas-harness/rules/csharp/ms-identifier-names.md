---
type: Guideline Summary
description: "Condensed rules from the Microsoft C# identifier naming guidelines."
paths:
  - "**/*.cs"
  - "**/*.csx"
sources:
  - resource: "https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/identifier-names"
    title: "Microsoft: C# identifier naming rules and conventions"
    x-ludas-license: "CC BY 4.0"
---
# C# — Microsoft identifier naming (condensed)

> This file extends [common/coding-style.md](../common/coding-style.md) with C# specific content.
> **Source**: https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/identifier-names
> **License**: CC BY 4.0 (source: Microsoft, dotnet/docs). This file is a condensed paraphrase, not a copy.
> **Retrieved**: 2026-11-29
> **Citations**: `(Pascal case)` is the section heading on the source page.
> **Precedence**: engine-specific rules > this file > the `coding-style.md` of this set. Where rules conflict, the higher one wins; non-conflicting rules all apply.
> **Scope note**: the source describes the conventions of Microsoft's documentation team for its own samples; only rules that suit production code are kept here.

## Compiler-enforced identifier rules
- Begin every identifier with a letter or an underscore (Naming rules)
- Build the rest from Unicode letters, digits, connecting, combining or formatting characters (Naming rules)
- Expect characters outside those Unicode categories to be silently turned into underscores (Naming rules)
- Prefix with `@` to reuse a keyword as a name; reserve this for interop with other languages (Naming rules)
  - The `@` is not part of the name, so `@if` declares a member called `if` (Naming rules)

## General conventions
- Treat conventions as consistency aids that the compiler does not enforce; follow them unless the project says otherwise (Naming conventions)
- Use PascalCase for types, namespaces and every public member (Naming conventions)
- Make names meaningful and descriptive for variables, methods and classes (Naming conventions)
- Favor clarity over short names (Naming conventions)
- Skip abbreviations and acronyms unless they are universally understood (Naming conventions)
- Avoid one-letter names, except for trivial loop counters (Naming conventions)
- Never put two underscores in a row in a name; the compiler reserves that form (Naming conventions)
- Name namespaces descriptively, using reverse domain name notation (Naming conventions)
- Pick assembly names that reflect the assembly's main purpose (Naming conventions)
- Enforce capitalization, prefix, suffix and separator rules through editorconfig naming rules (Naming conventions)
- Apply public-member guidance equally to protected and protected internal members (Naming conventions)

## Type-level naming
- Give classes, structs, delegates and records PascalCase names (Pascal case)
- Start interface names with a capital `I`, then PascalCase, e.g. `IJobQueue` (Pascal case)
- End attribute type names with the suffix `Attribute` (Naming conventions)
- Use a singular noun for a plain enum and a plural noun for a flags enum (Naming conventions)

## Member-level naming
- Use PascalCase for public fields, properties and events (Pascal case)
- Use PascalCase for all methods and local functions (Pascal case)
- Use PascalCase for constants, including private, internal and local ones (Naming conventions)
- Use PascalCase for positional record parameters, since they become public properties (Pascal case)

## Fields, locals and parameters
- Use camelCase for private and internal non-constant fields (Camel case)
- Start private and internal instance fields with `_` (Camel case)
- Start private and internal static fields with `s_` (Camel case)
- Start thread-static fields with `t_` (Camel case)
- Treat the `s_` rule as configurable, since it differs from Visual Studio defaults (Naming conventions)
- Use camelCase for local variables, including delegate-typed ones (Camel case)
- Use camelCase for method parameters (Camel case)
- Use camelCase for method arguments in general (Naming conventions)

## Primary constructor parameters
- Use camelCase for class and struct primary constructor parameters, like other parameters (Primary constructor parameters)
- Use PascalCase for record primary constructor parameters, as they turn into public properties (Primary constructor parameters)

## Type parameters
- Give generic type parameters descriptive names unless a single letter is self-explanatory (Type parameter naming guidelines)
- Consider plain `T` when a type has exactly one single-letter type parameter (Type parameter naming guidelines)
- Prefix descriptive type parameter names with `T`, e.g. `TResult` (Type parameter naming guidelines)
- Consider encoding a constraint in the name, e.g. `TSession` for an `ISession` bound (Type parameter naming guidelines)
- Check type parameter names with analyzer rule CA1715 (Type parameter naming guidelines)
