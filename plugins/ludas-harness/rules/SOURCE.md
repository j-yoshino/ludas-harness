# rules の出どころ

このディレクトリの rules は、OKF（Open Knowledge Format）v0.3 のバンドルである（`index.md` が一覧）。2種類のものがある。(1) 言語やエンジンの公式規約を要約した7ファイル（種別 `Guideline Summary`）、(2) このプロジェクト独自の規則を持つ、8 つのファイル（6つの `coding-style.md` と、Unity の `folder-layout.md`、日本語で書く文章の `japanese-writing.md`。種別 `Rule`）。rules の正は、このハーネス側にあり、公式規約の更新には、自動では追従しない（ADR-0003、ADR-0004）。

`index.md` と、この `SOURCE.md` は、導入先（対象プロジェクト）に入らない。導入は、`rules/` 直下のサブディレクトリ（`common`、`cpp` など）の `.md` だけを入れるためである。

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

## 公式規約を見直すとき

1. 出典のページを読み直し、変わった規則を要約に反映する。要約は、出典の文を写さず、自分の言葉で書く。各項目の末尾に、出典の節の引用を付ける。
2. 要約ファイルの `Retrieved` の日付と、上の表の「取得した日」を更新する。
3. 要約を変えたら、対応する日本語訳も直し、`node tools/rules-ja.mjs stamp <セット>/<ファイル名>` でハッシュを更新する。
4. `npm test` と `node tools/rules-ja.mjs check` を実行する。
