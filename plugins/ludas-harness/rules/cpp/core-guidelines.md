---
type: Guideline Summary
description: "Condensed rules from the C++ Core Guidelines."
paths:
  - "**/*.cpp"
  - "**/*.hpp"
  - "**/*.cc"
  - "**/*.hh"
  - "**/*.cxx"
  - "**/*.h"
  - "**/CMakeLists.txt"
sources:
  - resource: "https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines"
    title: "C++ Core Guidelines"
    x-ludas-license: "Standard C++ Foundation license"
---
# C++ — C++ Core Guidelines (condensed)

> This file extends [common/coding-style.md](../common/coding-style.md) with C++ specific content.
> **Source**: https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines
> **License**: Standard C++ Foundation license (personal and internal business use only). This file is a condensed paraphrase, not a copy.
> **Retrieved**: 2026-12-28
> **Citations**: `(F.15)` is the rule ID in the C++ Core Guidelines.
> **Precedence**: engine-specific rules > this file > the `coding-style.md` of this set. Where rules conflict, the higher one wins; non-conflicting rules all apply.

## Interfaces
- Give interface parameters and results precise, strong types instead of loose primitives (I.4)
- Never hand over ownership through a bare `T*` or `T&` (I.11)
- Mark pointers that must never be null with `not_null` (I.12)
- Do not pass arrays as a bare pointer plus count; take a `span` so the length travels with the data (I.13)
- Keep parameter lists short; group related values into a type (I.23)

## Functions
- Declare functions `constexpr` when compile-time evaluation may be useful (F.4)
- Mark functions that cannot throw `noexcept` (F.6)
- Leave unused parameters unnamed (F.9)
- Pass in-out parameters by non-`const` reference (F.17)
- Pass small, cheap-to-copy values by value; pass larger inputs by `const` reference (F.16)
- Prefer returning results over output parameters (F.20)
- Return a struct or tuple when several values come back (F.21)
- Use `unique_ptr<T>` to move ownership where a pointer is required (F.26)
- Use `shared_ptr<T>` only to express shared ownership (F.27)
- Never return a pointer or reference to a local object (F.43)
- Prefer default arguments over writing several overloads (F.51)

## Classes
- Choose `class` if members must stay consistent with each other, `struct` if they are independent plain data (C.2)
- Limit how much of a class is publicly visible (C.9)
- Avoid declaring special member functions unless truly needed (C.20)
- Once you customise or delete any copy, move or destructor operation, deal explicitly with the whole set (C.21)
- Release every resource a class acquires in its destructor (C.31)
- A base class destructor should be either callable and virtual, or hidden from outside code and non-virtual (C.35)
- Have constructors produce fully initialized, valid objects (C.41)
- Make one-parameter constructors `explicit` unless implicit conversion is genuinely intended (C.46)
- Initialize members in declaration order (C.47)
- Prefer member initializers over assignments in constructor bodies (C.49)
- Suppress public copy and move on polymorphic classes (C.67)
- Do not call virtual functions from constructors or destructors (C.82)
- Write `=default` when you want the compiler-generated behavior explicitly (C.80)
- A base class meant purely as an interface should hold no data and have only pure virtual functions (C.121)
- Mark each virtual member with only one keyword out of `virtual`, `override`, `final` (C.128)

## Resource management
- Manage every resource through RAII handle objects (R.1)
- Treat raw pointers as non-owning (R.3)
- Prefer scoped objects over needless heap allocation (R.5)
- Avoid calling `new` and `delete` directly (R.11)
- Hand the result of an explicit allocation straight to a manager object (R.12)
- Take a smart pointer parameter only when the function takes part in ownership or lifetime; otherwise take `T*` or `T&` (R.30, R.31)
- Represent ownership with `unique_ptr` or `shared_ptr` (R.20)
- Create shared pointers with `make_shared` (R.22)
- Take `unique_ptr` by value when a function assumes ownership (R.32)
- Take `unique_ptr&` only when a function reseats the pointer (R.33)
- Take `shared_ptr` by value when a function shares ownership (R.34)

## Expressions and statements
- Keep scopes small (ES.5)
- Declare a single name per declaration (ES.10)
- Always initialize objects (ES.20)
- Declare a variable only once you have its initial value (ES.22)
- Prefer `{}` initialization syntax for variables (ES.23)
- Do not reuse one variable for unrelated purposes (ES.26)
- Replace magic numbers with named constants (ES.45)
- Avoid narrowing or truncating arithmetic conversions (ES.46)
- Avoid casts where possible (ES.48)
- When a cast is unavoidable, use a named cast (ES.49)
- Prefer range-`for` over index loops when both work (ES.71)
- Prefer a `for` loop to a `while` loop when there is an obvious loop variable (ES.72)
- Prefer a `while` loop to a `for` loop when there is no obvious loop variable (ES.73)

## Error handling
- Throw an exception when a function cannot fulfil its task (E.2)
- Use RAII so errors never leak resources (E.6)
- Declare `noexcept` where leaving by exception is impossible or unacceptable (E.12)
- Throw by value and catch hierarchy types by reference (E.15)
- Destructors, deallocation and `swap` must never fail (E.16)
- Catch only where you can handle the error, not in every function (E.17)

## Naming and layout
- Do not encode type information in identifier names (NL.5)
- Prefer `underscore_style` identifiers, and stay consistent with existing code (NL.10)
- Attach `*` and `&` to the type, not the name (NL.18)
- Put at most one statement on each line (NL.20)

## Concurrency
- Design code to avoid data races (CP.2)
- Use RAII lock guards, never bare `lock()`/`unlock()` (CP.20)
- Acquire several mutexes together with `std::scoped_lock` (CP.21)
- Do not call unknown code, such as callbacks, while holding a lock (CP.22)
- Treat a thread like a global container when reasoning about lifetime (CP.24)
- Prefer a joining thread type over plain `std::thread` (CP.25)
- Pass small data between threads by value (CP.31)
- Always wait on a condition variable with a predicate (CP.42)
- Give lock guards a name so they are not temporaries that release the lock at once (CP.44)
- Keep each mutex next to the data it protects (CP.50)
