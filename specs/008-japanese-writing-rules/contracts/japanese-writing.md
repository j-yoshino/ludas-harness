# Contract: `common/japanese-writing.md` の形と本文の案

## フロントマター

```yaml
---
type: Rule
description: "Project-specific rules for text written in Japanese, in comments, documents, commit messages, pull requests, issues and chat: long vowel marks, half-width spaces, exceptions, and Japanese comments in every route."
---
```

キーは `type` と `description` の 2 つだけ。`paths` を付けない（常に読み込まれる）。`sources` を付けない（`Rule` のファイル）。

## 本文の案（英語が正。訳は `docs/rules-ja`）

````markdown
# Japanese Writing

## Scope

- These rules apply to every text that you write in Japanese: comments in source code, documents (README, ADR, specifications and so on), commit messages, pull request descriptions, issues, and messages in chat or other communication tools.

## Long Vowel Marks

- Write a word that ends in `-er`, `-or` or `-ar` in katakana with a long vowel mark: computer becomes コンピューター, constructor becomes コンストラクター, player becomes プレイヤー.

## Half-Width Spaces

- Put a half-width space between Japanese text (kana or kanji) and a half-width letter or digit: `12 時 00 分 00 秒`, `私は NuGet パッケージをインストールした`, `プレイヤー ID`.
- Do not put a space next to a full-width punctuation mark or bracket (`、`, `。`, `（`, `）`).

## Exceptions

- These rules do not apply to code blocks, identifiers, URLs and paths.
- Keep proper nouns, official terms and quotations as written in the original, even when they do not follow these rules.

## Japanese Comments

- Japanese comments are allowed in every route. The Unreal Engine standard asks for US English comments; this rule takes precedence over the official guideline.
````

実装のとき、marker（data-model §1）が文面に含まれるよう、語を合わせる。例のコードに、接頭辞（`arg`、`r_`、`p_`、`m_`）を使わない。

## 参照の直し

- `unreal/coding-style.md` Comments: 「the project rule in `common/japanese-writing.md` takes precedence over the US English that the Epic standard asks for」。
- `csharp/coding-style.md` Comments: 「Japanese comments follow `common/japanese-writing.md`.」
