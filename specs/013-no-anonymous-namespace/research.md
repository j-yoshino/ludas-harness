# Research: 無名名前空間を使わない規則（C++）

## R1. 節の置き場所と名前

- **Decision**: `cpp/coding-style.md` の「Includes」の次（「Class Layout」の前）に、新しい節「File-Local Helpers」を足す。
- **Rationale**: 規則は、`.cpp` ファイルの作り方（インクルードの次に、ファイルの中だけの補助を書く）に関わるので、「Includes」の次が自然である。この位置は、5020 文字目で、機能 004 の本文を見張るテスト（`tests/summaries-unchanged.test.mjs` の `BODY_PREFIX`、cpp は先頭 1295 文字）と、機能 003 の本文の見張り（`tests/coding-style-trim.test.mjs` の `KEPT_BODY`）に影響しない。節の名前は、対象（ファイルの中だけで使う補助）をそのまま名前にする。「Unnamed Namespaces」のような、禁じる物の名前にしない（`static` も対象に入れたため）。
- **Alternatives considered**: (a) 末尾（「Naming」の後）に足す。機能 005 以降の「節を後ろに足す」に合うが、`.cpp` の作り方の話題から離れる。却下（どちらでも見張りには影響しない）。(b) 「Includes」に項目として足す。話題が違い、節が長くなる。却下。

## R2. 公式規約の確認（機能 011 と同じ扱い）

- **確かめた**（`web-fetch` で、公式の原文を読んだ。2026-12-17）:
  - C++ Core Guidelines **SF.22**: 題は「Use an unnamed (anonymous) namespace for all internal/non-exported entities」（原文のとおり）。散文に `static` の記述はなく、悪い例のコードに `static` が出て、良い例が `namespace { ... }` になっている。ユニティビルドには触れていない。**SF.21**: 題は「Don't use an unnamed (anonymous) namespace in a header」。
  - **Epic の規約**: 原文の前半（約 3 万 9 千文字）は逐語で読めた。残りは、モデルによる要約としてしか読めなかった。要約では、グローバルスコープの `using` が「ユニティビルドで問題を起こす」と書かれ、内部の実装は `Private` 名前空間（例: `UE::Audio::Private::`）に置くと書かれている。「unnamed」「anonymous」の名前空間には、触れていない（要約からの判断で、確実さは低い）。
- **Decision**: 規則に書く公式規約の主張は、次の確かめられた内容だけにする。(1) SF.22 は、内部（外に出さない）要素を、無名名前空間に置くことを求める。ユニティビルドには触れていない。(2) Epic の規約は、内部の実装を、入れ子の `Private` 名前空間に置くとしている（既存の要約 `unreal/epic-coding-standard.md` にも、同じ内容がある）。
- **書かないこと**: 「Epic の規約は、無名名前空間に触れていない」は、確実さが低いので、書かない。「`Private` 名前空間は、モジュール単位なので、同じモジュールの 2 つのファイルが同名の補助を持つと衝突する」は、公式の主張ではなく、この規則の推論なので、「公式が言う」とは書かず、この規則の理由として書く（`Private` を、モジュール全体で共有する名前空間とみなす推論。公式の原文は、`Private` がモジュール単位だとは、書いていない可能性がある）。そこで、規則の文は、「ファイル名から付けた名前は、ファイルごとに別になるので、同じモジュールの別のファイルと衝突しない」と、この規則の側から書く。
- **確かめた強さ**（レビューでの指摘 3）: SF.22 の題は、公式の原文で確かめた。Epic の `Private` 名前空間は、原文の後半が要約でしか読めなかったので、強さは中である。同じ内容が、既存の要約 `rules/unreal/epic-coding-standard.md` にもあるので、規則は、「Epic の規約は〜に置く」とだけ書き、細かい言い回しや範囲（モジュール単位かどうか）は、書かない。
- **Risk**: Issue 86 の記述（SF.22 の内容、Epic の `Private`）は、確かめられた範囲では、正しい。

## R3. 規則の文の方針

- **Decision**: 規則は、「ビルドを壊さないための規則」であることが読み取れるように、理由を、規則の文の直後に書く（好みの規則に見えない書き方）。名前の付け方は、「ファイル名から付ける」とだけ決め、`VisualLobbyScene.cpp` → `VisualLobbySceneInfo` を例として書く。ファイル名と同じ名前のクラスがあるときは、同じ名前を避ける、と 1 文書く（名前空間と、クラスが、同じ名前で衝突しないようにする）。`static` は、ファイルスコープの関数と変数を対象とし、クラスのメンバーの `static` は、対象外と書く。
- **Rationale**: clarify の決定（名前は例のみ、`static` を対象に入れる）。
- **Alternatives considered**: `Info` の固定。clarify で却下された。

## R4. コード例とテスト

- **Decision**: コード例は、Issue のとおり、悪い例（無名名前空間に `constexpr int MAX_RETRY_COUNT = 3;`）と、良い例（`namespace VisualLobbySceneInfo` に同じ定数）の 1 つのコードブロックにする。悪い例の行に、コメントで、悪い例であることを書く。`rules/` のほかのコードブロックに、無名名前空間がないことを、テストで見張る（悪い例だけが、無名名前空間を含む）。`static` の悪い例は、コードに入れない（文だけ。コードブロックを 1 つに保ち、日本語訳の構造を単純にするため）。

## R5. 日本語訳と版

- **Decision**: 訳は、`rules-ja/cpp/coding-style.md` の同じ位置に、節「ファイルの中だけの補助」を足す。`node tools/rules-ja.mjs stamp cpp/coding-style.md` でハッシュを更新する。版は 0.12.0 から 0.13.0 に上げ、README の版ごとの段落と、`CHANGELOG.md` の項目を足す（機能 010〜012 と同じ）。
