---
type: Rule
description: "Project-specific Rust rules: file encoding and line breaks in conditions."
paths:
  - "**/*.rs"
---
# Rust Coding Style

## File Encoding

- Save source files as UTF-8 **without** a BOM. The toolchain does not need one, and a BOM can break tools that read the file.

## Line Breaks in Conditions

- When a condition spans several lines, break before `||` and `&&`, so that the operator starts the new line.
