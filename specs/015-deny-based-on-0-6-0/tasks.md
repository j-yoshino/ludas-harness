# Tasks: anvil-harness 0.6.0 に合わせた、止める対象の一覧の見直し

**Input**: `specs/015-deny-based-on-0-6-0/` の plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**Tests**: 憲法 III（テストファースト）により、各ブロックは、失敗するテスト（Red）を先に書き、失敗を確かめてから、一覧とスクリプト（Green）を直す。

**Organization**: ユーザーストーリーごとにまとめる。US1（一覧）→ US2（このリポジトリの設定）→ US3（導入先の設定と、更新の伝え方）→ US4（版と記録）の順に進める。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しない（並行できる）
- 改行は CRLF を保つ（Node で直すときは、LF にして直し、CRLF で書き戻す。新しいファイルは、`sed -i 's/\r*$/\r/'` でそろえ、`file` で確かめる）。`plugin.json` は LF の JSON のまま。既存のファイルを `Write` で上書きしない（`Edit` か、`ed.mjs` を使う）。スクリプトで直したあとは、壊れた文字列がないことを、`git diff` で確かめる

## Phase 1: Setup

- [ ] T001 `GLOSSARY.md` に、**外れた項目**（以前の止める対象の一覧にあって、いまの一覧にない項目。setup が導入先から外す）を足す。実装の詳細は書かない。日本語の表記規則（`japanese-writing.md`）に従い、既存の用語の並びと書式に合わせる。

## Phase 2: Foundational（既存テストの期待値を、新しい一覧に合わせる）

- [ ] T002 `tests/merge-deny.test.mjs` の期待値を、新しい一覧に直す（Red）: 先頭のコメントを「anvil-harness の setup が追加する 12 件（anvil-harness 0.6.0）」に、`ANVIL_DENY` から `Skill(speckit-taskstoissues)` を外し、「13件」を含むテスト名を「12件」に、`basedOn` の期待値を `'0.6.0'` に直す。`npm test` を実行し、一覧の一致のテストと、`basedOn` のテストなどが失敗することを確かめる。

## Phase 3: User Story 1 - 止める対象の一覧が、anvil-harness 0.6.0 と同じになる (Priority: P1) 🎯 MVP

**Goal**: `deny.json` が、12 件、`basedOn` が 0.6.0、`removed` が 1 件になっている。

**Independent Test**: `deny.json` を読むと、契約のとおりである。`permissions.deny` を持たない導入先に `merge-deny` を実行すると、12 件が書かれる。

- [ ] T003 [US1] `tests/deny-list-sync.test.mjs`（新規）に、US1 のテストを足す（Red）。`PLUGIN_DIR` は `./helpers.mjs` から読む: (a) `deny.json` の `deny` が 12 件で、`Skill(speckit-taskstoissues)` を含まず、`basedOn` が `0.6.0`（SC-001、SC-002）。(b) `removed` が `["Skill(speckit-taskstoissues)"]` で、`deny` と重ならない（FR-005）。失敗することを確かめる。
- [ ] T004 [US1] `plugins/ludas-harness/config/deny.json` を、契約のとおりに直す（`deny` から 1 件を外し、`basedOn` を 0.6.0 に、`removed` を足す）。T002 のうち一覧に関わるテストと、T003 を通す。`npm test` で、残る失敗が、外す動き以外にないことを確かめる。

## Phase 4: User Story 2 - このリポジトリ自身の設定も、同じ一覧になる (Priority: P1)

**Goal**: `.claude/settings.json` の `permissions.deny` が、一覧と同じ内容である。

**Independent Test**: `.claude/settings.json` の `permissions.deny` と、`deny.json` の `deny` が、並び順を除いて同じである。

- [ ] T005 [US2] `tests/deny-list-sync.test.mjs` に、US2 のテストを足す（Red）: このリポジトリの `.claude/settings.json` の `permissions.deny` が、`deny.json` の `deny` と、並び順を除いて同じ（FR-003、SC-005）。`settings.json` の `permissions.deny` 以外の設定が、`git show HEAD` の内容と変わらないことは、T006 のあと `git diff` で確かめる。失敗することを確かめる。
- [ ] T006 [US2] `.claude/settings.json` から、`Skill(speckit-taskstoissues)` の 1 件を外す（直前の項目の後ろのカンマが残らないようにする）。JSON として読めることと、`git diff` が 1 件の削除だけ（とカンマ）であることを確かめる。T005 を通す。

## Phase 5: User Story 3 - 導入済みの設定を、setup が外す (Priority: P2)

**Goal**: `merge-deny` が、導入先に残る外れた項目だけを外し、結果の `removed` に報告する。更新の確認は変えず、CHANGELOG.md の要約で伝える。

**Independent Test**: 契約の表の 5 つの状態で、結果とファイルが、契約のとおりになる。

