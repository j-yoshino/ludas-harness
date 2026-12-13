---
type: Rule
description: "Project-specific rules shared by all languages: source file format, grouping, responsibility, error reporting, naming, and layout."
---
# Coding Style

## Source File Format

Applies to every source file, in every language:

- Use UTF-8. Whether to add a BOM is decided by the language-specific rule (C++ and C# require it; Go and Rust forbid it).
- End every file with a line break, so that the last line of the file is empty.

## Grouping

- Put a separator comment before each group of related functions and each group of related variables, so that the file reads in labelled sections.

## One Responsibility per File

- Give each source file one responsibility. When a file would need a second reason to change, split it into separate files.

## Error Reporting

- Report errors meant for developers explicitly, with a log message or an assert. Never swallow an error silently.
- Show errors that happen in the game to the player explicitly, and say what caused the error. Platform requirements, such as TRC and XR requirements, can fail a build that shows an error without its cause.

## Naming

- Do not abbreviate names. A reader who does not know an abbreviation cannot understand the code. Well-established abbreviations such as `id`, `max` and `min` are allowed.
- Do not repeat the type name in the name of a member or variable; the type already says it. Name the member `Name` in `Player`, not `PlayerName`. The examples show the idea only; casing and prefixes (such as `b` for a bool in Unreal Engine) follow the language and engine rules.
- Do not name a bool in the negative. Write `isEnabled`, not `isNotEnabled`.
- These rules apply to every language. The only exceptions are names that the official guideline of the language fixes: a Go receiver name may stay a short abbreviation of its type, and Rust keeps `iter`, `iter_mut`, `into_iter`, the `as_`, `to_` and `into_` prefixes, `mut`, the type parameter `T` and lifetimes such as `'a`. Every other name follows the rule above, including Go package names and short variable names, so that the code stays understandable. Where this rule conflicts with an official summary, such as the Go advice to use short package names, this rule takes precedence over the official summary.

## Blank Lines

- Put one blank line before and after each control statement block (`if`, `for`, `while`, `switch`, `do`). `else`, `else if` and the `while` of a `do` block continue the preceding block: put no blank line between them. Do not add a blank line right after an opening brace or right before a closing brace.
- Put one blank line before and after each declaration or definition of a function, a type or a member, even when similar declarations follow one another. Local variables, `enum` enumerators and parameters are not covered.
- Imports (`import`, `using`, `#include`, `use`) are grouped: separate the groups with one blank line, not each line.
- Leave no extra blank line at the end of a Go or Rust file (gofmt and rustfmt remove it). In Unreal Engine `.cpp` and `.h` files, keep the one trailing blank line that the Epic standard requires.
