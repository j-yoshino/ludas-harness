# 契約: Loops の節の全文

各節は、次の全文に置き換える。順序は、C++ の英語、C# の英語、C++ の日本語、C# の日本語。

## `rules/cpp/coding-style.md`

````markdown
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
````

## `rules/csharp/coding-style.md`

````markdown
## Loops

- Write every `while` loop as `while (true)`, including an infinite loop, one that only `break` or `return` leaves. Do not write a `while` with a condition, such as `while (i < count)`, or a `do` loop, and do not write an infinite loop as `for (;;)`. One form is easy to search for and ends the review comments about how to write it.
- A loop that reads from a stream or a reader, or fetches a value in its condition, such as `while (reader.Read())`, is no exception: write it as `while (true)`, not as a `for`, fetch the value in the body, and leave with `break` when that fails.
- Use `foreach` to visit each element of a range. Use `for` when the initialization, the condition and the update of one loop variable can all be written in its three parts, as when counting or when following the `Next` references of a list. Otherwise write `while (true)`. Do not write a `for` that has a condition and no update, such as `for (; condition;)`.
- Write the condition that leaves a `while (true)` loop in the loop body, as an `if`, and leave with `break` or `return`, so that the exit is found in the body and not hidden in the `while` line. Do not put it in the `while` condition.
- For a body that must run at least once, put the `if` that leaves with `break` at the end of the body. In a loop checked at the end like this, do not use `continue`, because it skips the check.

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

- `while` ループは、すべて `while (1)` と書く。無限ループ（`break` か `return` でしか抜けないループ）も同じである。`while (true)`、`while (i < count)` のような条件つきの `while`、`do` ループは書かず、無限ループを `for (;;)` でも書かない。書き方を 1 つにすると、検索しやすくなり、レビューで書き方が話題になることもなくなる。
- ストリームやリーダーから読むループや、`while (std::getline(stream, line))` のように条件の中で値を取り出すループも、例外にしない。`for` ではなく `while (1)` で書き、本体で値を取り出し、失敗したら `break` で抜ける。
- 範囲の要素を順にたどるときは、範囲 `for` を使う。1 つのループ変数の初期化、条件、更新を、`for` の 3 つの部分すべてに書けるとき（回数を数える、リストの `next` ポインターをたどる、など）は、`for` を使う。ほかは `while (1)` で書く。`for (; condition;)` のような、条件があって更新のない `for` は書かない。
- `while (1)` のループを抜ける条件は、ループの本体に `if` で書き、`break` か `return` で抜ける。出口が `while` の行に隠れず、本体にあるようにするためである。`while` の条件には入れない。
- 本体を必ず 1 回は実行するときは、`break` で抜ける `if` を本体の最後に置く。このように最後で確認するループでは、`continue` を使わない。確認が飛ばされるためである。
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

- `while` ループは、すべて `while (true)` と書く。無限ループ（`break` か `return` でしか抜けないループ）も同じである。`while (i < count)` のような条件つきの `while`、`do` ループは書かず、無限ループを `for (;;)` でも書かない。書き方を 1 つにすると、検索しやすくなり、レビューで書き方が話題になることもなくなる。
- ストリームやリーダーから読むループや、`while (reader.Read())` のように条件の中で値を取り出すループも、例外にしない。`for` ではなく `while (true)` で書き、本体で値を取り出し、失敗したら `break` で抜ける。
- 範囲の要素を順にたどるときは、`foreach` を使う。1 つのループ変数の初期化、条件、更新を、`for` の 3 つの部分すべてに書けるとき（回数を数える、リストの `Next` の参照をたどる、など）は、`for` を使う。ほかは `while (true)` で書く。`for (; condition;)` のような、条件があって更新のない `for` は書かない。
- `while (true)` のループを抜ける条件は、ループの本体に `if` で書き、`break` か `return` で抜ける。出口が `while` の行に隠れず、本体にあるようにするためである。`while` の条件には入れない。
- 本体を必ず 1 回は実行するときは、`break` で抜ける `if` を本体の最後に置く。このように最後で確認するループでは、`continue` を使わない。確認が飛ばされるためである。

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

`0.18.0` では、C++ と C# の rules のループの書き方を強めました（機能 018）。`while` は、`while (1)`（C# は `while (true)`）と、本体の中の `break` か `return` だけで書きます。条件つきの `while` と `do` ループは書きません。範囲の要素を順にたどるときは範囲 `for`（C# は `foreach`）を、1 つのループ変数の初期化、条件、更新を書けるときは `for` を使います。導入先では、更新したあとに `/ludas-harness:setup` を再実行すると、反映されます。
