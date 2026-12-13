---
type: Guideline Summary
description: "Condensed rules from the Google Go Style Guide."
paths:
  - "**/*.go"
  - "**/go.mod"
sources:
  - resource: "https://google.github.io/styleguide/go/"
    title: "Google Go Style Guide"
    x-ludas-license: "CC BY 3.0"
---
# Go — Google Style Guide (condensed)

> This file extends [common/coding-style.md](../common/coding-style.md) with Go specific content.
> **Source**: https://google.github.io/styleguide/go/
> **License**: CC BY 3.0 (source: Google). This file is a condensed paraphrase, not a copy.
> **Retrieved**: 2026-11-29
> **Citations**: `(Decisions: Naming > Initialisms)` points to the chapter and section of the source (Guide or Decisions).
> **Precedence**: engine-specific rules > this file > the `coding-style.md` of this set. Where rules conflict, the higher one wins; non-conflicting rules all apply.

## Style principles
- Write code whose purpose a reader grasps quickly; explain the why in comments (Guide: Style principles > Clarity)
- Prefer the simplest construct that works; add mechanism only when it earns its place (Guide: Style principles > Simplicity)
- Remove noise such as redundant code, repeated names and needless indirection (Guide: Style principles > Concision)
- Write for the future maintainer: keep code easy to change and hard to misuse (Guide: Style principles > Maintainability)
- Match the surrounding package and codebase when the guide is silent (Guide: Style principles > Consistency)
- When principles conflict, favor the order clarity, simplicity, concision, maintainability, consistency (Guide: Style principles)

## Core guidelines
- Format all code with gofmt; never hand-tune whitespace against it (Guide: Core guidelines > Formatting)
- Write multi-word names in MixedCaps; do not use underscores or snake_case (Guide: Core guidelines > MixedCaps)
- Capitalize the first letter only for exported identifiers (Guide: Core guidelines > MixedCaps)
- Set no hard line limit; split lines by meaning, not to fit a width (Guide: Core guidelines > Line length)
- Do not split a line just because it is long; refactor into helpers or locals first (Guide: Core guidelines > Line length)
- Prefer local consistency within a file or package over outside preference (Guide: Core guidelines > Local consistency)

## Naming
- Avoid underscores in names, except in test function names and generated code (Decisions: Naming > Underscores)
- Use short, lowercase, unbroken package names with no underscores (Decisions: Naming > Package names)
- Avoid vague package names like `util`, `common` or `helper` (Decisions: Naming > Package names)
- Pick package names unlikely to be shadowed by ordinary local variables (Decisions: Naming > Package names)
- Name receivers with one or two letters, an abbreviation of the type (Decisions: Naming > Receiver names)
- Use the same receiver name on every method of a type (Decisions: Naming > Receiver names)
- Name constants by role, not by value; use MixedCaps, never ALL_CAPS or a `k` prefix (Decisions: Naming > Constant names)
- Keep initialisms in uniform case, such as `URL`, `ID`, `xmlAPI`, `userID` (Decisions: Naming > Initialisms)
- Omit the `Get` prefix on getters; name them after the field (Decisions: Naming > Getters)
- Use `Compute` or `Fetch` for work that is more than a field read (Decisions: Naming > Getters)
- Scale variable name length to its scope; short names suit small scopes (Decisions: Naming > Variable names)
- Use single-letter names only for conventional or tiny-scope cases such as loop indexes and receivers (Decisions: Naming > Variable names)
- Do not repeat the package name in exported symbols, such as `widget.NewWidget` (Decisions: Naming > Repetition)
- Do not encode the type in a variable name when the type is evident (Decisions: Naming > Repetition)
- Drop context the surrounding function or type already supplies from local names (Decisions: Naming > Repetition)

## Commentary
- Document every exported name with a comment that starts with that name (Decisions: Commentary > Doc comments)
- Write doc comments as full capitalized sentences; short end-of-line comments may be fragments (Decisions: Commentary > Comment sentences)
- Add a package comment directly above the `package` clause, starting with `Package name` (Decisions: Commentary > Package comments)
- Name results when they have the same type, when the caller must act on one, or when a deferred call modifies it (Decisions: Commentary > Named result parameters)
- Provide runnable examples where they show real usage better than prose (Decisions: Commentary > Examples)

