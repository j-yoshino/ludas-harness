# 契約: Loops の節の全文

各節は、次の全文に置き換える。順序は、C++ の英語、C# の英語、C++ の日本語、C# の日本語。

## `rules/cpp/coding-style.md`

````markdown
## Loops

- Write an infinite loop, one that only `break` or `return` leaves, as `while (1)`. Do not write it as `while (true)`, `for (;;)` or a `do` loop. One form is easy to search for and ends the review comments about how to write it.
- Write every `while` loop in that form. Do not write a `while` with a condition, such as `while (i < count)`, and do not write a `do` loop. A loop that fetches a value in its condition, such as `while (std::getline(stream, line))`, is no exception: fetch the value in the body, and leave with `break` when that fails. A reader who sees a `while` line then knows that the exit is in the body.
- Use `for` or range-`for` when the count or the range of the loop is known. Do not turn a loop with a condition into `for (; condition;)`.
- Write the condition that leaves an infinite loop in the loop body, as an `if`, and leave with `break` or `return`, so that the exit is found in the body and not hidden in the `while` line. Do not put it in the `while` condition.
- For a body that must run at least once, do not write a `do` loop: put the `if` that leaves with `break` at the end of the body. In a loop checked at the end like this, do not use `continue`, because it skips the check.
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
````

## `rules/csharp/coding-style.md`

````markdown
## Loops

- Write an infinite loop, one that only `break` or `return` leaves, as `while (true)`. Do not write it as `for (;;)` or a `do` loop. One form is easy to search for and ends the review comments about how to write it.
- Write every `while` loop in that form. Do not write a `while` with a condition, such as `while (i < count)`, and do not write a `do` loop. A loop that fetches a value in its condition, such as `while (reader.Read())`, is no exception: fetch the value in the body, and leave with `break` when that fails. A reader who sees a `while` line then knows that the exit is in the body.
- Use `for` or `foreach` when the count or the range of the loop is known. Do not turn a loop with a condition into `for (; condition;)`.
- Write the condition that leaves an infinite loop in the loop body, as an `if`, and leave with `break` or `return`, so that the exit is found in the body and not hidden in the `while` line. Do not put it in the `while` condition.
- For a body that must run at least once, do not write a `do` loop: put the `if` that leaves with `break` at the end of the body. In a loop checked at the end like this, do not use `continue`, because it skips the check.

```csharp
// Bad
while (!IsFinished())
{
    Update();
}

// Good
while (true)
{
    if (IsFinished())
    {
        break;
    }

    Update();
}
```
````

## `rules-ja/cpp/coding-style.md`

````markdown
## ループ

- 無限ループ（`break` か `return` でしか抜けないループ）は、`while (1)` と書く。`while (true)`、`for (;;)`、`do` ループでは書かない。書き方を 1 つにすると、検索しやすくなり、レビューで書き方が話題になることもなくなる。
- `while` ループは、すべてこの形で書く。`while (i < count)` のような条件つきの `while` も、`do` ループも書かない。`while (std::getline(stream, line))` のように、条件の中で値を取り出すループも、例外にしない。本体で値を取り出し、失敗したら `break` で抜ける。`while` の行を見れば、出口は本体の中にあると分かる。
- 回数や範囲が決まっているループは、`for` か範囲 `for` で書く。条件つきのループを、`for (; condition;)` に置き換えない。
- 無限ループを抜ける条件は、ループの本体に `if` で書き、`break` か `return` で抜ける。出口が `while` の行に隠れず、本体にあるようにするためである。`while` の条件には入れない。
- 本体を必ず 1 回は実行するときは、`do` ループを書かず、`break` で抜ける `if` を本体の最後に置く。このように最後で確認するループでは、`continue` を使わない。確認が飛ばされるためである。
- マクロの本体を包む `do { } while (0)` は、ループではないので、この節の対象外である。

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

- 公式規約には、無限ループの書き方の規則がない。C++ Core Guidelines の ES.87 は、整数を条件に使うときは、明示的に比べるよう求める。整数は、3 つ以上の値を取りうるためである。無限ループのリテラルの `1` には、触れていない。
- ES.77 は、`break` と `continue` をできるだけ少なくするよう求める。長いループの本体では、見落としやすいためである。この節は、条件を書けるところでも、`while` ループの出口を `break` か `return` にするよう求める。すべての `while` ループを `while (1)` と書き、条件つきの `while` と `do` ループを書かないのは、プロジェクトの規則で、公式規約と食い違うところでは、この規則が公式規約に優先する。
- `while (1)` は、`core-guidelines.md` の ES.72 よりも優先する。無限ループは、カウンターがあっても `while (1)` と書く。
- `core-guidelines.md` の ES.73 の `while` ループも、`while (1)` と `break` で書く。
````

## `rules-ja/csharp/coding-style.md`

````markdown
## ループ

- 無限ループ（`break` か `return` でしか抜けないループ）は、`while (true)` と書く。`for (;;)` や `do` ループでは書かない。書き方を 1 つにすると、検索しやすくなり、レビューで書き方が話題になることもなくなる。
- `while` ループは、すべてこの形で書く。`while (i < count)` のような条件つきの `while` も、`do` ループも書かない。`while (reader.Read())` のように、条件の中で値を取り出すループも、例外にしない。本体で値を取り出し、失敗したら `break` で抜ける。`while` の行を見れば、出口は本体の中にあると分かる。
- 回数や範囲が決まっているループは、`for` か `foreach` で書く。条件つきのループを、`for (; condition;)` に置き換えない。
- 無限ループを抜ける条件は、ループの本体に `if` で書き、`break` か `return` で抜ける。出口が `while` の行に隠れず、本体にあるようにするためである。`while` の条件には入れない。
- 本体を必ず 1 回は実行するときは、`do` ループを書かず、`break` で抜ける `if` を本体の最後に置く。このように最後で確認するループでは、`continue` を使わない。確認が飛ばされるためである。

```csharp
// Bad
while (!IsFinished())
{
    Update();
}

// Good
while (true)
{
    if (IsFinished())
    {
        break;
    }

    Update();
}
```
````

## README と CHANGELOG.md の 0.18.0 の要約（同じ文）

`0.18.0` では、C++ と C# の rules のループの書き方を強めました（機能 018）。`while` は、`while (1)`（C# は `while (true)`）と、本体の中の `break` か `return` だけで書きます。条件つきの `while` と `do` ループは書きません。回数や範囲が決まっているループは、`for` か範囲 `for`（C# は `foreach`）を使います。導入先では、更新したあとに `/ludas-harness:setup` を再実行すると、反映されます。
