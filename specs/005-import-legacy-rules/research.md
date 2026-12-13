# Phase 0 Research: 旧 rules の取り込み

調べた事実と、決めたこと。判断が必要だった食い違いは、ユーザーが決めた内容を記録する（FR-007）。

## R1. 追加する項目と、公式規約の要約の食い違い

旧 rules 4 ファイルの規則を、7 つの要約（`cpp/core-guidelines.md`、`csharp/ms-coding-conventions.md`、`csharp/ms-identifier-names.md`、`go/google-style.md`、`rust/api-guidelines-naming.md`、`unity/unity-style.md`、`unreal/epic-coding-standard.md`）と、現行の 5 つの `coding-style.md` に、突き合わせた。

### 食い違い（ユーザーが決めた。spec の Clarifications に記録済み）

| ID | 追加する項目 | 食い違う記述 | 決定 |
|----|--------------|--------------|------|
| E1 | 初期化: 既定値は `{}`、既定値以外は `=` | `cpp/core-guidelines.md` ES.23「Prefer `{}` initialization syntax」 | 旧 rules を採用。C++ の規則に、公式規約より優先する旨を 1 行 |
| E2 | 1 回しか使わないローカル変数を作らない | `unreal/epic-coding-standard.md`「Name complex sub-expressions with const intermediate variables」 | Unreal は Epic を全面採用（中間変数を許す）。ほかは旧 rules |
| E3 | 値渡しの `const`（例外なし） | `unreal/epic-coding-standard.md`「by-value parameters that will be moved into a container stay non-const」 | Epic の例外を取り込む。ムーブする引数だけを例外にする |
| E4 | 日本語のコメントの規則 | `unreal/epic-coding-standard.md`「Write names and comments in US English」 | 全ルートに適用し、Unreal でも日本語を許す。共通の規則に、公式規約より優先する旨を 1 行 |
| E5 | すべての宣言に 1 行の概要コメント | `unreal/epic-coding-standard.md`「Put a method comment once, at its public declaration, and cover only what callers need」 | Mix。すべての宣言に 1 行 + 呼ぶ側に必要なこと。宣言のコメントは、定義側にくり返さない |
| E6 | `protected` を原則使わない（C++ と C#） | `unreal/epic-coding-standard.md`「Declare members private unless part of the public or protected interface」、`unity/unity-style.md`「Use `protected` when subclasses must reach a member」 | 旧 rules の判断（原則使わない）を採用。C++ と C# の規則に、公式規約より優先する旨を 1 行 |
| E7 | クラスのメンバーの順序（4 グループ。`protected` が無い） | `unreal/epic-coding-standard.md`「public interface first, then protected and private」 | `protected` を原則使わないので、4 グループのまま。グループの定義は C++ だけ（clarify） |
| F1 | Unreal の引数: `UObject` 派生型は、非 `const` の生ポインタで渡す | `unreal/epic-coding-standard.md`「Pass arguments as const pointers or references when the function does not modify them」 | Epic を採用。`UObject` は、参照ではなくポインタで渡し、変更しないときは `const` のポインタ（`const AActor*`） |

E1〜E7 は、grill-with-docs と clarify で決めた。F1 は、plan の中で見つけ、ユーザーが決めた。

### 食い違いではない（両立する）項目