## Imports
- Rename imports only to avoid a collision or to fix a poor generated name (Decisions: Imports > Import renaming)
- Use one consistent alias for a given proto package across files (Decisions: Imports > Import renaming)
- Order imports as standard library, other packages, proto packages, then blank imports, with a blank line between groups (Decisions: Imports > Import grouping)
- Use `import _` only in `main` packages or tests, never in library code (Decisions: Imports > Import "blank")
- Do not use dot imports; they hide where an identifier comes from (Decisions: Imports > Import "dot")

## Errors
- Return `error` as the last result and nil on success (Decisions: Errors > Returning errors)
- Return the `error` interface, not a concrete error type, from exported functions (Decisions: Errors > Returning errors)
- Start error strings in lowercase and omit trailing punctuation (Decisions: Errors > Error strings)
- Never discard an error silently; handle it, return it, or deliberately ignore it with a comment (Decisions: Errors > Handle errors)
- Signal missing values with an extra `ok` bool or an error, not a magic value like -1 (Decisions: Errors > In-band errors)
- Handle the error branch first and return early; keep the success path unindented (Decisions: Errors > Indent error flow)
- Avoid an `else` after a branch that returns (Decisions: Errors > Indent error flow)

## Language
- Name fields in struct literals of types from other packages (Decisions: Language > Literal formatting)
- Keep matching braces at the same indentation, or on the same line if the literal fits (Decisions: Language > Literal formatting)
- Omit repeated element types in slice and map literals when the compiler can infer them (Decisions: Language > Literal formatting)
- Omit zero-value fields unless naming them adds clarity (Decisions: Language > Literal formatting)
- Prefer a nil slice for empty, and declare with `var s []T` (Decisions: Language > Nil slices)
- Design APIs so nil and empty slices mean the same, usually by checking `len` (Decisions: Language > Nil slices)
- Do not copy a struct holding a mutex or other non-copyable state; pass a pointer (Decisions: Language > Copying)
- Do not use `panic` for normal error handling; return an `error` instead (Decisions: Language > Don't panic)
- Confine `Must`-style helpers to package initialization and tests (Decisions: Language > Must functions)
- Make goroutine exit conditions obvious, or document when and why they exit (Decisions: Language > Goroutine lifetimes)
- Prefer synchronous functions; let callers add concurrency themselves (Decisions: Language > Synchronous functions)
- Usually let the consumer define the interface; a producer exports it only when the interface is the product (Decisions: Language > Interfaces)
- Prefer `any` over `interface{}` in new code (Decisions: Language > Use any)
- Return concrete types and accept interfaces; do not add interfaces before a real need (Decisions: Language > Interfaces)
- Use generics only when they clearly beat concrete types or interfaces (Decisions: Language > Generics)
- Pass small values directly; avoid pointers just to save a few bytes (Decisions: Language > Pass values)
- Choose a pointer receiver when a method mutates, or the type is large or non-copyable (Decisions: Language > Receiver type)
- Use value receivers for small plain data, maps, funcs and unmodified slices (Decisions: Language > Receiver type)
- Prefer making all of a type's methods pointer receivers or all value receivers (Decisions: Language > Receiver type)
- Use type aliases only for migrating or moving a type across packages (Decisions: Language > Type aliases)
- Format strings with `%q` when the value may be empty or contain odd characters (Decisions: Language > Use %q)

## Common libraries
- Make `context.Context` the first parameter, except where it comes from a request, a stream or `testing.TB` (Decisions: Common libraries > Contexts)
- Do not create custom context types; carry extra data in parameters or values (Decisions: Common libraries > Contexts)
- Use `log.Exit` only for terminating errors in `main` or init code (Decisions: Language > Don't panic)
- Name flags with snake_case and define them only in `main` packages (Decisions: Common libraries > Flags)
- Use `crypto/rand`, never `math/rand`, for keys and other secrets (Decisions: Common libraries > crypto/rand)

## Useful test failures
- Make failures say which function failed, with what input, the got value and the want value (Decisions: Useful test failures > Identify the function)
- Print actual before expected, as `got` then `want` (Decisions: Useful test failures > Got before want)
- Compare whole structures rather than field by field, and print a diff (Decisions: Useful test failures > Full structure comparisons)
- Use `t.Error` to keep going after a failure; use `t.Fatal` only when later checks are meaningless (Decisions: Useful test failures > Keep going)
- Compare stable results, not output that depends on unspecified ordering (Decisions: Useful test failures > Compare stable results)
- Check error semantics with `errors.Is` or cmp options, or just for non-nil, not by message text (Decisions: Useful test failures > Test error semantics)
- Write assertions with plain `if` checks, not assertion libraries (Decisions: Useful test failures > Assertion libraries)
