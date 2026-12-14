---

description: "日本語で書く文章の表記規則の、実装タスク"
---

# Tasks: 日本語で書く文章の表記規則

**Input**: Design documents from `/specs/008-japanese-writing-rules/`

**Prerequisites**: plan.md、spec.md、research.md、data-model.md、contracts/japanese-writing.md、quickstart.md

**Tests**: 必須。憲法の原則 III（テストファースト）に従い、テストを先に書いて失敗させ（Red）、そのあとで実装する（Green）。実装は `superpowers:test-driven-development` で行う。

**Organization**: 順は US1（新しいファイルと規則）→ US2（許可の規則の移動と参照の直し）→ US3（食い違いと不変の確認）→ US4（訳・版・README）。US1 と US2 は、同じファイル（`common/japanese-writing.md`）と、既存の 3 ファイルを直すので、並列にしない。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しないので、並列に実行できる
- **[Story]**: 属するユーザーストーリー（US1〜US4）
- 追加する項目 JW1〜JW9 と、検査の語は、`data-model.md §1` を正とする（ここに写さない）。本文の案は `contracts/japanese-writing.md`。

## Path Conventions

- rules: `plugins/ludas-harness/rules/`（新しいファイルは `common/japanese-writing.md`）
- 日本語訳: `docs/rules-ja/`
- テスト: `tests/`

## Phase 1: Setup

- [x] T001 ベースラインを確かめる: `npm test`（562 件が成功）と `node tools/rules-ja.mjs check`（14 ファイルが最新）を実行し、結果を控える

## Phase 2: Foundational

- [x] T002 `tests/okf-helpers.mjs` を直す（Red）: `KEPT_FILES` に `common/japanese-writing.md`（`type: Rule`、`paths: undefined`）を足し、`ROUTE_FILES` の `COMMON` を 2 ファイルにして、8 ルートすべてに入れる。ファイルが無いので、ファイルの有無、ルート別の計画、`paths`、`description` の重複を比べるテストが失敗することを確かめる
- [x] T003 件数のテストを 15 に直す（Red）: `tests/okf-bundle.test.mjs`（`description` の重複 15）、`tests/okf-index.test.mjs`、`tests/source-record.test.mjs`（15 ファイル、計 17）、`tests/translation.test.mjs`（15 ファイル。見出しの内訳の文言も直す）。失敗することを確かめる
- [x] T004 [P] `tests/okf-bundle.test.mjs` に、`common/japanese-writing.md` も `paths` を持たない（常に読み込まれる）確認を足す（Red）

**Checkpoint**: 新しいファイルが無いために、期待どおりの理由で失敗している。

## Phase 3: User Story 1 - 長音と半角スペースの規則が、日本語のすべての文章に効く (Priority: P1) 🎯 MVP

**Goal**: 新しいファイルに、JW1〜JW8 を書く。

**Independent Test**: `common/japanese-writing.md` の節 Scope、Long Vowel Marks、Half-Width Spaces、Exceptions に、JW1〜JW8 の marker がすべてある。

- [x] T005 [US1] `okf-helpers.mjs` に、項目 JW1〜JW9 の定義を足し、`tests/japanese-writing.test.mjs`（新規）に、JW1〜JW8 の検査（節があり、marker がすべて入っている。対象 6 種がすべて入っている。例の語。例のコードに接頭辞 `arg`、`r_`、`p_`、`m_` がない）を足して、失敗することを確かめる（Red）
- [x] T006 [US1] `plugins/ludas-harness/rules/common/japanese-writing.md` を作る（本文は `contracts/japanese-writing.md`。`paths` なし）（Green）
- [x] T007 [US1] `plugins/ludas-harness/rules/index.md` の `# common` に、新しいファイルの 1 行（`description` はファイルと同じ文字列）を足す。`plugins/ludas-harness/rules/SOURCE.md` の 3 行目を、実態（8 つの独自規則のファイル）に直す。`common/coding-style.md` の `description` は、変えない（`comments` は、Comments 節が残るので、そのままでよい）
- [x] T008 [US1] T002〜T005 のテストが成功することを確かめる（訳のテストは、US4 で）

## Phase 4: User Story 2 - 「日本語のコメントも全ルートで許す」が残り、重複がない (Priority: P1)

**Goal**: 許可と優先の規則を新しいファイルに移し、`common/coding-style.md` の項目を消し、参照を直す。

