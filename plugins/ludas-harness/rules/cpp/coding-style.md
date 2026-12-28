---
type: Rule
description: "Project-specific C++ rules: file encoding, comments, parameters, overriding, literals, control statements, loops, initialization, enumerations, parameter passing, includes, file-local helpers, and class layout."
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

## Loops

- Write every `while` loop as `while (1)`, including an infinite loop, one that only `break` or `return` leaves. Do not write `while (true)`, a `while` with a condition, such as `while (i < count)`, or a `do` loop, and do not write an infinite loop as `for (;;)`. One form is easy to search for and ends the review comments about how to write it.
- A loop that reads from a stream or a reader, or fetches a value in its condition, such as `while (std::getline(stream, line))`, is no exception: write it as `while (1)`, not as a `for`, fetch the value in the body, and leave with `break` when that fails.
- Use range-`for` to visit each element of a range. Use `for` when the initialization, the condition and the update of one loop variable can all be written in its three parts, as when counting or when following the `next` pointers of a list. Otherwise write `while (1)`. Do not write a `for` that has a condition and no update, such as `for (; condition;)`.
- Write the condition that leaves a `while (1)` loop in the loop body, as an `if`, and leave with `break` or `return`, so that the exit is found in the body and not hidden in the `while` line. Do not put it in the `while` condition.
- For a body that must run at least once, put the `if` that leaves with `break` at the end of the body. In a loop checked at the end like this, do not use `continue`, because it skips the check.
- The `do { } while (0)` that wraps the body of a macro is not a loop, and this section does not apply to it.

```cpp
// Bad
while (!IsFinished())
{
    Update();
}

// Good
while (1)
{
    if (IsFinished())
    {
        break;
    }

    Update();
}
```

- The official guidelines have no rule for how to write an infinite loop. C++ Core Guidelines ES.87 asks for an explicit comparison when an integer is used as a condition, because an integer can have more than two values; it does not mention the literal `1` of an infinite loop.
- ES.77 asks for as few `break` and `continue` as possible, because they are easy to overlook in a long loop body. This section requires `break` or `return` as the exit of a `while` loop, even where a condition could have been written. Writing every `while` loop as `while (1)`, with no condition and no `do` loop, is a project rule, and it takes precedence over the official guideline wherever they differ.
- `while (1)` also takes precedence over ES.72 in `core-guidelines.md`: write an infinite loop as `while (1)` even when it has a counter.
- The `while` loop of ES.73 in `core-guidelines.md` is also written as `while (1)` with `break`.

## Initialization

- Initialize a variable to the default value of its type with braces: `int tmp{};` is 0, `MyClass* node{};` is nullptr.
- Initialize a variable to any other value with `=`: `int hitPoint = 100;`, `std::string label = "Player";`. Do not put the value directly in braces after the declaration (`int hitPoint{100};` is not allowed). Braces after the `=` give elements, so they are allowed: `std::vector<int> indices = { 1, 2, 3 };`.
- Use `()` only when `=` cannot be written: the constructor is `explicit`, or braces would select a different overload. `std::lock_guard<std::mutex> lock(mutex);` is `explicit`, and `std::vector<int> buffer(5);` makes five zeroed elements, while `{5}` would make one element with the value 5.
- This rule takes precedence over the official guideline that prefers `{}` initialization everywhere.

## Enumerations

- Always define `MAX` as the last enumerator of an `enum class`: `enum class SceneType { Title, MainGame, MAX };`.
- Use `MAX` only as a count, for example as the end of a `for` loop; it is not a value. This is the exception to the `case` rule of Control Statements: a `switch` has no `case` for it, so it is handled like any other unexpected value in `default`.

## Parameter Passing

- Pass a value type (a basic type or a type that is cheap to copy) that the function does not modify by value as `const T`. Pass any other type that it does not modify as `const T&`. Pass a parameter that the function modifies for the caller, of any type, as `T&`.
- Make the `const` on the declaration match the `const` on the definition.
- A parameter that the function moves into storage (a container, a member, or a `std::unique_ptr` that takes ownership) is passed by value, of any type, and stays non-`const`, because the move modifies it.

```cpp
// Bad: the parameters are not modified, but they are not const.
void SetHitPoint(int hitPoint);

void AddPlayer(std::string name);

// Good: const by value for a value type, const reference for any other type.
void SetHitPoint(const int hitPoint);

void AddPlayer(const std::string& name);

// Good: a parameter that is modified for the caller is a non-const reference.
void Damage(int& hitPoint);

// Good: a parameter that is moved into storage is a non-const value.
void Store(std::unique_ptr<Widget> widget);
```

The examples of this file leave out the summary comments where they are not the point, to stay short. They use `std::` types and spaces, as in code for other routes; in Unreal Engine code use the engine types and tabs (see `unreal/coding-style.md` and the Epic standard).

## Includes

- Put the own header of the file first, then one blank line, then the other includes.
- Order the other includes by the number of `/` in the path, shallow paths (fewer `/`) first. Inside the same level, use alphabetical order. A relative path (`../`) comes after the absolute paths.

