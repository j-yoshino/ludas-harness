---
type: Rule
description: "Project-specific C# rules: file encoding, formatting, parameters, overriding, literals, control statements, line breaks, loops, using directives, and protected members."
paths:
  - "**/*.cs"
  - "**/*.csx"
---
# C# Coding Style

## File Encoding

- Save source files as UTF-8 **with a BOM**. Without it, Visual Studio and other tools that depend on the system code page can misread non-ASCII text and show garbled text.

## Formatting

- Implement a method whose body is a single expression with `=>` (expression-bodied member)

```csharp
public int Area() => width * height;
```

## Parameters

- Make a parameter that the function does not modify an `in` parameter. `ref` and `out` parameters are not covered; if a value is passed by `ref` but never modified, change it to `in`.

## Overriding

- Mark every member that overrides a base member with `override`.

## Algorithms

- Use LINQ in place of a hand-written loop when it fits.

## Numeric Literals

- Write the suffix `f` on every `float` literal: `1.0f`, not `1.0`. A `double` literal has no suffix.

## Control Statements

- Always write braces after `if`, `else`, `for`, `while` and `do`, even for a single statement.
- When a `switch` branches on an `enum`, write a `case` for every enumerator.
- Make the `default` case handle the error: log or assert the unexpected value. Leave it empty only on purpose, with a comment that says why.

## Line Breaks in Conditions

- When a condition spans several lines, break before `||` and `&&`, so that the operator starts the new line.

## Loops

- Write an infinite loop, one that only `break` or `return` leaves, as `while (true)`. Do not write it as `for (;;)` or a `do` loop. One form is easy to search for and ends the review comments about how to write it.
- Write every `while` loop in that form. Do not write a `while` with a condition, such as `while (i < count)`, and do not write a `do` loop. A loop that fetches a value in its condition, such as `while (reader.Read())`, is no exception: fetch the value in the body, and leave with `break` when that fails. A reader who sees a `while` line then knows that the exit is in the body.
- Use `for` or `foreach` when the count or the range of the loop is known. Do not turn a loop with a condition into `for (; condition;)`.
- Write the condition that leaves an infinite loop in the loop body, as an `if`, and leave with `break` or `return`, so that the exit is found in the body and not hidden in the `while` line. Do not put it in the `while` condition.
- For a body that must run at least once, do not write a `do` loop: put the `if` that leaves with `break` at the end of the body. In a loop checked at the end like this, do not use `continue`, because it skips the check.

```csharp
// Bad
while (!IsFinished())
{
    Update();
}

// Good
while (true)
{
    if (IsFinished())
    {
        break;
    }

    Update();
}
```

## Using Directives

- Sort the `using` directives as described in `common/coding-style.md` (Import Order).

## Protected Members

- Do not use `protected` in principle. A subclass can then use the member in a way the design did not intend, and that is a source of bugs. This rule takes precedence over the official guideline that allows `protected` members.

## Unity Prefixes

- On the Unity route, the `_` prefix of a private field and the `s_` prefix of a private static field are optional, as `unity/unity-style.md` says. That summary takes precedence over `csharp/ms-identifier-names.md` here.

## Comments

- The capital letter and the final period that `csharp/ms-coding-conventions.md` asks for apply to English comments only. Japanese comments follow `common/japanese-writing.md`.

## Expression-Bodied Members

- A body that is a single expression statement counts as a single expression, a `void` method included. A body that is an `if` statement or any other block does not.
