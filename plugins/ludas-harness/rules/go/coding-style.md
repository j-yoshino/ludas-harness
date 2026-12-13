---
type: Rule
description: "Project-specific Go rules: UTF-8 without BOM, and flag names."
paths:
  - "**/*.go"
  - "**/go.mod"
  - "**/go.sum"
---
# Go Coding Style

## File Encoding

- Save source files as UTF-8 **without** a BOM. The toolchain does not need one, and a BOM can break tools that read the file.

## Flag Names

- Name command-line flags in snake_case, as the Google style guide asks. This is the exception to the ban on underscores in names, which that guide states elsewhere.
