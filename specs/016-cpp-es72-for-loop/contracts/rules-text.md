# 契約: 足す文章

## 英語（`rules/cpp/core-guidelines.md`、ES.71 の行の直後、この順）

```markdown
- Prefer a `for` loop to a `while` loop when there is an obvious loop variable (ES.72)
- Prefer a `while` loop to a `for` loop when there is no obvious loop variable (ES.73)
```

## 日本語（`rules-ja/cpp/core-guidelines.md`、同じ位置）

```markdown
- 明らかなループ変数があるときは、`while` ループより `for` ループを優先する (ES.72)
- 明らかなループ変数がないときは、`for` ループより `while` ループを優先する (ES.73)
```

## `cpp/coding-style.md`（"Loops" の節の、ES.77 の箇条の直後）

```markdown
- `while (1)` also takes precedence over ES.72 in `core-guidelines.md`: write an infinite loop as `while (1)` even when it has a counter.
```

日本語（`rules-ja/cpp/coding-style.md`、同じ位置）:

```markdown
- `while (1)` は、`core-guidelines.md` の ES.72 よりも優先する。無限ループは、カウンターがあっても `while (1)` と書く。
```

## README と CHANGELOG.md の 0.16.0 の要約（同じ文）

`0.16.0` では、C++ の公式規約の要約に、`for` と `while` の使い分けの 2 行（ES.72、ES.73）を足しました（機能 016）。明らかなループ変数があるときは `for` を、ないときは `while` を使います。無限ループを `while (1)` と書く規則は、変わりません。カウンターがあるループでも、この規則が ES.72 より優先します。導入先では、更新したあとに `/ludas-harness:setup` を再実行すると、反映されます。
