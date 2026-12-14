---

description: "Unreal のウィジェットの規則の、実装タスク"
---

# Tasks: Unreal のウィジェットの規則

**Input**: Design documents from `/specs/007-unreal-widgets/`

**Prerequisites**: plan.md、spec.md、research.md、data-model.md、contracts/widgets.md、quickstart.md

**Tests**: 必須。憲法の原則 III（テストファースト）に従い、テストを先に書いて失敗させ（Red）、そのあとで規則を足す（Green）。実装は `superpowers:test-driven-development` で行う。

**Organization**: 変えるのは、既存の `unreal/coding-style.md` の 1 節だけなので、US1（`BindWidgetOptional`）と US2（`Transient`）は、同じ節に続けて書く。順は US1 → US2 → US3（食い違い）→ US4（訳・版・README）。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しないので、並列に実行できる
- **[Story]**: 属するユーザーストーリー（US1〜US4）
- 追加する項目 W1〜W10 と、検査の語は、`data-model.md §1` を正とする（ここに写さない）。本文の案は `contracts/widgets.md`。

## Path Conventions

- rules: `plugins/ludas-harness/rules/unreal/coding-style.md`、`plugins/ludas-harness/rules/index.md`
- 日本語訳: `docs/rules-ja/unreal/coding-style.md`
- テスト: `tests/`

## Phase 1: Setup

- [x] T001 ベースラインを確かめる: `npm test`（545 件が成功）と `node tools/rules-ja.mjs check`（14 ファイルが最新）を実行し、結果を控える

## Phase 2: Foundational

- [x] T002 `tests/okf-helpers.mjs` の `CODING_STYLE_HEADINGS[unreal/coding-style.md]` に、`Integer Types` の後、`Local Variables` の前へ `Widgets` を足す（Red: 節がないので、見出しの一覧を比べるテストが失敗することを確かめる）
- [x] T003 `tests/okf-helpers.mjs` に、項目 W1〜W10 の定義（見出し `Widgets`、marker は `data-model.md §1`）を足す

**Checkpoint**: 見出しの一覧のテストが、期待どおりの理由で失敗している。

## Phase 3: User Story 1 - 画面によってあるウィジェットは `BindWidgetOptional` にする (Priority: P1) 🎯 MVP

**Goal**: `Widgets` 節に、W1〜W5 を書く。

**Independent Test**: `unreal/coding-style.md` の `Widgets` 節に、W1〜W5 の marker がすべてある。

- [x] T004 [US1] `tests/added-rules-unreal.test.mjs` に、W1〜W5 の検査（節があり、marker がすべて入っている。`ensureAlways` と `check` を使わない（ないのは正常なので）、の文。例のコードに接頭辞 `arg`、`r_`、`p_`、`m_` がない（FR-006））を足し、失敗することを確かめる（Red）
- [x] T005 [US1] `plugins/ludas-harness/rules/unreal/coding-style.md` に、`## Widgets` 節を足し、W1〜W5 を書く（本文は `contracts/widgets.md`）（Green）
- [x] T006 [US1] T004 のテストと、見出しの一覧のテストが成功することを確かめる

## Phase 4: User Story 2 - `BindWidget` せずに取得するメンバーは `Transient` にする (Priority: P2)

**Goal**: 同じ節に、W6〜W10 を書く。

**Independent Test**: `Widgets` 節に、W6〜W10 の marker がすべてある。

- [x] T007 [US2] `tests/added-rules-unreal.test.mjs` に、W6〜W10 の検査（`GetWidgetFromName`、`Transient`、保存しない理由、対象外、`UPROPERTY(Transient)` の例、命名規則の注意）を足し、失敗することを確かめる（Red）
- [x] T008 [US2] `unreal/coding-style.md` の `Widgets` 節に、W6〜W10 を書く（Green）
- [x] T009 [US2] T007 のテストが成功することを確かめる

## Phase 5: User Story 3 - 公式の要約と矛盾しない (Priority: P2)

**Goal**: 食い違いがないことと、公式の要約が変わっていないことを確かめる。

- [x] T010 [US3] `research.md §1` の結論（食い違いなし）を、`unreal/epic-coding-standard.md`、`cpp/core-guidelines.md`、`cpp/coding-style.md`、`common/coding-style.md` を `grep` し直して確かめる（`BindWidget`、`Transient`、`ensure`、`check(`）。食い違いが見つかったら、実装を止めて、利用者に報告する
- [x] T011 [US3] `tests/summaries-unchanged.test.mjs`（既存）が、公式の要約 7 件の不変を確かめていることを確認し、通ることを確かめる。`git diff develop` で、`cpp/coding-style.md` と `routes.json` が空であることも確かめる

## Phase 6: User Story 4 - 訳、版、README が追従する (Priority: P3)

- [x] T012 [US4] `description` を直す（Red → Green）: `tests/added-rules-unreal.test.mjs` と `tests/imported-rules-unreal.test.mjs` の、`description` の期待値に `widgets` を足し（失敗を確かめる）、`unreal/coding-style.md` の `description` と `rules/index.md` の 1 行を、同じ文字列に直す（「…, integer types, widgets, and local variables.」）
- [x] T013 [US4] `tests/manifest.test.mjs` を、版 0.7.0 と、README が 0.7.0 での Unreal のウィジェットの規則の追加を伝えている確認に直し、失敗を確かめる（Red）
- [x] T014 [US4] `plugin.json` の版を 0.7.0 に上げ、README に 0.7.0 の段落を足す（Green）
- [x] T015 [US4] `docs/rules-ja/unreal/coding-style.md` に、`Widgets` 節の訳を足す（コード、識別子は原文のまま。見出しの数、箇条書きの数、コードブロックの数が原文と同じ）。`node tools/rules-ja.mjs stamp unreal/coding-style.md` でスタンプし、`check` が成功することを確かめる

## Phase 7: Polish

- [x] T016 `npm test` を実行し、すべて成功することを確かめる（SC-006）。`unreal/coding-style.md` の `paths` が変わっていないこと（既存のフロントマターのテスト）も、ここで確かめる（FR-007）
- [x] T017 [P] `claude plugin validate --strict plugins/ludas-harness` を実行する
- [x] T018 [P] `quickstart.md` §4 の `git diff --stat develop` が空であることと、ECC の検索（`\bECC\b|Everything Claude Code|affaan|ecc:|See skill`、範囲 `plugins/`、`docs/rules-ja/`、`README.md`）が 0 件であることを確かめる
- [x] T019 8 ルートの導入計画で、`unreal` だけが変わり（`unreal/coding-style.md` の内容）、ほかの 7 ルートの内容が変わらないことを確かめる（SC-002）

## Dependencies

- T001 → T002、T003 → US1（T004 → T005 → T006）→ US2（T007 → T008 → T009）→ US3（T010、T011）→ US4（T012 → T013 → T014 → T015）→ Polish
- US1 と US2 は、同じファイルの同じ節なので、並列にしない。T002 と T003 も、同じファイルなので、順に行う。

## Implementation Strategy

- MVP は US1（T001〜T006）。続けて US2、US3、US4 を足す。
- 完了後に `/speckit-converge` で、spec、plan、tasks と突き合わせる。
