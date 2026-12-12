---
type: Rule
description: "Project-specific Rust rules: UTF-8 without BOM."
paths:
  - "**/*.rs"
---
# Rust Coding Style

## File Encoding

- Save source files as UTF-8 **without** a BOM. The toolchain does not need one, and a BOM can break tools that read the file.
