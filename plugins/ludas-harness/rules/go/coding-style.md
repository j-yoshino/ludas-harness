---
type: Rule
description: "Project-specific Go rules: UTF-8 without BOM."
paths:
  - "**/*.go"
  - "**/go.mod"
  - "**/go.sum"
---
# Go Coding Style

## File Encoding

- Save source files as UTF-8 **without** a BOM. The toolchain does not need one, and a BOM can break tools that read the file.
