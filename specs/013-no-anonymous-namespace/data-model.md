# Data Model: 無名名前空間を使わない規則（C++）

この機能は、データを持たない。変えるのは、rules の文章と、それを見張るテストだけである。ここでは、足す節の項目（NS1〜NS6）と、直す既存の期待値を定める。

## 1. 足す節の項目

節の名前は「File-Local Helpers」。`rules/cpp/coding-style.md` の「Includes」の次（「Class Layout」の前）に置く。本文の英語は、[contracts/file-local-helpers-rule-text.md](contracts/file-local-helpers-rule-text.md) に固定する。

| ID | 内容 | 満たす要件 |
|----|------|------------|
| NS1 | 規則: 1 つの `.cpp` だけが使う関数、定数、型に、無名名前空間とファイルスコープの `static` を使わず、ファイル名から付けた名前の名前空間に入れる。クラスのメンバーの `static` は、対象外 | FR-001、FR-002 |
| NS2 | 名前: ファイル名から付ける。ビルドの `.cpp` の中で一意にし、同名のファイルがあるときは、フォルダー名かモジュール名を足す。例 `VisualLobbyScene.cpp` → `VisualLobbySceneInfo`。末尾の `Info` は固定せず、プロジェクトが決める。同じ名前のクラスがあるときは、同じ名前を避ける | FR-002、FR-008 |
| NS3 | 理由: ビルドを壊さないための規則。ユニティビルド、再定義のエラー、あとから突然出る、名前はビルドの `.cpp` の中で一意にすること（同名のファイルはフォルダー名かモジュール名を足す）、外部リンケージ | FR-003、FR-005 |
| NS4 | コード例: 悪い例（無名名前空間に `constexpr int MAX_RETRY_COUNT = 3;`）と、良い例（`namespace VisualLobbySceneInfo` に同じ定数）。1 つのコードブロック | FR-004 |
| NS5 | SF.22 との食い違い: SF.22 は、内部の要素を無名名前空間に置くことを求める。ユニティビルドには触れていない。この規則が、食い違うところでは優先する | FR-006 |
| NS6 | Epic の規約との関係: 内部の実装を、入れ子の `Private` 名前空間に置く。この規則は、ファイル名から付けた名前を使うので、同じモジュールでも、ファイルごとに名前が分かれる | FR-007 |

## 2. 足す、または直すファイル

| ファイル | 変更 |
|----------|------|
| `plugins/ludas-harness/rules/cpp/coding-style.md` | 節「File-Local Helpers」を「Includes」の次に足す。`description` の `includes, and class layout` を `includes, file-local helpers, and class layout` にする |
| `plugins/ludas-harness/rules/index.md` | C++ の一覧の説明文を、`description` と同じにする |
| `plugins/ludas-harness/rules-ja/cpp/coding-style.md` | 節「ファイルの中だけの補助」を、同じ位置に足す。`stamp` でハッシュを更新 |
| `GLOSSARY.md` | **ユニティビルド**を足す（日本語で書く文章の規則に従う） |
| `plugins/ludas-harness/.claude-plugin/plugin.json` | 版を 0.13.0 にする |
| `README.md`、`CHANGELOG.md` | 0.13.0 の段落と項目を足す |

`description` の新しい値（C++）:

```text
Project-specific C++ rules: file encoding, comments, parameters, overriding, literals, control statements, loops, initialization, enumerations, parameter passing, includes, file-local helpers, and class layout.
```

実装時に、現在の値（`..., parameter passing, includes, and class layout.`）を読んで、`includes, and class layout` を `includes, file-local helpers, and class layout` に直す。

## 3. 直す既存の期待値（節を足すと、ずれるもの）

| ファイル | 直す内容 |
|----------|----------|
| `tests/okf-helpers.mjs` | `CODING_STYLE_HEADINGS` の `cpp/coding-style.md` の `Includes` と `Class Layout` のあいだに、`File-Local Helpers` を足す |
| `tests/added-rules-lang.test.mjs` | C++ の `description` の完全一致を、新しい値にする |
| `tests/imported-rules-lang.test.mjs` | C++ の `description` の完全一致を、新しい値にする |
| `tests/manifest.test.mjs` | 版 0.13.0、README の 0.13.0 の段落 |

直さないもの: `BODY_PREFIX`（cpp は先頭 1295 文字）と `KEPT_BODY` は、本文の先頭を見張る。節は 5020 文字目の後ろに入るので、そのまま通る。

## 4. 新しいテスト（`tests/no-anonymous-namespace.test.mjs`）

| 見張るもの | 項目 |
|------------|------|
| 節が、「Includes」の直後で、「Class Layout」の前にある（位置は、直前の節だけを見張る） | NS1 |
| 無名名前空間、ファイルスコープの `static`、`.cpp`、クラスのメンバーの `static` は対象外 | NS1 |
| 名前: ファイル名、`VisualLobbySceneInfo`、`Info` はプロジェクトが決める、同じ名前のクラスを避ける | NS2 |
| 理由: unity build、redefinition、later、unique among the `.cpp` files、external linkage、ビルドを壊さないための規則 | NS3 |
| コードブロックが 1 つ（`cpp`）で、悪い例と良い例を含む。`rules/` のほかのコードブロックに、無名名前空間がない | NS4 |
| SF.22、`unity builds` に触れていないこと、`takes precedence` | NS5 |
| `Private`、ファイル名から付けた名前 | NS6 |
| `description` と `index.md` の一致 | 契約 |
| 公式規約の要約と `SOURCE.md` に、この節の語（`File-Local Helpers`、`VisualLobbySceneInfo`）がない | FR-009 |
| 日本語訳: 節の位置、コードブロックが英語と同じ、必須の語、箇条書きの数 | FR-010 |
