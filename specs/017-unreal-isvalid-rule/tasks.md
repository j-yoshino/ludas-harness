# Tasks: `UObject` の有効性は `IsValid()` で判定する

**Input**: `specs/017-unreal-isvalid-rule/` の spec.md、plan.md、research.md、data-model.md、contracts/rules-text.md、quickstart.md

**Tests**: 憲法の原則 III（テストファースト）により、各ストーリーは、テストを先に書いて Red を確かめてから直す。

## Phase 1: Setup

- [x] T001 ブランチ `feature/unreal-isvalid-rule` で、`npm test` がすべて成功することを確かめる（751 件）

## Phase 2: Foundational

前提になる作業はない。

## Phase 3: User Story 1・2 - 判定の規則と、Widgets の節との整合（P1）MVP

2 つのストーリーは同じファイルを直し、片方だけでは矛盾が残るので、まとめて進める。

**Independent Test**: `node --test tests/unreal-object-validity.test.mjs tests/added-rules-unreal.test.mjs`

- [x] T002 [US1] 新しいテスト `tests/unreal-object-validity.test.mjs` を書き、Red を確かめる: `plugins/ludas-harness/rules/unreal/coding-style.md` の "Object Validity" の節が、契約の 3 つの箇条とコード例を持つ
- [x] T003 [US2] `tests/added-rules-unreal.test.mjs` の W3 を `IsValid()` の判定に直し（`ensureAlways` と `check` を使わない規則は確かめ続ける）、`tests/okf-helpers.mjs` の見出しの一覧に `Object Validity` を足して、Red を確かめる
- [x] T004 [US1] [US2] `plugins/ludas-harness/rules/unreal/coding-style.md` に、契約の節を "Object Creation" の次に足し、Widgets の 1 文を直す。`npm test` の失敗が、日本語訳の 3 件だけになることを確かめる

## Phase 4: User Story 3 - 日本語訳と版の更新（P2）

**Independent Test**: `node tools/rules-ja.mjs check`、`node --test tests/manifest.test.mjs tests/unreal-object-validity.test.mjs`

- [x] T005 [US3] `tests/unreal-object-validity.test.mjs` に訳のテストを足し、Red を確かめる: `plugins/ludas-harness/rules-ja/unreal/coding-style.md` の節と Widgets の文が、契約のとおりである
- [x] T006 [US3] `plugins/ludas-harness/rules-ja/unreal/coding-style.md` を契約のとおりに直し、`node tools/rules-ja.mjs stamp unreal/coding-style.md` を実行する
- [x] T007 [US3] テストを直し、Red を確かめる: `tests/manifest.test.mjs` の版のテストを 0.17.0 にし、README の 0.17.0 の段落のテストを足す。`tests/unreal-object-validity.test.mjs` に、`CHANGELOG.md` の `## 0.17.0` の節のテストを足す
- [x] T008 [US3] `plugins/ludas-harness/.claude-plugin/plugin.json` の版を 0.17.0 にする（改行は LF のまま）
- [x] T009 [US3] `README.md`（0.16.0 の段落の次）と `CHANGELOG.md`（`## 0.16.0` の上）に、契約の 0.17.0 の要約を足す

## Phase 5: Polish

- [x] T010 `specs/017-unreal-isvalid-rule/quickstart.md` の 1〜7 を実行し、変えたファイルの改行が CRLF のまま（`plugin.json` は LF）であることを確かめる

## Dependencies

T001 → T002〜T004 → T005、T006 → T007〜T009 → T010

## Parallel

並行できる組はない（どのタスクも、直前の Red か Green に依存する）。

## Implementation Strategy

MVP は US1 と US2。US3 を足して、ひとつの PR にする。
