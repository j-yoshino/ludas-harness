---
type: Rule
description: "Project-specific rules shared by all languages: source file format and grouping."
---
# Coding Style

## Source File Format

Applies to every source file, in every language:

- Use UTF-8. Whether to add a BOM is decided by the language-specific rule (C++ and C# require it; Go and Rust forbid it).
- End every file with a line break, so that the last line of the file is empty.

## Grouping

- Put a separator comment before each group of related functions and each group of related variables, so that the file reads in labelled sections.
