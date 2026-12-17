# Contract: 「Loops」の節の文章

足す文章の形を決める。英語の rules が正で、訳は、同じ内容を日本語で書く（コード例は、英語のまま）。

## 1. C++（`rules/cpp/coding-style.md`、「Control Statements」の直後）

````markdown
## Loops

- Write an infinite loop, one that only `break` or `return` leaves, as `while (1)`. Do not write it as `while (true)`, `for (;;)` or a `do` loop. One form is easy to search for and ends the review comments about how to write it.
- Write the condition that leaves an infinite loop in the loop body, as an `if`, and leave with `break`, so that the exit is found in the body and not hidden in the `while` line. Do not put it in the `while` condition.

```cpp
while (1)
{
    Update();

    if (IsFinished())
    {
        break;
    }
}
```

- The official guidelines have no rule for how to write an infinite loop. C++ Core Guidelines ES.87 asks for an explicit comparison when an integer is used as a condition, because an integer can have more than two values; it does not mention the literal `1` of an infinite loop.
- ES.77 asks for as few `break` and `continue` as possible, because they are easy to overlook in a long loop body. It does not conflict here, because `break` is the only exit of an infinite loop. `while (1)` is a project rule, and it takes precedence over the official guideline wherever they differ.
````

## 2. C#（`rules/csharp/coding-style.md`、「Line Breaks in Conditions」の直後。機能 004 の本文の先頭を変えないため）

````markdown
## Loops

- Write an infinite loop, one that only `break` or `return` leaves, as `while (true)`. Do not write it as `for (;;)` or a `do` loop. One form is easy to search for and ends the review comments about how to write it.
- Write the condition that leaves an infinite loop in the loop body, as an `if`, and leave with `break`, so that the exit is found in the body and not hidden in the `while` line. Do not put it in the `while` condition.

```csharp
while (true)
{
    Update();

    if (IsFinished())
    {
        break;
    }
}
```
````

## 3. 守ること

- 規則の本文では、書き方を、コードブロックの外（文の中）で書く。コードブロックには、規則が勧める書き方だけを入れる（SC-003）。
- 空行、波括弧の位置は、既存の `common/coding-style.md` の規則（Blank Lines、Control Statements）に従う。例の `if` は、前後に空行を 1 つ入れる。
- 訳は、見出し `Loops` を「ループ」と訳す。長音符、半角スペース、句読点の規則（`japanese-writing.md`）に従う。コードブロックは、英語のままにする。
- 訳の先頭行（`<!-- source: … -->`）のハッシュは、`node tools/rules-ja.mjs stamp` で更新する。
- C# の節に、公式規約との関係は書かない（clarify の決定: 食い違いの記録は C++ だけ）。
