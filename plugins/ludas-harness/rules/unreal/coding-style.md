---
type: Rule
description: "Project-specific Unreal Engine rules: checking builds with unity build disabled and -stompmalloc, using Algo::, and documentation comments."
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
