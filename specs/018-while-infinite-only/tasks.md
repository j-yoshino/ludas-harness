# Tasks: `while` は無限ループと `break` だけで書く

**Input**: `specs/018-while-infinite-only/` の spec.md、plan.md、research.md、data-model.md、contracts/rules-text.md、quickstart.md

**Tests**: 憲法の原則 III により、テストを先に書いて Red を確かめてから直す。新しいテストは、契約のファイルを読まず、守る内容を直接書く。

## Phase 1: Setup

- [x] T001 ブランチ `feature/while-infinite-only` で、`npm test` がすべて成功することを確かめる

## Phase 2: Foundational

前提になる作業はない。

## Phase 3: User Story 1・2 - 規則と、ほかの規則との整合（P1）MVP

2 つのストーリーは同じ節を直すので、まとめて進める。

**Independent Test**: `node --test tests/while-infinite-only.test.mjs tests/loop-rules.test.mjs tests/cpp-for-while.test.mjs`

- [x] T002 [US1] 新しいテスト `tests/while-infinite-only.test.mjs` を書き、Red を確かめる: C++ と C# の Loops の節が、条件つきの `while` と `do` ループの禁止、本体の `if` から `break` か `return` で抜けること、値を取り出すループも例外でないことと、その書き方（本体で取り出して `break`）、`do` ループの代わりの書き方（本体の最後に `if` と `break`）、`for` と範囲 `for`（`foreach`）の使い分け、`for (; condition;)` に置き換えないこと、`continue` の禁止を持つ。C++ の節は、マクロの `do { } while (0)` が対象外であることと、すべての `while` を `while (1)` と書く規則がプロジェクトの規則であること（FR-006）も持つ
- [x] T003 [US2] `tests/loop-rules.test.mjs` の LP6（悪い例と良い例の形）と LP5（ES.73 の項目が増える）を直し、Red を確かめる
- [x] T004 [US1] [US2] `plugins/ludas-harness/rules/cpp/coding-style.md` と `plugins/ludas-harness/rules/csharp/coding-style.md` の Loops の節を、契約の全文に置き換える。`npm test` の失敗が、日本語訳のものだけになることを確かめる

## Phase 4: User Story 3 - 日本語訳と版の更新（P2）

**Independent Test**: `node tools/rules-ja.mjs check`、`node --test tests/manifest.test.mjs tests/while-infinite-only.test.mjs`

- [x] T005 [US3] `tests/while-infinite-only.test.mjs` に訳のテストを足し、Red を確かめる
- [x] T006 [US3] `plugins/ludas-harness/rules-ja/cpp/coding-style.md` と `plugins/ludas-harness/rules-ja/csharp/coding-style.md` の「ループ」の節を契約の全文に置き換え、それぞれ `node tools/rules-ja.mjs stamp` を実行する
- [x] T007 [US3] `tests/manifest.test.mjs` の版のテストを 0.18.0 にし、README の 0.18.0 の段落のテストを足す。`tests/while-infinite-only.test.mjs` に、`CHANGELOG.md` の 0.18.0 の節のテストを足す。Red を確かめる
- [x] T008 [US3] `plugins/ludas-harness/.claude-plugin/plugin.json` の版を 0.18.0 にする（改行は変えない）
- [x] T009 [US3] `README.md`（0.17.0 の段落の次）と `CHANGELOG.md`（`## 0.17.0` の上）に、契約の要約を足す

## Phase 5: Polish

- [x] T010 `specs/018-while-infinite-only/quickstart.md` の 1〜7 を実行し、変えたファイルの改行が CRLF のままであることを確かめる

## Phase 6: レビューの指摘の修正

先に spec.md（FR-002、FR-004）と契約を直してから、次を行う。

- [x] T011 `tests/while-infinite-only.test.mjs` と `tests/manifest.test.mjs` を直し、Red を確かめる: 新しい `for` の使い分け、項目をまとめた文、訳の ES.73 と `break` か `return` と範囲のループ、要約。`rules/cpp` と `rules/csharp` のコード例に、`// Bad` 以外の条件つきの `while` と `do` がないことも確かめる
- [x] T012 `plugins/ludas-harness/rules/{cpp,csharp}/coding-style.md` と `rules-ja/{cpp,csharp}/coding-style.md` の節を、直した契約の全文に置き換え、`node tools/rules-ja.mjs stamp` を実行する
- [x] T013 `README.md` と `CHANGELOG.md` の 0.18.0 の要約を、契約の文に直す
- [x] T014 `specs/018-while-infinite-only/quickstart.md` の 1〜7 を実行する

## Dependencies

T001 → T002〜T004 → T005、T006 → T007〜T009 → T010

## Parallel

並行できる組はない（どのタスクも、直前の Red か Green に依存する）。

## Implementation Strategy

MVP は US1 と US2。US3 を足して、ひとつの PR にする。
