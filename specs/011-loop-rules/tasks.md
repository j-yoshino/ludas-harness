# Tasks: ループの書き方の規則（C++ と C#）

**Input**: `specs/011-loop-rules/` の plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**Tests**: 憲法 III（テストファースト）により、各ブロックは、失敗するテスト（Red）を先に書き、失敗を確かめてから、rules と訳（Green）を書く。

**Organization**: ユーザーストーリーごとにまとめる。US1 → US2 → US3 → US4 の順に、「Loops」の節を育てる。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しない（並行できる）
- 改行は CRLF を保つ（Node で直すときは、LF にして直し、CRLF で書き戻す。新しいファイルは、`sed -i 's/\r*$/\r/'` でそろえ、`file` で確かめる）

## Phase 1: Setup

- [x] T001 `GLOSSARY.md` に、「無限ループ」（条件が常に真で、`break` か `return` でしか抜けないループ）を足す。実装の詳細は書かない。日本語の表記規則（長音符、半角スペース）を守る（憲法 II、research R4）

## Phase 2: Foundational（既存テストの期待値を、新しい節に合わせる）

- [x] T002 既存テストの期待値を、「Loops」の節を足す前提に直す（Red）: `tests/okf-helpers.mjs` の `CODING_STYLE_HEADINGS` で、C++ は `Control Statements` の次に、C# は `Line Breaks in Conditions` の次に `Loops` を足す。`tests/added-rules-lang.test.mjs` と `tests/imported-rules-lang.test.mjs` の `DESC` を、C++ は `…, literals, control statements, loops, initialization, …`、C# は `…, literals, control statements, line breaks, loops, using directives, …` に直す。`tests/manifest.test.mjs` の版のテストを `0.11.0` に直す（テスト名の機能の一覧に、機能 011 の FR-010 を足す）。`npm test` を実行し、これらが失敗することを確かめる（data-model §3）

## Phase 3: User Story 1 - 無限ループを、言語ごとに決まった書き方で書く (Priority: P1) 🎯 MVP

**Goal**: C++ は `while (1)`、C# は `while (true)` と、1 通りに決まる。

**Independent Test**: C++ と C# の rules の「Loops」に、無限ループの書き方の規則がある。`rules/` のコードブロックに、規則が禁じる書き方の無限ループがない。

- [x] T003 [US1] `tests/loop-rules.test.mjs`（新規）に、US1 のテストを足す（Red）。`tests/okf-helpers.mjs` の `sectionOf` を使う。(a) C++ と C# の「Loops」の節がある。C++ は「Control Statements」の直後、C# は「Line Breaks in Conditions」の直後にある。(b) LP1: C++ の節に、`while (1)` と、`while (true)`、`for (;;)`、`` `do` loop `` を使わない旨がある。`do` は、英語の `Do not` に一致してしまうので、`` `do` loop `` の形で探す。理由の文（`One form is easy to search for`）もある（FR-005）。(c) LP2: C# の節に、`while (true)` と、`for (;;)`、`` `do` loop `` を使わない旨がある。理由の文もある（FR-005）。(d) `rules/` の全ファイルの、コードブロックの中に、`while (true)`（C++ のコードブロック）、`for (;;)`、`do { … } while (1)` の形がない（SC-003、FR-009。C# のコードブロックの `while (true)` は、許す）。(e) `description` が `loops` を含み、`rules/index.md` の一覧の説明文と、一致する。失敗を確かめる
- [x] T004 [US1] `plugins/ludas-harness/rules/cpp/coding-style.md` と `rules/csharp/coding-style.md` の、C++ は「Control Statements」の直後、C# は「Line Breaks in Conditions」の直後に、節「Loops」を足し、最初の規則（無限ループの書き方。contracts §1、§2 の 1 つ目の行）を書く。2 つのファイルの `description` と、`rules/index.md` の一覧の説明文に `loops` を足す（T002 で直した文字列と同じにする）。T002 と T003 の失敗が、直ることを確かめる