**Independent Test**: JW9 の marker が新しいファイルにあり、`common/coding-style.md` の Comments に、長音と半角スペースの規則が残っておらず、2 つの参照が新しいファイルを指す。

- [x] T009 [US2] テストを直す（Red）: `okf-helpers.mjs` の `CM6` を、`common/japanese-writing.md` の `Japanese Comments` 節（JW9）に移し、`imported-rules-common.test.mjs` の `CM6` のテストを、新しいファイルを読むように直す。`tests/japanese-writing.test.mjs` に、(a) `common/coding-style.md` の Comments 節に `half-width space` と `-er` が残っていない（重複 0）、(b) `unreal/coding-style.md` と `csharp/coding-style.md` の Comments が `common/japanese-writing.md` を指し、`common/coding-style.md` (Comments) を指さない、(c) 新しいファイルが実在する、を足し、失敗することを確かめる
- [x] T010 [US2] `common/coding-style.md` の Comments 節から、「日本語でコメントを書くとき」の 1 項目を消す。`unreal/coding-style.md` と `csharp/coding-style.md` の参照の 1 文を、`common/japanese-writing.md` を指すように直す（Green）
- [x] T011 [US2] T009 のテストが成功することを確かめる（訳のハッシュと構造のテストは、T016 まで失敗する。US4 で直す）

## Phase 5: User Story 3 - 公式の要約と矛盾せず、不変のものが変わらない (Priority: P2)

- [x] T012 [US3] `research.md §1` の結論（食い違いなし）を、7 件の要約と、他の rules の「Japanese」「日本語」の記述を `grep` し直して確かめる。食い違いが見つかったら、実装を止めて、利用者に報告する
- [x] T013 [US3] `tests/summaries-unchanged.test.mjs`（既存）が、要約 7 件の不変と、`common/coding-style.md` の先頭 2970 文字の不変を確かめていることを確認し、通ることを確かめる。`git diff develop` で、`routes.json`、`cpp/`、`go/`、`rust/`、`unity/` の rules が空であることも確かめる

## Phase 6: User Story 4 - 訳、版、README が追従する (Priority: P3)

- [x] T014 [US4] `tests/manifest.test.mjs` を、版 0.8.0 と、README が 0.8.0 での日本語の表記規則の追加を伝えている確認に直し、失敗を確かめる（Red）
- [x] T015 [US4] `plugin.json` の版を 0.8.0 に上げ、README に 0.8.0 の段落を足す（Green）
- [x] T016 [US4] 訳を作り、直す: `docs/rules-ja/common/japanese-writing.md`（新規）、`docs/rules-ja/common/coding-style.md`、`unreal/coding-style.md`、`csharp/coding-style.md`（項目の削除と、参照の 1 文の訳）。コード、識別子は原文のまま。見出し、箇条書き、コードブロックの数が原文と同じ。`node tools/rules-ja.mjs stamp` で、4 ファイルをスタンプし、`check` が 15 ファイルで成功することを確かめる
- [x] T017 [US4] `tests/japanese-writing.test.mjs` に、訳の構造（新しい訳の見出し、箇条書き、コードブロックの数が、英語と同じ）の確認を足す（機能 007 のレビュー指摘 4 と同じ）

## Phase 7: Polish

- [x] T018 `npm test` を実行し、すべて成功することを確かめる（SC-008）。`common/japanese-writing.md` の `paths` がなく、`unreal` の `paths` が変わっていないことも、ここで確かめる
- [x] T019 [P] `claude plugin validate --strict plugins/ludas-harness` を実行する
- [x] T020 [P] `quickstart.md` §4 の `git diff --stat develop` が空であることと、ECC の検索（`\bECC\b|Everything Claude Code|affaan|ecc:|See skill`。範囲 `plugins/`、`docs/rules-ja/`、`README.md`）が 0 件であることを確かめる
- [x] T021 8 ルートの導入計画の、すべてに `common/japanese-writing.md` が入ることを確かめる（SC-004）

## Dependencies

- T001 → T002 → T003 → T004 → US1（T005 → T006 → T007 → T008）→ US2（T009 → T010 → T011）→ US3（T012、T013）→ US4（T014 → T015 → T016 → T017）→ Polish
- T002、T003、T004 は、同じファイルを直すものがあるので、順に行う（T004 だけ別ファイルで、[P]）。

## Implementation Strategy

- MVP は US1（T001〜T008）。続けて US2、US3、US4 を足す。
- 完了後に `/speckit-converge` で、spec、plan、tasks と突き合わせる。