| 追加する項目 | 関連する記述 | 扱い |
|--------------|--------------|------|
| コメントは「なぜ」を書く | `go/google-style.md`「explain the why in comments」、`unreal/epic-coding-standard.md`「Comment on why or intent」 | 一致 |
| 1 宣言 1 コメント | `unreal/epic-coding-standard.md`「Declare one variable per line so each can carry its own comment」 | 一致 |
| `enum class` の最後に `MAX` | `unreal/epic-coding-standard.md`「Use enum class … include a None = 0 value」（フラグ列挙体） | 両立（フラグ列挙体の `None` と、`MAX` は別の話） |
| メモリ管理（Unreal）の例外 | `cpp/core-guidelines.md` R.20（`unique_ptr` / `shared_ptr`）、`unreal/epic-coding-standard.md`「Do not mix UE idioms and standard-library idioms」 | 一致。エンジンの型には、汎用のスマートポインタの規則を適用しない、と Unreal の規則に書く |
| `generated.h` を最後のインクルードに | 旧 rules のインクルード順（アルファベット順） | 例外。`generated.h` が優先する旨を、Unreal の規則に書く |
| `new` / `delete` 禁止、`NewObject` | `cpp/core-guidelines.md` R.11、`unreal/epic-coding-standard.md` | 一致 |
| コンテナと文字列 | `unreal/epic-coding-standard.md`「Do not mix UE idioms and standard-library idioms」 | 一致 |
| 整数型 | `unreal/epic-coding-standard.md`「Use fixed-width aliases」 | 一致（`uint8` などの別名を使う） |
| `//--- 名前 ---` の区切り | `common/coding-style.md`「Grouping」（区切りコメント） | 一致。機能グループの区切りは、Grouping の C++ での具体化 |
| using の順序（C#） | `csharp/ms-coding-conventions.md`「Place using directives above the namespace」 | 両立（位置と、並び順は別の話） |

### 取り込まない項目

| 項目 | 理由 |
|------|------|
| RAII、`unique_ptr`、`shared_ptr`、`make_unique`、Rule of 0 | `cpp/core-guidelines.md` R.1、R.20、F.26、F.27、C.21 と重なる |
| `enum class`（スコープ無し `enum` の禁止） | `unreal/epic-coding-standard.md` と重なる |
| 前方宣言 | `unreal/epic-coding-standard.md`「Prefer forward declarations」と重なる |
| `const` メンバー関数 | `unreal/epic-coding-standard.md`「Mark methods const」と重なる |
| `TEXT("...")` | `unreal/epic-coding-standard.md` と重なる |
| 名前の接頭辞（`arg`、`r_`、`p_`、`m_`） | 規則の文が無い。略語禁止、Epic の `Out` と食い違う |
| 「`.claude/rules/` か `README.md` に書く」 | このハーネスの仕組みに合わない |

## R2. 置き場所

- 言語に依存しない項目は、`common/coding-style.md`。全ルートに届く（`paths` が無い）。
- C++ の項目は、`cpp/coding-style.md`（`unreal` のルートにも届く）。C# の項目は、`csharp/coding-style.md`（`unity` のルートにも届く）。
- Unreal だけの項目は、`unreal/coding-style.md`。
- 共通の規則の中で、Unreal だけが例外になるもの（1 回しか使わないローカル変数）は、共通の節に「Unreal Engine は除く（`unreal/coding-style.md` を見る）」と書き、例外は Unreal の節に書く。機能 004 の `Algorithms` と同じ形。
- インクルードの順序は、共通に原則（アルファベット順）、C++ に詳細（自ファイルのヘッダーが先、浅い順、相対パスは後）、C# に using の順序、Unreal に `generated.h` を最後にする例外。

## R3. 追加の方法

機能 004 の R4 と同じ。既存の節は変えず、新しい節を、既存の節のあとに足す。新しい節の見出しは、data-model §1 のとおり。`CODING_STYLE_HEADINGS` を、新しい見出しの一覧に直す（Red）。機能 004 の `Parameters` の節は変えず、新しい節 `Parameter Passing` に、値型の値渡しと、ムーブする引数の例外を書く（004 の「変更しない引数は `const`」は、ムーブされる引数が「変更される」ので、矛盾しない）。

## R4. 導入の仕組み

変えない。`ruleSets` のディレクトリにあるファイルを読むだけなので、節を足すだけで届く（機能 004 の R5）。

## R5. 版と文書

版は 0.4.0 から 0.5.0。`manifest.test.mjs` を直す。README に、0.5.0 の段落を足す。ECC の語は書かない。
