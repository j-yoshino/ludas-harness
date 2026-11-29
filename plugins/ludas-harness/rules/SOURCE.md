# rules の出どころ

このディレクトリの rules には、2種類のものがある。(1) ECC（Everything Claude Code）の rules を元にした26ファイル、(2) 言語やエンジンの公式規約を要約した7ファイル。rules の正は、このハーネス側にあり、手を入れていく。ECC の更新にも、公式規約の更新にも、自動では追従しない（ADR-0001、ADR-0003）。

## コピー元（ECC）

| 項目 | 内容 |
|------|------|
| リポジトリ | https://github.com/affaan-m/ECC |
| リリースタグ | `v2.2.3` |
| コミット | `c05b2d6614f62f6db0047669aa4eefb223d478f9` |
| 取り込んだ日 | 2026-11-29 |
| コピー元のディレクトリ | `rules/common`、`rules/cpp`、`rules/csharp`、`rules/rust`、`rules/golang`（ハーネスでは `go/`） |

## 取り込んだファイル（26）

- `common/coding-style.md`
- `common/git-workflow.md`
- `common/patterns.md`
- `common/performance.md`
- `common/security.md`
- `common/testing.md`
- `cpp/coding-style.md`
- `cpp/hooks.md`
- `cpp/patterns.md`
- `cpp/security.md`
- `cpp/testing.md`
- `csharp/coding-style.md`
- `csharp/hooks.md`
- `csharp/patterns.md`
- `csharp/security.md`
- `csharp/testing.md`
- `rust/coding-style.md`
- `rust/hooks.md`
- `rust/patterns.md`
- `rust/security.md`
- `rust/testing.md`
- `go/coding-style.md`
- `go/hooks.md`
- `go/patterns.md`
- `go/security.md`
- `go/testing.md`

## 除外したファイル

次の4つは、anvil-harness の開発フローと衝突するか、入れない ECC の機能を前提にしているので、取り込まない。

- `common/agents.md`: ECC のエージェント（`ecc:planner` など）を前提にしている。ECC のプラグインは入れない（FR-007）。
- `common/code-review.md`: `security-reviewer` エージェントを前提にしている。レビューは、anvil-harness の `superpowers:requesting-code-review` が担当する。
- `common/development-workflow.md`: ECC のエージェントを使う、別の開発フロー（調査、計画、TDD、レビュー）を定めている。anvil-harness のフローに工程を足してはならない（FR-008）。
- `common/hooks.md`: ECC の hook と TodoWrite の一般的な助言で、ゲーム開発や言語とは関係がない。

## 取り込み時の手直し

導入先の第三者は、ECC を導入しない。そのため、導入先に入る rules には、ECC を名指しする記述を置かない（FR-007、FR-024）。取り込むときに、次の手直しをした。

- `common/git-workflow.md`: 「ECC-managed installs set `includeCoAuthoredBy`...」の注記を削除した。末尾の `development-workflow.md` へのリンクを、「anvil-harness の開発フローに従う」という文に置き換えた。
- `common/performance.md`: 「Use **build-error-resolver** agent」の項目を削除し、番号を振り直した。
- `common/security.md`: 「Use **security-reviewer** agent」の項目を削除し、番号を振り直した。
- `common/testing.md`: 「Use **tdd-guide** agent」の項目と、「Agent Support」の節を削除した。
- `cpp/hooks.md`、`csharp/hooks.md`、`rust/hooks.md`、`go/hooks.md`: 「This file extends `common/hooks.md`」の行を削除した（`common/hooks.md` を取り込まないため）。
- `cpp/coding-style.md`、`cpp/patterns.md`、`cpp/security.md`、`cpp/testing.md`、`csharp/security.md`、`rust/coding-style.md`、`rust/patterns.md`、`rust/security.md`、`rust/testing.md`（9ファイル、10行。機能 002 で除去）: 末尾の `## Reference(s)` の節（`See skill: ...`、ECC のスキルへの参照）を削除した。ECC のスキルは入れないため。
- `go/coding-style.md`、`go/patterns.md`、`go/testing.md`（機能 002 で取り込み）: 同じ `## Reference` の節を、取り込むときに削除した。
- 利用者の要望による追記（ECC にはない、このプロジェクト独自の規則）: `common/coding-style.md` に「Source File Format」（UTF-8、BOM の有無は言語ごとの規則に任せる、最終行は空行）と「Grouping」（関数・変数のまとまりごとの区切りコメント）の節を足した。`cpp/coding-style.md` と `csharp/coding-style.md` に「File Encoding」の節（BOM つき）を、`go/coding-style.md` と `rust/coding-style.md` に同じ節（BOM なし）を足した。`cpp/coding-style.md` に「Comments」の節（Doxygen 形式ではなく XML 形式）を足した。`csharp/coding-style.md` の「Prefer expression-bodied members only when they stay readable」を、「1つの式で表せるメソッドは `=>` で実装する」に置き換えた。ECC の新しい版を取り込むときは、これらを残す。

