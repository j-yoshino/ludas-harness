---
type: Rule
description: "Project-specific C++ rules: file encoding, comments, parameters, overriding, literals, control statements, initialization, enumerations, parameter passing, includes, and class layout."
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

## Parameters

- Make a parameter `const` when the function does not modify it. Pass a large object by `const` reference.

## Overriding

- Mark every function that overrides a virtual function with `override`. Do not repeat `virtual` on it.

## Algorithms

- Use the functions in `<algorithm>` in place of a hand-written loop when one of them fits. Unreal Engine projects are the exception: use `Algo::` instead (see `unreal/coding-style.md`).

## Numeric Literals

- Write the suffix `f` on every `float` literal: `1.0f`, not `1.0`. A `double` literal has no suffix.

## Control Statements

- Always write braces after `if`, `else`, `for`, `while` and `do`, even for a single statement.
- When a `switch` branches on an `enum`, write a `case` for every enumerator.
- Make the `default` case handle the error: log or assert the unexpected value. Leave it empty only on purpose, with a comment that says why.

## Initialization

- Initialize a variable to the default value of its type with braces: `int tmp{};` is 0, `MyClass* node{};` is nullptr.
- Initialize a variable to any other value with `=`: `int hitPoint = 100;`, `std::string label = "Player";`. Do not put the value directly in braces after the declaration (`int hitPoint{100};` is not allowed). Braces after the `=` give elements, so they are allowed: `std::vector<int> indices = { 1, 2, 3 };`.
- Use `()` only when `=` cannot be written: the constructor is `explicit`, or braces would select a different overload. `std::lock_guard<std::mutex> lock(mutex);` is `explicit`, and `std::vector<int> buffer(5);` makes five zeroed elements, while `{5}` would make one element with the value 5.
- This rule takes precedence over the official guideline that prefers `{}` initialization everywhere.

## Enumerations

- Always define `MAX` as the last enumerator of an `enum class`: `enum class SceneType { Title, MainGame, MAX };`.
- Use `MAX` only as a count, for example as the end of a `for` loop; it is not a value. This is the exception to the `case` rule of Control Statements: a `switch` has no `case` for it, so it is handled like any other unexpected value in `default`.

## Parameter Passing

- Pass a value type (a basic type or a type that is cheap to copy) that the function does not modify by value as `const T`. Pass any other type that it does not modify as `const T&`. A value type that the function modifies is a non-`const` by-value parameter; any other type that it modifies is passed as `T&`.
- Make the `const` on the declaration match the `const` on the definition.
- A by-value parameter that is moved into a container is modified, so it stays non-`const`.

```cpp
// Bad: the parameters are not modified, but they are not const.
void SetHitPoint(int hitPoint);
void AddPlayer(std::string name);

// Good: const by value for a value type, const reference for any other type.
void SetHitPoint(const int hitPoint);
void AddPlayer(const std::string& name);

// Good: a parameter that is modified is a non-const reference.
void Damage(int& hitPoint);
```

## Includes

- Put the own header of the file first, then one blank line, then the other includes.
- Order the other includes by the number of `/` in the path, shallow paths (fewer `/`) first. Inside the same level, use alphabetical order. A relative path (`../`) comes after the absolute paths.

## Class Layout

- Order the members of a class in four groups: public functions, public variables (only when unavoidable), private functions, private variables. Write the access specifier again for each group, even when it is the same as the one before; the repeated `public:` and `private:` mark which group is being read.
- Do not use `protected` in principle. A subclass can then use the member in a way the design did not intend, and that is a source of bugs. This rule takes precedence over the official guideline that allows `protected` members.
- Order the members inside a group as described in `common/coding-style.md` (Declaration Order). Put the constructor and the destructor together at the start of the group.

```cpp
class InventoryWindow
{
public:
    InventoryWindow();
    ~InventoryWindow();

    void Open();
    void Close();

    void Update();
    void Draw() const;

    bool IsOpen() const;
    int GetSelectedIndex() const;

private:
    void RebuildItemList();
    void ApplyFilter();

private:
    bool isOpen{};
    int selectedIndex{};
};
```

## Feature Groups

- When a class drives several subsystems, its members fall into feature groups. Put a separator comment `//--- <name> ---` above the first member of each feature group, with the same indent as the member, and one blank line after it, then the one-line comment of the member.
- For members of a C++ class this rule applies in place of the separator rule of `common/coding-style.md` (Grouping).
- A feature group stays inside one access group; it never spans two. The order of the four access groups does not change, and the feature group does not repeat `public:`.
- Write exactly three hyphens on each side, and one half-width space on each side of the name. Do not pad the line to align columns.
- Name the group, not a member, with a noun of up to three words and no verb. Do not put a separator in a class that has only one feature group.
- Write the separators in the header only. The source file repeats the order of the header member by member.
- Put a new member right under the separator of the feature it belongs to, not at the end of the access group. Put queries and predicates at the end of their feature group. When the last member of a feature group is removed, remove its separator in the same change; when the feature is renamed, rename the separator.

```cpp
class LobbyScene
{
public:
    //--- Screen ---

    // Enters the lobby. All child windows start closed.
    void Enter();

    // Leaves the lobby. Open child windows are closed here.
    void Exit();

    //--- Inventory ---

    // Opens the inventory. Does nothing when it is already open.
    void OpenInventory();

    // Number of the selected item. -1 when nothing is selected.
    int GetSelectedItemIndex() const;
};
```