## File-Local Helpers

- Do not use an unnamed namespace (`namespace { ... }`) or a file-scope `static` for a function, constant or type that only one `.cpp` file uses. Put it in a namespace named after the file, such as `VisualLobbySceneInfo` for `VisualLobbyScene.cpp`. A `static` class member is not covered.
- Make the name from the file name. The ending (`Info` in the example) is up to the project. If a class has the same name as the file, do not give the namespace that same name. The name must be unique among the `.cpp` files of the build: if files in different folders share a base name, add the folder or module name.
- This is a rule to keep the build from breaking, not a matter of taste. A unity build puts several `.cpp` files into one translation unit. If two files each put a helper with the same name in an unnamed namespace (or as `static`), the helpers end up in the same scope and the build fails with a redefinition error. Each author sees no problem in their own file, and the error appears later, in a file that neither of them touched, when the set of files in the unity build changes. A name made from the file name does not collide as long as it is unique among the `.cpp` files of the build. Keep it unique for another reason too: a function in a named namespace has external linkage, unlike one in an unnamed namespace or a `static` function, so a repeated name can also fail at link time.

```cpp
// Unnamed namespace: if another .cpp has MAX_RETRY_COUNT too, the unity build fails.
namespace
{
    constexpr int MAX_RETRY_COUNT = 3;
}

// Namespace named after the file: no collision.
namespace VisualLobbySceneInfo
{
    constexpr int MAX_RETRY_COUNT = 3;
}
```

- C++ Core Guidelines SF.22 asks for an unnamed namespace for internal entities. It does not mention unity builds. This rule is a project rule, and it takes precedence over the official guideline wherever they differ.
- Epic's standard puts internals in a nested `Private` namespace. This rule uses a name made from the file name, so the helpers of different files stay apart even in one module.

## Class Layout

- Order the members of a class in four groups: public functions, public variables (only when unavoidable; a plain-data `struct` is exempt), private functions, private variables. Write the access specifier again for each group, even when it is the same as the one before; the repeated `public:` and `private:` mark which group is being read.
- Do not use `protected` in principle. A subclass can then use the member in a way the design did not intend, and that is a source of bugs. This rule takes precedence over the official guideline that allows `protected` members.
- Order the members inside a group as described in `common/coding-style.md` (Declaration Order). Put the constructor and the destructor together at the start of the group.

```cpp
class InventoryWindow
{
public:
    // Creates the window in the closed state.
    InventoryWindow();

    // Releases the item list.
    ~InventoryWindow();

    // Opens the window.
    void Open();

    // Closes the window.
    void Close();

    // Updates the selection every frame.
    void Update();

    // Draws the window.
    void Draw() const;

    // Whether the window is open. true = open, false = closed.
    bool IsOpen() const;

    // Index of the selected item. -1 when nothing is selected.
    int GetSelectedIndex() const;

private:
    // Rebuilds the item list from the inventory.
    void RebuildItemList();

    // Applies the current filter to the item list.
    void ApplyFilter();

private:
    // true = open, false = closed.
    bool isOpen{};

    // Index of the selected item. -1 when nothing is selected.
    int selectedIndex{};
};
```

## Feature Groups

- When a class drives several subsystems, its members fall into feature groups. Put a separator comment `//---< Screen >---` (the form of `common/coding-style.md`, Separator Format) above the first member of each feature group, with the same indent as the member, and one blank line after it, then the one-line comment of the member.
- For members of a C++ class this rule applies in place of the separator rule of `common/coding-style.md` (Grouping).
- A feature group is also a group for Declaration Order: order its members by abstraction, with pairs next to each other. The constructor and the destructor stay at the start of the access group, before the first feature group.
- A feature group stays inside one access group; it never spans two. The order of the four access groups does not change, and the feature group does not repeat `public:`.
- Write the hyphens and the spaces as `common/coding-style.md` (Separator Format) says. Do not pad the line to align columns.
- Name the group, not a member, with a noun of up to three words and no verb. Do not put a separator in a class that has only one feature group.
- Write the separators in the header only. The source file repeats the order of the header member by member.
- Put a new member right under the separator of the feature it belongs to, not at the end of the access group. Put queries and predicates at the end of their feature group. When the last member of a feature group is removed, remove its separator in the same change; when the feature is renamed, rename the separator.

```cpp
class LobbyScene
{
public:
    //---< Screen >---

    // Enters the lobby. All child windows start closed.
    void Enter();

    // Leaves the lobby. Open child windows are closed here.
    void Exit();

    //---< Inventory >---

    // Opens the inventory. Does nothing when it is already open.
    void OpenInventory();

    // Number of the selected item. -1 when nothing is selected.
    int GetSelectedItemIndex() const;
};
```

## Naming

- Name types and functions in PascalCase, and variables, members and parameters in camelCase. This rule takes precedence over the official guideline that prefers `underscore_style`. Unreal Engine code follows the Epic standard instead (see `unreal/coding-style.md`).