## 公式規約

公式規約は、転記せず、AI が守れる規則に絞って自分の言葉で要約した（ADR-0003）。各要約ファイルの冒頭に、出典、ライセンス、取得した日、優先順位がある。要約の正確さは、人が出典と見比べて確かめる。

| 出典 | URL | ライセンス | 取得した日 | 範囲 | 要約ファイル |
|------|-----|------------|------------|------|--------------|
| C++ Core Guidelines | https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines | Standard C++ Foundation の独自ライセンス（個人・社内利用に限る） | 2026-11-29 | I、F、C、R、ES、E、NL、CP | `cpp/core-guidelines.md` |
| Microsoft: C# identifier naming rules and conventions | https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/identifier-names | CC BY 4.0（dotnet/docs） | 2026-11-29 | ページ全体（ドキュメントのサンプル専用の項目を除く） | `csharp/ms-identifier-names.md` |
| Microsoft: Common C# code conventions | https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/coding-conventions | CC BY 4.0（dotnet/docs） | 2026-11-29 | 言語の指針、スタイル（セキュリティの節と、ドキュメントのサンプル専用の項目を除く） | `csharp/ms-coding-conventions.md` |
| Unity: Naming and code style tips for C# scripting in Unity | https://unity.com/ja/how-to/naming-and-code-style-tips-c-scripting-unity | 転記を許すライセンスの表示を確認できていない（要約のみ） | 2026-11-29 | 識別子名、ケーシング、イベント、名前空間ほか | `unity/unity-style.md` |
| Epic Games: Epic C++ Coding Standard for Unreal Engine | https://dev.epicgames.com/documentation/unreal-engine/epic-cplusplus-coding-standard-for-unreal-engine | 転記を許すライセンスの表示を確認できていない（要約のみ） | 2026-11-29 | 命名、移植性、`const`、モダン C++、書式（インクルーシブな言葉の節を除く） | `unreal/epic-coding-standard.md` |
| Rust API Guidelines: Naming | https://rust-lang.github.io/api-guidelines/naming.html | Apache-2.0 または MIT | 2026-11-29 | 命名の章のみ | `rust/api-guidelines-naming.md` |
| Google Go Style Guide | https://google.github.io/styleguide/go/ | CC BY 3.0 | 2026-11-29 | Guide と Decisions（Best Practices を除く） | `go/google-style.md` |

C++ Core Guidelines のライセンスは、個人・社内利用に限る。要約も派生物とみなされる余地が残るため、利用者の判断（2026-11-29）で、このまま公開している。見直す条件は、出典の提供元から指摘を受けたとき、出典のライセンスが変わったとき、リポジトリの公開範囲を変えるときである。

## ECC の新しい版を取り込むとき

1. 取り込みたいタグとコミットを決め、上の「取り込んだファイル」の26ファイルを、同じ場所から取得する。
2. ハーネス側で手を入れた箇所を、Git の履歴（`git log -p plugins/ludas-harness/rules`）で確認し、新しい版との差分を見て、残すものを決める。
3. 「取り込み時の手直し」の各項目を、新しい版にも当てる。新しい ECC の言及（ECC という語、エージェント、スキル、コマンド、フックへの参照）が増えていれば、同じ方針で取り除く。
4. この `SOURCE.md` の「コピー元」（タグ、コミット、取り込んだ日）と、一覧を更新する。
5. `npm test` を実行する。`tests/source-record.test.mjs` が、一覧の漏れ、リンクの切れ、ECC の名指しの残りを検出する。

取り込み後に rules へ加えた手直しは、Git の履歴から追える。この `SOURCE.md` には、取り込み時の除外と手直しだけを書く。

## 公式規約を見直すとき

1. 出典のページを読み直し、変わった規則を要約に反映する。要約は、出典の文を写さず、自分の言葉で書く。各項目の末尾に、出典の節の引用を付ける。
2. 要約ファイルの `Retrieved` の日付と、上の表の「取得した日」を更新する。
3. 要約を変えたら、対応する日本語訳も直し、`node tools/rules-ja.mjs stamp <セット>/<ファイル名>` でハッシュを更新する。
4. `npm test` と `node tools/rules-ja.mjs check` を実行する。

## ライセンス

ECC は MIT License で配布されている。次は、コピー元のライセンス表記である。

```text
MIT License

Copyright (c) 2026 Affaan Mustafa

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