## Phase 4: User Story 2 - 抜ける条件を、ループの本体に書く (Priority: P1)

**Goal**: 無限ループを抜ける条件は、ループの本体に `if` で書き、`break` で抜ける。例の書き方も、US1 と同じ。

**Independent Test**: 「Loops」に、抜ける条件の規則と、コード例がある。例は、`while (1)`（C#: `while (true)`）の中の `if` から、`break` で抜ける。

- [x] T005 [US2] `tests/loop-rules.test.mjs` に、US2 のテストを足す（Red）: (a) LP3、LP4: C++ と C# の節に、「ループの本体」（`loop body`）に抜ける条件を書き、`break` で抜けること、`while` の条件に入れないことがある。それぞれの節に、理由の文（`so that the exit`）がある（FR-005）。(b) LP6: 節のコードブロックが 1 つあり、C++ は `while (1)`、C# は `while (true)` で始まり、中に `if` と `break;` がある。例の `if` の前後に、空行がある（`common/coding-style.md` の Blank Lines）。失敗を確かめる
- [x] T006 [US2] C++ と C# の「Loops」に、2 つ目の規則（抜ける条件。contracts の 2 つ目の行）と、コード例を足す。T005 を通す。`npm test` が壊れていないことを確かめる

## Phase 5: User Story 3 - 公式規約との食い違いを、見て判断できる (Priority: P2)

**Goal**: C++ の「Loops」に、公式規約との関係（ES.87、ES.77、この規則が優先すること）がある。`SOURCE.md` と公式規約の要約は、変わらない。

**Independent Test**: C++ の節の最後の行に、公式に規則がないこと、ES.87 と ES.77 の関係、この規則が優先することがある。C# の節には、ES.87 と ES.77 がない。

- [x] T007 [US3] `tests/loop-rules.test.mjs` に、US3 のテストを足す（Red）: (a) LP5: C++ の節に、`ES.87`、`ES.77`、`takes precedence over the official` がある。節の最後の 2 つの項目である（ES.87 の項目と、ES.77 とこの規則が優先することの項目）。(b) C# の節に、`ES.87` と `ES.77` がない。(c) `rules/SOURCE.md` に、`ES.87` と `ES.77` がない（clarify の決定）。失敗を確かめる
- [x] T008 [US3] C++ の「Loops」の最後に、公式規約との関係の行（contracts §1 の 3 つ目の行）を足す。T007 を通す。`rules/cpp/core-guidelines.md` など、公式規約の要約 7 件が、変わっていないことを、既存のテスト（`summaries-unchanged.test.mjs`）で確かめる

## Phase 6: User Story 4 - 日本語訳でも、同じ規則を読める (Priority: P2)

**Goal**: `rules-ja/` の訳が、英語と同じ内容になる。`node tools/rules-ja.mjs check` が、すべて最新と示す。

**Independent Test**: `check` が「すべて最新です（15ファイル）」と示す。訳の「ループ」の節に、英語と同じコードブロックがある。

- [x] T009 [US4] `tests/loop-rules.test.mjs` に、US4 のテストを足す（Red）: (a) `rules-ja/cpp/coding-style.md` と `rules-ja/csharp/coding-style.md` に、見出し `## ループ` がある。(b) 訳の「ループ」の節のコードブロックが、英語の「Loops」の節のコードブロックと、同じである。(c) C++ の訳に、`ES.87` と `ES.77` がある。C# の訳には、ない。`node tools/rules-ja.mjs check` が、ずれを報告する（英語を直したので、ハッシュが合わない）ことを確かめる
- [x] T010 [US4] `rules-ja/cpp/coding-style.md` と `rules-ja/csharp/coding-style.md` に、英語と同じ位置（C++ は「Control Statements」の訳の直後、C# は「Line Breaks in Conditions」の訳の直後）に、節「ループ」の訳を足す（contracts §3。日本語の表記規則を守る）。`node tools/rules-ja.mjs stamp cpp/coding-style.md` と `node tools/rules-ja.mjs stamp csharp/coding-style.md` で、ハッシュを更新する。`node tools/rules-ja.mjs check` が「すべて最新です（15ファイル）」と示し、T009 が通ることを確かめる

