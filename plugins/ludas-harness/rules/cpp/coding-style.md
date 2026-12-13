---
type: Rule
description: "Project-specific C++ rules: file encoding, comments, parameters, overriding, literals, and control statements."
paths:
  - "**/*.cpp"
  - "**/*.hpp"
  - "**/*.cc"
  - "**/*.hh"
  - "**/*.cxx"
  - "**/*.h"
  - "**/CMakeLists.txt"
---
# C++ Coding Style

## File Encoding

- Save source files as UTF-8 **with a BOM**. Without it, MSVC and other tools that depend on the system code page can misread non-ASCII comments and string literals and show garbled text.

## Comments

- Write documentation comments in **XML format** (`/// <summary>`, `<param>`, `<returns>`), not in Doxygen format (`@brief`, `@param`, `\brief`)

## Parameters

- Make a parameter `const` when the function does not modify it. Pass a large object by `const` reference.

## Overriding

- Mark every function that overrides a virtual function with `override`. Do not repeat `virtual` on it.

## Algorithms

- Use the functions in `<algorithm>` in place of a hand-written loop when one of them fits. Unreal Engine projects are the exception: use `Algo::` instead (see `unreal/coding-style.md`).

## Numeric Literals

- Write the suffix `f` on every `float` literal: `1.0f`, not `1.0`. A `double` literal has no suffix.

## Control Statements

- Always write braces after `if`, `else`, `for`, `while` and `do`, even for a single statement.
- When a `switch` branches on an `enum`, write a `case` for every enumerator.
- Make the `default` case handle the error: log or assert the unexpected value. Leave it empty only on purpose, with a comment that says why.
