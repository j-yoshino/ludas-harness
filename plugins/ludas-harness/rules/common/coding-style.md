---
type: Rule
description: "Project-specific rules shared by all languages: source file format, grouping, responsibility, error reporting, naming, layout, comments, import order, declaration order, local variables, and existing files."
---
# Coding Style

## Source File Format

Applies to every source file, in every language:

- Use UTF-8. Whether to add a BOM is decided by the language-specific rule (C++ and C# require it; Go and Rust forbid it).
- End every file with a line break, so that the last line of the file is empty.

## Grouping

- Put a separator comment before each group of related functions and each group of related variables, so that the file reads in labelled sections.

## One Responsibility per File

- Give each source file one responsibility. When a file would need a second reason to change, split it into separate files.

## Error Reporting

- Report errors meant for developers explicitly, with a log message or an assert. Never swallow an error silently.
- Show errors that happen in the game to the player explicitly, and say what caused the error. Platform requirements, such as TRC and XR requirements, can fail a build that shows an error without its cause.

## Naming

- Do not abbreviate names. A reader who does not know an abbreviation cannot understand the code. Well-established abbreviations such as `id`, `max` and `min` are allowed.
- Do not repeat the type name in the name of a member or variable; the type already says it. Name the member `Name` in `Player`, not `PlayerName`. The examples show the idea only; casing and prefixes (such as `b` for a bool in Unreal Engine) follow the language and engine rules.
- Do not name a bool in the negative. Write `isEnabled`, not `isNotEnabled`.
- These rules apply to every language. The only exceptions are names that the official guideline of the language fixes: a Go receiver name may stay a short abbreviation of its type, and Rust keeps `iter`, `iter_mut`, `into_iter`, the `as_`, `to_` and `into_` prefixes, `mut`, the type parameter `T` and lifetimes such as `'a`. Every other name follows the rule above, including Go package names and short variable names, so that the code stays understandable. Where this rule conflicts with an official summary, such as the Go advice to use short package names, this rule takes precedence over the official summary.

## Blank Lines

- Put one blank line before and after each control statement block (`if`, `for`, `while`, `switch`, `do`). `else`, `else if` and the `while` of a `do` block continue the preceding block: put no blank line between them. Do not add a blank line right after an opening brace or right before a closing brace.
- Put one blank line before and after each declaration or definition of a function, a type or a member, even when similar declarations follow one another. Local variables, `enum` enumerators and parameters are not covered.
- Imports (`import`, `using`, `#include`, `use`) are grouped: separate the groups with one blank line, not each line.
- Leave no extra blank line at the end of a Go or Rust file (gofmt and rustfmt remove it). In Unreal Engine `.cpp` and `.h` files, keep the one trailing blank line that the Epic standard requires.

## Comments

- Write comments in plain words that a beginner can follow, and say why the code is written that way, not what it does.
- Put a one-line summary comment directly above each declaration of a function, a type or a member, and add what callers need to know. Local variables, parameters or enumerators are not covered. Write the comment once, on the declaration; do not repeat it on the definition.
- Write `// TODO:` for work that still has to be done and `// NOTE:` for a memo or a caution. When the text takes two or more lines, break the line right after the tag and start the text on the next line.

```cpp
// TODO: Move the damage calculation to the server

// NOTE:
// Without the server calculation the game is open to cheating.
// Remove this branch after the move to the server.
```

- Document both meanings of a `bool` parameter or return value, as `true = ...` and `false = ...`. A name alone does not say what `false` means. This includes the bool types of a language or API (`VkBool32`, `BOOL`), written with literals of that type.

```cpp
// Bad: it is not clear what happens when the value is false.
/// <param name="isVisible">Whether to show it</param>

// Good: both meanings are written.
/// <param name="isVisible">true = show it, false = hide it</param>
```

- Write only why the code has to be as it is now. Do not leave change history in comments: what was changed, what it was before, which option was not chosen, the date of an edit, or a ticket number without a reason. Do not leave commented-out code or a change-history block at the top of a file. Version control keeps all of them.
- Judge a comment by one question: can someone who reads the file for the first time understand it without knowing the past? If it only makes sense as a record of an edit, delete it.

## Import Order

- Sort imports in alphabetical order (`#include`, `using`, `import`, `use`). Where an official summary orders the import groups (for example Go: the standard library first), that order decides, and the imports are sorted alphabetically within each group. For `#include`, put the path with fewer directory levels first (see `cpp/coding-style.md`). Separate groups with one blank line, as in Blank Lines.

## Declaration Order

- The language-specific rule decides which group a declaration belongs to (for C++, see `cpp/coding-style.md`). Do not change the order of the groups.
- Inside a group, order the declarations by abstraction, from high to low: the caller above, the callee below. The reason the type exists comes first (`Open` and `Close` of a window), the processing that runs in that state comes next (`Update` and `Draw`), and queries and predicates come last (`IsOpen`), because every member above can use them.
- Put a pair next to each other, in its natural order: `Open` and `Close`, `Acquire` and `Release`, `Begin` and `End`, a getter and a setter, overloads, a constructor and a destructor. A pair comes before the order of abstraction.
- When the abstraction is the same, order the declarations in the order in which they are called (`Initialize` before `Update`).
- Insert a new member at the position the principle shows; do not append it to the end of the group. Where the principle says nothing, keep the existing order; do not reorder members of the same rank.
- Abstraction descends only inside a group, never across groups. A private helper called from a public function stays in the private group.
- Define members in the source file in the same order as the header declares them.
- In a review, point out the order only when a position is clearly wrong by the principle or the pair rule.

## Local Variables

- Do not create a local variable that is used once in its scope; return the value directly. When the expression is complex, extract it into a function. Unreal Engine projects are the exception: see `unreal/coding-style.md`.

## Names Fixed by Official Guidelines

- A name that an official summary or the engine fixes is exempt from the abbreviation ban of Naming, in every route: `Algo::`, `UMETA`, `PTRINT`, `TEXT` and `Ptr` in Unreal Engine are examples. Keep such a name as the official source writes it. In Go, the conventional short names `i` (a loop index), `err` and `ctx` are allowed too.

## Separator Format

- Write a group separator comment (Grouping) as `//---< Screen >---` in every language, with the same indent as the first member of the group. The C++ details are in `cpp/coding-style.md` (Feature Groups).
- Replace `Screen` with the name of the group, and write everything else as it is, including `<` and `>`. Write exactly three hyphens after `//` and three after `>`, and one half-width space between `<` and the name and between the name and `>`.
- The `<` and `>` show where the name starts and ends, so the separator is easy to tell from a ruled line comment such as `//------`.
- Do not rewrite an existing separator in the old form (`//--- Screen ---`) only for this rule. Use the new form for a separator you write or change.

## Existing Files

Applies to every file that already exists when you change it:

- Keep the line ending and the BOM of the file as they are. Do not change CRLF to LF, and do not drop the BOM. A file whose lines end differently keeps each line as it is; do not make them uniform.
- Where files are managed by line-based differences (for example, Perforce), a changed line ending makes the whole file a change. `p4 diff -ds` then reports the whole file as changed, and a submit puts every line into the history.
- Change the file with `Edit`, which keeps both the CRLF and the BOM. In Git Bash, `sed -i` and `Write` over an existing file change CRLF to LF, and `Write` may also drop the BOM.
- When only a script can change the file, ask the user before you start.
- Check the file before and after the script with the commands below (set `file` to the path of the file):

```bash
file=path/to/file
size=$(wc -c < "$file")
nocr=$(tr -d '\r' < "$file" | wc -c)
echo $((size - nocr))
head -c 3 "$file" | od -An -tx1
```

- The first number is the count of CR characters. It must be the same before and after: a smaller number means that lines became LF, and 0 for a file that was CRLF means that the whole file became LF. The last line shows the first 3 bytes: `ef bb bf` is a BOM, and it must stay. Restore the CRLF and the BOM if either changed.
- A new file is not covered by this rule. Its BOM follows the rule of its language.
