---
type: Rule
description: "Project-specific C# rules: UTF-8 with BOM and expression-bodied methods."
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
