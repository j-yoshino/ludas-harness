# Research: ループの書き方の規則（C++ と C#）

## R1. 規則の置き場所: 新しい「Loops」の節か、既存の「Control Statements」か

- **Decision**: 新しい「Loops」の節を、「Control Statements」の直後に足す。
- **Rationale**: spec の FR-004 は、2 つの規則を「同じ節（ループ）」にまとめると定めている。「Control Statements」は、`switch` と `default` の規則が中心で、ループの規則を混ぜると、探しにくい。節の見出しが「Loops」なら、利用者も AI も、すぐ見つけられる。
- **Cost**: `description`（説明文）に loops を足すので、完全一致で見ている既存テスト 2 つの期待値と、`index.md` の一覧、見出しの一覧 `CODING_STYLE_HEADINGS` を直す。いずれも、期待値の更新で済む。
- **Placement note**: C# の「Loops」は、「Line Breaks in Conditions」の直後に置く。機能 004 の完了時点の本文の先頭 1331 文字を、変えてはならないため（`tests/summaries-unchanged.test.mjs`、実装中に分かった）。C++ は、「Control Statements」の直後でよい（先頭の 1295 文字の外）。
- **Alternatives considered**: 「Control Statements」に 3 行足す。直す箇所は少ないが、節がループだけの話を持たず、探しにくい。却下。

## R2. 公式規約との関係の書き方

- **Decision**: C++ の「Loops」の節の最後に、公式規約との関係を書く。既存の「This rule takes precedence over the official guideline …」と同じ形にする。`rules/SOURCE.md` と公式規約の要約は、変えない（clarify の決定）。
- **Facts**（Issue 84、85 の本文から。公式の原文は、Issue の作成者が確認したもの）:
  - Epic の C++ コーディング規約と、C++ Core Guidelines に、無限ループの書き方を決めた規則はない。
  - ES.87 は、整数を条件に使うときは、`0` と明示的に比べるよう求める（整数は、3 つ以上の値を取りうるため）。リテラルの `1` や、無限ループには触れていない。
  - ES.77 は、ループでの `break` と `continue` を最小限にする（本体が長いと、見落としやすいため）。禁止ではなく、無限ループの出口は `break` だけなので、衝突しない。
- **Verification**（2026-12-17、レビューの指摘）: 公式の原文を読み直したが、ES の節は、要約された形でしか確かめられなかった。規則の文は、確かめられた内容（上の 2 点と、無限ループの書き方が書かれていないこと）に絞った。最初の案にあった「疑わしいとする」は、原文とずれていたので使わない。
- **Rationale**: 既存の規則（`protected` の禁止、`{}` 初期化）は、同じ行で、公式との関係を述べている。同じ形なら、保守者が、見慣れた場所で、理由を確かめられる。
- **Alternatives considered**: `SOURCE.md` に、食い違いの一覧の節を足す。clarify で却下（直すファイルが増える）。

## R3. 要約ファイルに、ES.77 と ES.87 があるか

- **Decision**: 確かめない。要約は、変えない（FR-007）。
- **Rationale**: `cpp/core-guidelines.md` の要約を grep すると、`ES.77`、`ES.87` は、載っていない。規則の行は、要約を参照せず、公式規約の規則番号を、そのまま名指しする。

## R4. 無限ループの定義と、用語

- **Decision**: `GLOSSARY.md` に「無限ループ」を足す。「条件が常に真で、`break` か `return` でしか抜けないループ」と定義する。
- **Rationale**: 憲法の II（用語は GLOSSARY.md に従う）。仕様、規則、テストで、同じ言葉を使う。実装の詳細は、書かない。

## R5. 既存のコード例に、食い違う無限ループがあるか

- **Decision**: 直す対象は、現在 0 件。テストで、`rules/` に、規則が禁じる書き方の無限ループが（コードブロックの中に）ないことを、見張る。
- **Rationale**: `grep` で、`while (true)`、`while (1)`、`for (;;)` が、`rules/` に 0 件であることを確かめた（2026-12-17）。

## R6. 日本語訳の更新の手順

- **Decision**: 英語の rules を直したら、`rules-ja/` の訳を直し、`node tools/rules-ja.mjs stamp cpp/coding-style.md`、`csharp/coding-style.md` でハッシュを更新する。`node tools/rules-ja.mjs check` で、すべて最新と示されることを確かめる。
- **Rationale**: 機能 009 で決めた手順（`SOURCE.md` の「公式規約を見直すとき」の 3、4）。コード例は、訳でも、英語と同じにする。

## R7. 版の上げ方

- **Decision**: 0.10.0 から 0.11.0 に上げる（機能 010 と同じ、1 つの機能で 1 段の minor）。README の版ごとの段落と、`CHANGELOG.md` の項目の、両方を足す（機能 010 の決定）。
- **Rationale**: 上げないと、導入済みの環境に届かない。更新の確認スキル（機能 010）は、`CHANGELOG.md` から要約を取る。
