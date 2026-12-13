# Contract: rules バンドルの書式

テストが検査する形を定める。OKF の仕様は `docs/okf/SPEC.md`（v0.3）に従う。ここでは、その上に、このハーネスが足す制約を書く。

## 1. ルールファイルのフロントマター

ファイルは、先頭の行が `---` で始まり、次の `---` の行までがフロントマターである。値は、固定の形で書く（Claude Code が YAML を解析できないと、`paths` が黙って効かなくなるため。research R1、R6）。

`Rule` の例（`paths` あり）:

```text
---
type: Rule
description: "Project-specific C++ source rules: file encoding and comment format."
paths:
  - "**/*.cpp"
  - "**/*.h"
---
```

`Rule` の例（`paths` なし。`common/coding-style.md`）:

```text
---
type: Rule
description: "Project-specific rules shared by all languages: source file format and grouping."
---
```

`Guideline Summary` の例:

```text
---
type: Guideline Summary
description: "Condensed Go rules from the Google Go Style Guide."
paths:
  - "**/*.go"
sources:
  - resource: "https://google.github.io/styleguide/go/"
    title: "Google Go Style Guide"
    x-ludas-license: "CC BY 3.0"
---
```

### 制約

1. キーは、`type`、`description`、`paths`、`sources` の順にだけ現れる。ほかのトップレベルのキーは、ない。
2. `type` は、`Rule` または `Guideline Summary` である。
3. `description` と、`sources` の値は、二重引用符で囲んだ 1 行の文字列。値の中に `"` と `\` を使わない。
4. `paths` は、元のファイルの値をそのまま保つ。二重引用符で囲んだ glob のリスト（`  - "..."`）。
5. `Guideline Summary` は、`sources` を、ちょうど 1 エントリ持つ。`resource` は、本文の `> **Source**:` の URL と同じ。`title` は空でない。`x-ludas-license` は、空でなく、本文の `> **License**:` の行に含まれる語句である（SOURCE.md の「ライセンス」と食い違わない）。
6. `Rule` は、`sources` を持たない。
7. `generated`、`verified`、`stale_after`、`status`、`tags`、`title`、`resource` を、トップレベルに持たない（spec の FR-011 と同じ 7 つ）。
8. ファイルの先頭は、BOM ではなく、ちょうど `---` の行である。
9. `description` は、英語で、1 行。

### ライセンスの値

| ファイル | `x-ludas-license` |
|----------|-------------------|
| `cpp/core-guidelines.md` | `Standard C++ Foundation license` |
| `csharp/ms-coding-conventions.md`、`csharp/ms-identifier-names.md` | `CC BY 4.0` |
| `go/google-style.md` | `CC BY 3.0` |
| `rust/api-guidelines-naming.md` | `Apache-2.0 OR MIT` |
| `unity/unity-style.md`、`unreal/epic-coding-standard.md` | `No licence permitting reproduction was found`（許諾が見つからなかった、という事実のまま。推測した許諾を書かない） |

いずれも、本文の `> **License**:` の行に含まれる語句である。

## 2. バンドルルートの `index.md`

```text
---
okf_version: "0.3"
title: "ludas-harness rules"
description: "Coding rules and condensed official guidelines, delivered per route to game projects."
---

# common

* [Coding Style](common/coding-style.md) - <description と同じ文>

# cpp

* ...
```

### 制約

1. フロントマターは、`okf_version`（`"0.3"`）、`title`、`description` だけ。`license` は付けない。
2. 本文の見出しは、`common`、`cpp`、`csharp`、`go`、`rust`、`unity`、`unreal`（ディレクトリ名）の順。
3. 本文のリンクの先は、実在する 12 ファイルと、過不足なく一致する。説明は、そのファイルの `description` と同じ文。各見出しの中は、ファイル名の順。
4. 「一致」は、リンクの先の集合が同じで、説明が `description` と同じ文であること（spec の FR-007）。

## 3. `SOURCE.md`

- フロントマターを持たない（`type` なし = コンセプトではない）。
- 節は、「公式規約」の表（7 行）と、その表のライセンスの注記（C++ Core Guidelines など）、「公式規約を見直すとき」の手順、導入先に入らないことの説明だけ。
- `ECC`、`Everything Claude Code`、`affaan`、MIT の許諾文を含まない。

## 4. 配布

- 導入は、ルートの `ruleSets` に挙がるディレクトリの `.md` だけを入れる。`rules/index.md` と `rules/SOURCE.md` は、どのルートでも入らない。
- ルートごとに入るファイル（8 ルート）:

| ルート | 入るファイル | 数 |
|--------|--------------|----|
| unity | `common/coding-style.md`、`csharp/coding-style.md`、`csharp/ms-coding-conventions.md`、`csharp/ms-identifier-names.md`、`unity/unity-style.md` | 5 |
| unreal | `common/coding-style.md`、`cpp/coding-style.md`、`cpp/core-guidelines.md`、`unreal/epic-coding-standard.md` | 4 |
| custom-cpp、server-cpp | `common/coding-style.md`、`cpp/coding-style.md`、`cpp/core-guidelines.md` | 3 |
| custom-rust、server-rust | `common/coding-style.md`、`rust/coding-style.md`、`rust/api-guidelines-naming.md` | 3 |
| server-go | `common/coding-style.md`、`go/coding-style.md`、`go/google-style.md` | 3 |
| server-csharp | `common/coding-style.md`、`csharp/coding-style.md`、`csharp/ms-coding-conventions.md`、`csharp/ms-identifier-names.md` | 4 |

## 4a. `coding-style.md` に残す節（spec の FR-002）

節の見出しは、次の一覧にあるものだけを持つ。ほかの `##` の見出しは、ない。

| ファイル | 残す節 |
|----------|--------|
| `common/coding-style.md` | `Source File Format`、`Grouping` |
| `cpp/coding-style.md` | `File Encoding`、`Comments` |
| `csharp/coding-style.md` | `File Encoding`、`Formatting`（`=>` の規則の行と、そのコード例だけ） |
| `go/coding-style.md` | `File Encoding` |
| `rust/coding-style.md` | `File Encoding` |

## 5. 削除するファイル（21）

更新の導入手順で `remove`（変更されていなければ）の対象になる。

- `common/`: `git-workflow.md`、`patterns.md`、`performance.md`、`security.md`、`testing.md`
- `cpp/`、`csharp/`、`go/`、`rust/` の、それぞれ: `hooks.md`、`patterns.md`、`security.md`、`testing.md`

## 6. 日本語訳

- 残る 12 ファイルの訳だけが、`docs/rules-ja/` にある。1 行目のハッシュは、英語版のファイル全体（フロントマターを含む）の、LF にそろえた SHA-256。
- `index.md` と `SOURCE.md` の訳は、ない。