- [ ] T007 [US3] `tests/merge-deny.test.mjs` に、外す動きのテストを足す（Red）: (a) `Skill(speckit-taskstoissues)` と `Skill(mine)` と、一覧の 12 件のうち数件を持つ導入先に実行すると、結果の `removed` が `["Skill(speckit-taskstoissues)"]` で、ファイルから 1 件が外れ、`Skill(mine)` と順序が残り、足りない項目が足される。(b) 12 件がすべてあり、外れた項目がなければ、`removed` は空で、ファイルは書き換わらない（整形されていない形のまま）。(c) 外れた 1 件だけを持つ導入先でも、ファイルが書き換わり、`removed` が 1 件になる。(d) `settings.json` がない導入先、`permissions.deny` がない導入先では、`removed` は空で、12 件が書かれる。(e) 既存の「`added` と `alreadyPresent` を返す」のテストが、`removed` を含めても通る。(f) 外れた 1 件を持つ導入先で、導入先の確認（`check-anvil`）が、その 1 件を不足と報告しない（`ok` が `true`。spec の US3 シナリオ 2）。失敗することを確かめる（(e)、(f) は、実装の前から通ってよい。通る場合は、それが現在の動きであることを確かめる）。
- [ ] T008 [US3] `plugins/ludas-harness/scripts/ludas-rules.mjs` の `mergeDeny` を直す: `deny.json` の `removed` を読み（ない場合は空）、導入先の `permissions.deny` から、完全一致する項目だけを外す。ほかの項目の順序は保つ。足す項目も外す項目もなければ、ファイルに触れない。結果に `removed` を足す。関数の上のコメントを、「足りない分を足し、外れた項目だけを外す（機能 015）」に直す。T007 を通す。`npm test` が壊れていないことを確かめる。
- [ ] T009 [US3] `plugins/ludas-harness/skills/setup/SKILL.md` の手順 7 に、`removed` が空でないときの報告（外した項目を示す。空なら何も言わない）を、契約の文言で足す。既存の「実際に止まるかは確認していない」の注意は残す。先に、T010 の (a) のテストを書き、失敗することを確かめてから、手順 7 を直す（手順 7 が `removed` に触れていることを、そのテストで見張る）。
- [ ] T010 [US3] `tests/deny-list-sync.test.mjs` に、次のテストを足す: (a) setup のスキルの手順 7 が、`removed` に触れている（FR-005 の報告。T009 の手順 7 を直す前に書いて Red を確かめ、直したあとに Green にする）。(b) CHANGELOG.md の `## 0.15.0` の項目が、`speckit-taskstoissues`、`0.6.0`、`/ludas-harness:setup`、`外れ` を含む（FR-006、FR-009。T012 まで Red）。check-update のスキルと、`checkUpdate` が変わっていないことは、T013 の `git diff` で確かめる。

## Phase 6: User Story 4 - 版と記録 (Priority: P2)

**Goal**: 版が 0.15.0 で、README と CHANGELOG.md に要約がある。

**Independent Test**: `plugin.json`、README、CHANGELOG.md が、契約の内容である。

- [ ] T011 [US4] `tests/manifest.test.mjs` の期待値を、0.15.0 にする（Red）: 版のテストの期待値とテスト名（機能 015 の FR-008 を足す）、README の `0.15.0` の段落のテスト（機能 015、`speckit-taskstoissues`、`/ludas-harness:setup`、`ECC` がない）を足す。失敗することを確かめる。
- [ ] T012 [US4] `plugins/ludas-harness/.claude-plugin/plugin.json` の版を 0.15.0 にする（LF のまま）。`README.md`（0.14.0 の段落の後ろに、0.15.0 の段落）と `CHANGELOG.md`（`## 0.14.0` の上に、`## 0.15.0`）に、契約の文を足す。T010 と T011 を通す。

## Phase 7: 全体の確認（quickstart.md の 1〜10）

- [ ] T013 `npm test` が全件成功する。`node tools/rules-ja.mjs check` が、すべて最新（15 ファイル）を示す。`claude plugin validate --strict plugins/ludas-harness` が成功する。ECC の言及が 0 件。`git diff --stat` が、憲法、過去の仕様（001〜014）、`rules/`、`rules-ja/`、`routes.json`、`skills/check-update/`、`checkAnvil` と `checkUpdate`（`git diff` で関数の行が変わっていない）で、空である。`git grep -n "speckit-taskstoissues" -- plugins .claude tests` が、`deny.json` の `removed`、外す動きのテストと、一覧のテスト（`merge-deny.test.mjs`、`deny-list-sync.test.mjs`）の入力と説明だけである。変えたファイルが CRLF のまま（`plugin.json` は LF）で、壊れた文字列がない。

## Dependencies & Order

- T001 → T002 → T003 → T004（US1）→ T005 → T006（US2）→ T007 → T008 → T009 → T010（US3）→ T011 → T012（US4）→ T013。
- T010 の (b) は、T012 まで失敗したままでよい（0.15.0 の項目は T012 で足す）。T012 のあとに、全件が通ることを確かめる。[P] は付けない（同じファイルを順に直す）。

## Implementation Strategy

- MVP は US1（T001〜T004）。ここで、一覧が 0.6.0 に合う。
- 各ブロックで、Red を確かめてから Green に進み、`npm test` を通してから、次のブロックに進む。US3 の途中（T010）だけは、T012 まで Red が残る。
