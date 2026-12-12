---
type: Rule
description: "Project-specific C++ rules: UTF-8 with BOM and XML-format documentation comments."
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