## Phase 7: Polish & Cross-Cutting

- [x] T011 `tests/manifest.test.mjs` に、README の `0.11.0` の段落（`` `0.11.0` では、``、`/ループ|Loops/`、`011`、`while (1)`）の確認を足す（Red）。`CHANGELOG.md` の項目の確認は、既存のテスト（現在の版の項目があること）が、版を 0.11.0 に直したあと、失敗することで確かめる。失敗を確かめる
- [x] T012 `plugins/ludas-harness/.claude-plugin/plugin.json` の `version` を `0.11.0` に上げる。README の `0.10.0` の段落の次に、`0.11.0` の段落を足す（機能 011。ループの規則。C++ は `while (1)`、C# は `while (true)`、抜ける条件はループの本体に書き `break` で抜けること、公式規約との関係を C++ の rules に書いたこと）。`CHANGELOG.md` の先頭（`## 0.10.0` の前）に、`## 0.11.0` の項目を足す（README の段落と同じ文）。日本語の表記規則を守る。T011 と T002 の版のテストが通ることを確かめる
- [x] T013 全体の確認: `npm test`（すべて通る）、`node tools/rules-ja.mjs check`（すべて最新）、`claude plugin validate --strict plugins/ludas-harness`（通る）、`ECC` の言及が `plugins/`、`README.md`、`CHANGELOG.md` に 0 件（`ecc-free.test.mjs`）。`git diff` で、`rules/SOURCE.md`、公式規約の要約 7 件、`config/routes.json`、`scripts/`、`skills/`、過去の仕様（001〜010）が、変わっていないことを確かめる（FR-013 は、この差分と `npm test` の結果で確かめる）。追加した日本語の文（訳、README、CHANGELOG.md、`GLOSSARY.md`）が、`japanese-writing.md` に従っていることを、目視で確かめる（FR-014）。quickstart の手順を、上から実行する

## Phase 8: レビューの指摘

- [x] T014 レビューの Important を直す: (1) C++ の「Loops」の最後の行の ES.87 の記述を、確かめられた内容（整数の比べ方についてで、無限ループのリテラルには触れていない）に直す。英語、訳、contracts、spec、research を、そろえる。(2) spec の FR-004 に、C++ と C# の節の位置と、C# の理由を書く
- [x] T015 レビューの Minor を直す: (1) 最後の長い項目を、ES.87 の項目と、ES.77 の項目の 2 つに分ける。LP5 のテストと、訳（項目の数が英語と同じ）も直す。(2) `tests/loop-rules.test.mjs` の、コードブロックだけを見るテストに、意図をコメントで書く。(3) 訳のバッククォートの隣の表記は、既存の書き方のままにする（`japanese-writing.md` に、コード片の扱いが書かれていないため、直さない）

## Dependencies & Execution Order

- T001 → T002 → US1（T003 → T004）→ US2（T005 → T006）→ US3（T007 → T008）→ US4（T009 → T010）→ Polish（T011 → T012 → T013）。
- US2 は、US1 が作る「Loops」の節に足す。US3 は、US2 の節の最後に足す（行の順序: 書き方 → 抜ける条件 → 例 → 公式規約）。US4 は、英語の rules が固まってから、訳を直す（ハッシュの更新が、1 回で済む）。
- 同じファイル（`tests/loop-rules.test.mjs`、2 つの `coding-style.md`）に、続けて足すので、並行できるタスクはない。

## Implementation Strategy

- MVP は、US1（T001〜T004）。節ができ、最初の規則が入る。
- US2、US3 で、節を完成させる。US4 で、訳を合わせる。最後に、版と文書を直す。
- 各ブロックの終わりに、`npm test` を実行する。
