# Tasks: C++ の要約に ES.72 と ES.73 を取り込む

**Input**: `specs/016-cpp-es72-for-loop/` の spec.md、plan.md、research.md、data-model.md、contracts/rules-text.md、quickstart.md

**Tests**: 憲法の原則 III（テストファースト）により、各ストーリーは、テストを先に書いて Red を確かめてから直す。

## Phase 1: Setup

- [x] T001 作業前の状態を確かめる: ブランチ `feature/cpp-es72-for-loop` で `npm test` がすべて成功することを確かめる（745 件）

## Phase 2: Foundational

前提になる作業はない。

## Phase 3: User Story 1 - `for` と `while` の使い分けが、C++ の rules で分かる（P1）MVP

**Goal**: 英語の要約の ES.71 の次に、ES.72 と ES.73 がある。

**Independent Test**: `node --test tests/cpp-for-while.test.mjs tests/summaries-unchanged.test.mjs`

- [x] T002 [US1] 新しいテスト `tests/cpp-for-while.test.mjs` を書き、Red を確かめる: `plugins/ludas-harness/rules/cpp/core-guidelines.md` で、ES.71 の直後に契約の 2 行がこの順で並ぶ。`Retrieved` が 2026-12-28 以降の日付。`plugins/ludas-harness/rules/SOURCE.md` の C++ Core Guidelines の行の日付が 2026-12-28 以降（ほかの出典の行の日付は、テストで固定しない）
- [x] T003 [US1] `plugins/ludas-harness/rules/cpp/core-guidelines.md` に、`contracts/rules-text.md` の英語の 2 行を足し、`Retrieved` を 2026-12-28 にする
- [x] T004 [US1] `plugins/ludas-harness/rules/SOURCE.md` の C++ Core Guidelines の行の「取得した日」を 2026-12-28 にする
- [x] T005 [US1] `tests/summaries-unchanged.test.mjs` の `cpp/core-guidelines.md` のハッシュを新しい値にし、機能 016 の意図した変更だと注記する。`npm test` の失敗が、日本語訳のハッシュの 2 件だけになることを確かめる

## Phase 4: User Story 2 - 日本語訳も、同じ内容になる（P2）

**Goal**: 訳の同じ位置に 2 行があり、訳が最新と判定される。

**Independent Test**: `node tools/rules-ja.mjs check`

- [x] T006 [US2] `tests/cpp-for-while.test.mjs` に、`plugins/ludas-harness/rules-ja/cpp/core-guidelines.md` のテストを足し、Red を確かめる: ES.71 の直後に契約の日本語の 2 行がこの順で並び、`Retrieved` が 2026-12-28 以降の日付
- [x] T007 [US2] `plugins/ludas-harness/rules-ja/cpp/core-guidelines.md` に、契約の日本語の 2 行を足し、`Retrieved` を 2026-12-28 にしてから、`node tools/rules-ja.mjs stamp cpp/core-guidelines.md` を実行する

## Phase 5: User Story 3 - 導入済みの利用者が、更新を知る（P2）

**Goal**: 版が 0.16.0 で、README と CHANGELOG.md に要約がある。

**Independent Test**: `node --test tests/manifest.test.mjs tests/cpp-for-while.test.mjs`

- [x] T008 [US3] テストを直し、Red を確かめる: `tests/manifest.test.mjs` の版のテストを 0.16.0 にし、README の 0.16.0 の段落のテストを足す。`tests/cpp-for-while.test.mjs` に、`CHANGELOG.md` の `## 0.16.0` の節が ES.72、ES.73、`/ludas-harness:setup` を含むテストを足す
- [x] T009 [US3] `plugins/ludas-harness/.claude-plugin/plugin.json` の版を 0.16.0 にする（改行は LF のまま）
- [x] T010 [US3] `README.md`（0.15.0 の段落の次）と `CHANGELOG.md`（`## 0.15.0` の上）に、契約の 0.16.0 の要約を足す

## Phase 6: Polish

- [x] T011 `specs/016-cpp-es72-for-loop/quickstart.md` の 1〜7 を実行し、変えたファイルの改行が CRLF のまま（`plugin.json` は LF）であることを確かめる

## Phase 7: レビューの指摘への対応

- [x] T012 [US1] `tests/cpp-for-while.test.mjs` に、`cpp/coding-style.md` と日本語訳の 1 文のテストと、日付の形式の確認を足し、Red を確かめる。`tests/summaries-unchanged.test.mjs` の冒頭のコメントと、`checklists/requirements.md` の題名も直す
- [x] T013 [US1] `plugins/ludas-harness/rules/cpp/coding-style.md` と `plugins/ludas-harness/rules-ja/cpp/coding-style.md` に契約の 1 文を足し、`node tools/rules-ja.mjs stamp cpp/coding-style.md` を実行する。README と CHANGELOG.md の要約も契約に合わせる

## Dependencies

- T001 → US1（T002〜T005）→ US2（T006、T007）→ US3（T008〜T010）→ T011
- US2 は、訳のハッシュが英語版に依存するので、US1 のあと。US3 は独立だが、同じテストのファイルを使うので、順に進める。

## Parallel

並行できる組はない（どのタスクも、直前の Red か Green に依存する）。

## Implementation Strategy

MVP は US1。US2 と US3 を足して、ひとつの PR にする。
