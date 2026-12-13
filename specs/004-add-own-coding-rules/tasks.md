---

description: "独自のコーディング規則の追加の、実装タスク"
---

# Tasks: 独自のコーディング規則の追加

**Input**: Design documents from `/specs/004-add-own-coding-rules/`

**Prerequisites**: plan.md、spec.md、research.md、data-model.md、contracts/rules-additions.md、quickstart.md

**Tests**: 必須。憲法の原則 III（テストファースト）に従い、各ストーリーで、テストを先に書いて失敗させ（Red）、そのあとで実装する（Green）。実装は `superpowers:test-driven-development` で行う（`speckit-implement` は使わない）。

**Organization**: タスクは、ユーザーストーリーごとにまとめる。ストーリーの順は、優先度に合わせて、US1 → US2 → US4 → US3 → US5。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しないので、並列に実行できる
- **[Story]**: 属するユーザーストーリー（US1〜US5）
- 追加する項目の ID（C1〜C5、P1〜P7、S1〜S7、O1、U1）と、置き場所、節の見出し、検査の語は、`data-model.md §1` を正とする（ここに写さない）

## Path Conventions

- rules: `plugins/ludas-harness/rules/`
- 日本語訳: `docs/rules-ja/`
- テスト: `tests/`（`node --test`、標準モジュールのみ）
- 道具: `tools/rules-ja.mjs`（変えない）
- 規則の文面は英語。食い違いの決定は、`research.md` R1 と `spec.md` の Clarifications を正とする

## 決まった判断

- **D1 の範囲**（ユーザーが決めた）: 条件式の改行（演算子は行頭）は、`csharp/coding-style.md` と `rust/coding-style.md` だけに置く。共通の規則、C++、Go には置かない（`research.md` R2、`spec.md` の FR-019）。

---

## Phase 1: Setup

**Purpose**: 変更前の状態を確かめる

- [x] T001 ブランチ `feature/add-own-coding-rules` にいることと、作業ツリーに `specs/004-add-own-coding-rules/` 以外の変更が無いことを確かめる（`git status`）
- [x] T002 変更前の基準を記録する: リポジトリのルートで `npm test`（355 テストが成功）と `node tools/rules-ja.mjs check`（12 ファイルが最新）を実行し、結果を確かめる。基準の数が違うときは、このファイルの数を直してから進む

---

## Phase 2: Foundational（すべてのストーリーの前提）

**Purpose**: 13 ファイルの前提に、テストの定数と件数を直し、保護の検査を足す

**⚠️ CRITICAL**: このフェーズが終わるまで、ストーリーの作業を始めない

- [x] T003 `tests/okf-helpers.mjs` を直す（Red を作る）: `KEPT_FILES` に `unreal/coding-style.md`（`type: Rule`、`paths` は `unreal/epic-coding-standard.md` と同じ 5 つ。`data-model.md §3`、`contracts/rules-additions.md §1`）を足す。`ROUTE_FILES.unreal` に同じファイルを足す。`ADDED_ITEMS`（`data-model.md §1` の表: 項目 ID、置き場所、節の見出し、検査の語）を `export` する。この時点で、`tests/route-files.test.mjs` の `unreal` と、件数のテストが、失敗する（ファイルが無いため）ことを確かめる
- [x] T004 [P] 件数のテストを 13 に直す（Red）: `tests/source-record.test.mjs`（残るファイルは 13、`rules/` の `.md` は `index.md` と `SOURCE.md` を含めて 15）、`tests/okf-bundle.test.mjs`（`description` の重複なしは 13）、`tests/okf-index.test.mjs`（リンクの一覧は 13 ファイル）、`tests/translation.test.mjs`（訳は 13 ファイル）。失敗することを確かめる
- [x] T005 [P] `tests/coding-style-trim.test.mjs` を直す: 5 つのファイルの本文の全文の固定（`KEPT_BODY`）を、「元の本文が、足した節のまえに、そのまま先頭にある」ことを確かめる形に変える（`research.md` R4、FR-008）。元の本文の文字列は、`KEPT_BODY` の値をそのまま使う。足した節のまえまでの部分と一致するか、`startsWith`（LF にそろえて）で確かめる。この時点では、成功する
- [x] T006 [P] `tests/summaries-unchanged.test.mjs` を新規作成: 公式規約の要約 7 ファイル（`data-model.md §3`）と、Go の `coding-style.md` の本文を、LF にそろえて SHA-256 を計算し、この時点の値を、テストに埋め込む（FR-007、FR-009、SC-003）。値は、現在のファイルから、スクリプトで計算して貼る。この時点では、成功する（変更を防ぐ保護の検査）

**Checkpoint**: `npm test` で、T003 と T004 の失敗だけが出る（ほかは成功する）

---

## Phase 3: User Story 1 - 言語に依存しない 5 項目が、全ルートに届く (Priority: P1) 🎯 MVP

**Goal**: 共通の規則に C1〜C5 を足し、8 ルートすべてに届ける

**Independent Test**: `tests/added-rules-common.test.mjs` が成功し、8 ルートの導入計画に `common/coding-style.md` が入る

### Tests for User Story 1（先に書いて、失敗させる）

- [x] T007 [US1] `tests/added-rules-common.test.mjs` を新規作成（Red）: `common/coding-style.md` について、(a) 元の 2 つの節（`Source File Format`、`Grouping`）が、そのまま先頭にある。(b) `ADDED_ITEMS` の C1〜C5 の節の見出しが、すべてある。(c) 各節に、検査の語が入っている（C2 は `assert`・`log`・`cause`・`platform`、C3 は `abbreviation`・`type name`・`negat`・`receiver`・`id`/`max`/`min`、C5 は `import`）。(c2) 条件式の改行の語（`||`・`&&`）が、共通の規則に入っていない。(c3) 宣言・定義の規則に、対象外（`enumerator` など）の記述がある。(d) `description` が `contracts/rules-additions.md §2` の案と一致する。(e) フロントマターが 003 の固定の形（`parseFrontmatter` が通る）。失敗することを確かめる

### Implementation for User Story 1

- [x] T008 [US1] `plugins/ludas-harness/rules/common/coding-style.md` に、C1〜C5 の節を英語で足す（Green）。既存の節は変えない。内容は、`spec.md` の FR-001〜FR-003 と、Clarifications（略語の例外、Go のレシーバー名、`import` の扱い、ブロックの端には空行を求めない、宣言が連続しても 1 つずつ空ける）に従う。`description` を `contracts/rules-additions.md §2` の案に直す。T007 が成功することを確かめる

**Checkpoint**: `node --test tests/added-rules-common.test.mjs` が成功する

---

## Phase 4: User Story 2 - C++ と C# の 7 項目と、条件式の改行が、それぞれの言語の書き方で届く (Priority: P1)

**Goal**: C++ と C# の規則に、P1〜P7 と S1〜S7 を、それぞれの言語の書き方で足す

**Independent Test**: `tests/added-rules-lang.test.mjs` が成功し、Go の `coding-style.md` は変わらない

### Tests for User Story 2

- [x] T009 [US2] `tests/added-rules-lang.test.mjs` を新規作成（Red）: `cpp/coding-style.md`、`csharp/coding-style.md`、`rust/coding-style.md` について、(a) 元の節が、そのまま先頭にある。(b) `ADDED_ITEMS` の P1〜P7、S1〜S7、O1 の節の見出しがある。(c) 検査の語が、言語ごとに入っている（C++: `const`・`override`・`virtual`・`<algorithm>`・`float`・`braces`・`enum`・`default`。C#: `` `in` ``・`override`・`LINQ`・`float`・`braces`・`enum`・`default`）。(d) 両方に、`ref` と `out` に触れる記述（対象外）がある。(e) 両方に、`default` の例外（理由をコメントで書く）の記述がある。(f) `description` が `contracts/rules-additions.md §2` の案と一致する。(g) Go と Rust のファイルに、`<algorithm>`・`LINQ`・`override` が入っていない（FR-007）。(h) C# と Rust のファイルに、O1 の節（`Line Breaks in Conditions`、語は `before`・`||`・`&&`）があり、C++ と共通の規則には、入っていない（FR-019）。(i) Rust の `description` が `contracts/rules-additions.md §2` の案と一致する。(j) C++ のアルゴリズムの規則に、Unreal Engine を除くこと、`unreal/coding-style.md` を見ることが、書かれている。失敗することを確かめる

### Implementation for User Story 2

- [x] T010 [P] [US2] `plugins/ludas-harness/rules/cpp/coding-style.md` に、P1〜P7 の節を英語で足す（Green）。既存の節は変えない。`virtual` を重ねず `override` だけを書く（`cpp/core-guidelines.md` C.128 と両立）。アルゴリズムは `<algorithm>` とし、「Unreal Engine のプロジェクトを除く。Unreal では `unreal/coding-style.md` を見る」と添える（Unreal のルートで、規則が食い違わないようにする）。`description` を直す
- [x] T011 [P] [US2] `plugins/ludas-harness/rules/csharp/coding-style.md` に、S1〜S7 と O1 の節を英語で足す（Green）。既存の節（`File Encoding`、`Formatting` の `=>`）は変えない。`ref` の補足（変更しない値は `in` に直す）を書く。`description` を直す
- [x] T012 [P] [US2] `plugins/ludas-harness/rules/rust/coding-style.md` に、O1 の節（`## Line Breaks in Conditions`: 条件式を複数行に分けるときは、`||` と `&&` の前で改行する）を英語で足す（Green）。既存の節（`File Encoding`）は変えない。`description` を `contracts/rules-additions.md §2` の案に直す

**Checkpoint**: `node --test tests/added-rules-lang.test.mjs` と `tests/summaries-unchanged.test.mjs` が成功する

---

## Phase 5: User Story 4 - 公式規約との食い違いを、実装の前に、ユーザーが決める (Priority: P1)

**Goal**: 食い違いが、すべて、決まっていて、書いた規則が、決定と矛盾しないことを確かめる

**Independent Test**: 洗い出した食い違いのすべてに、ユーザーの判断が記録され、要約の本文は変わっていない

- [x] T013 [US4] `research.md` R1 の食い違い D1〜D4 のすべてに、`spec.md` の Clarifications の判断が記録されていることを確かめる（SC-004）。D1 の範囲が、`spec.md` の FR-019 と一致していることも確かめる
- [x] T014 [US4] T008、T010、T011、T012（と、US3 の T017）で書いた英語の規則を、7 つの要約と、すでにある独自の規則に、もう一度突き合わせる（`research.md` R1 の表の「両立する」項目を含む）。新しい食い違いを見つけたら、そこで止めて、ユーザーに報告し、決定を `spec.md` に記録してから進む。見つからなかったときは、そのことを記録する（`research.md` の末尾に、確かめた日と結果を 1 行で書く）
- [x] T015 [US4] `node --test tests/summaries-unchanged.test.mjs` を実行し、要約 7 ファイルと、Go の `coding-style.md` が、変わっていないことを確かめる（FR-007、FR-009、SC-003）

**Checkpoint**: T013〜T015 の結果が、ユーザーに報告できる

---

## Phase 6: User Story 3 - Unreal Engine のチェックの手順が、Unreal のルートに届く (Priority: P2)

**Goal**: `unreal/coding-style.md` を作り、Unreal のルートだけに届ける

**Independent Test**: `tests/added-rules-unreal.test.mjs` と `tests/route-files.test.mjs` が成功する

### Tests for User Story 3

- [x] T016 [US3] `tests/added-rules-unreal.test.mjs` を新規作成（Red）: `unreal/coding-style.md` について、(a) ファイルがある。(b) フロントマターが `contracts/rules-additions.md §1` のとおり（`type: Rule`、英語 1 行の `description`、`paths` は 5 つ）。(c) 節 `Checking Builds` と `Algorithms` がある。(d) 検査の語 `unity build`・`-stompmalloc`・`Algo::` が入っている。(e) `rules/index.md` に、この項目へのリンクと `description` がある。(f) 8 ルートのうち、`unreal` の導入計画にだけ、このファイルが入る（`tests/route-files.test.mjs` の更新と合わせる）。失敗することを確かめる

### Implementation for User Story 3

- [x] T017 [US3] `plugins/ludas-harness/rules/unreal/coding-style.md` を新規作成（Green）: 見出し `# Unreal Engine Coding Style`、節 `## Checking Builds`（Unity ビルドを無効にし、`-stompmalloc` を付けて、解放済みメモリへのアクセスを検出してチェックする）、節 `## Algorithms`（Unreal では、標準の `<algorithm>` ではなく `Algo::` を使う）。フロントマターは `contracts/rules-additions.md §1`
- [x] T018 [US3] `plugins/ludas-harness/rules/index.md` を直す（Green）: `# unreal` に `unreal/coding-style.md` の行を足し、変更した 3 つの `description` を反映する（`contracts/rules-additions.md §3`）。T016、`tests/okf-index.test.mjs`、`tests/okf-bundle.test.mjs`、`tests/source-record.test.mjs`、`tests/route-files.test.mjs` が成功することを確かめる

**Checkpoint**: `npm test` が、日本語訳の件数のテスト（`tests/translation.test.mjs`）を除いて成功する

---

## Phase 7: User Story 5 - 日本語訳と、版と、README が追従する (Priority: P3)

**Goal**: 訳、版、README を追従させる

**Independent Test**: `node tools/rules-ja.mjs check` が「すべて最新です（13ファイル）」と報告し、`tests/manifest.test.mjs` が 0.4.0 で成功する

### Tests for User Story 5

- [x] T019 [US5] `tests/manifest.test.mjs` を直す（Red）: プラグインの版が 0.4.0 であること、README に 0.4.0 の段落（追加した規則の内容。ECC の語を含まない）があることを確かめる。失敗することを確かめる

### Implementation for User Story 5

- [x] T020 [P] [US5] `docs/rules-ja/common/coding-style.md`、`docs/rules-ja/cpp/coding-style.md`、`docs/rules-ja/csharp/coding-style.md`、`docs/rules-ja/rust/coding-style.md` に、足した節の訳を足し、`docs/rules-ja/unreal/coding-style.md` を新規作成する。英語の構造（見出し、箇条書き、コード例）に合わせる。訳の 2 行目以降の見出しに、既存の訳の書式（`> 英語の rules が正で、これは参考訳です。`）を使う
- [x] T021 [US5] 変更した 5 ファイルをスタンプする: `node tools/rules-ja.mjs stamp common/coding-style.md`（`cpp/…`、`csharp/…`、`rust/…`、`unreal/…` も同じ）。`node tools/rules-ja.mjs check` が「すべて最新です（13ファイル）」と報告し、`tests/translation.test.mjs` が成功することを確かめる
- [x] T022 [P] [US5] `plugins/ludas-harness/.claude-plugin/plugin.json` の版を `0.4.0` に上げる
- [x] T023 [P] [US5] `README.md` に、0.4.0 の段落を足す（追加した規則の内容、言語に依存しない規則が全ルートに届くこと、条件式の改行（C# と Rust）、Unreal だけの規則）。「ECC」の語は書かない。仕様書の一覧に `004: 独自のコーディング規則の追加` を足す。T019 が成功することを確かめる

**Checkpoint**: `npm test` がすべて成功する

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: 全体を検証する

- [x] T024 `quickstart.md` の手順をすべて実行する（更新時の仕組み、FR-016 は、既存の `tests/upgrade.test.mjs` が成功すれば足りる）: `npm test`、`node tools/rules-ja.mjs check`、`claude plugin validate --strict plugins/ludas-harness`、要約の差分が空、過去の仕様書の差分が空。結果を記録する
- [x] T025 `plugins/`、`docs/rules-ja/`、`README.md` に、ECC を名指しする記述が無いことを確かめる（機能 003 の FR-004。`tests/ecc-free.test.mjs`）
- [x] T026 `/speckit-converge` を実行し、仕様書・計画・タスクと実装の差を確かめる。追記があれば、実装に戻る
- [x] T027 `superpowers:requesting-code-review` で、`origin/develop` との差分のレビューを依頼し、重要な指摘を直す

---

## Dependencies & Execution Order

### Phase Dependencies

- Phase 1 → Phase 2 → Phase 3（US1）→ Phase 4（US2）→ Phase 5（US4）→ Phase 6（US3）→ Phase 7（US5）→ Phase 8
- US1、US2、US3 は、別のファイルを触るので、Phase 2 のあとなら、順番を入れ替えられる。ただし、US4 の T014 は、US1・US2・US3 の規則が書けたあとで行う（T014 は T017 のあと）。実際の順は、`T014` を Phase 6 のあとに実行する
- US5 の訳（T020）は、英語の規則が確定したあと（US1・US2・US3 のあと）

### Parallel Opportunities

- Phase 2: T004、T005、T006 は、別のファイルなので並列
- Phase 4: T010、T011、T012 は、別のファイルなので並列
- Phase 7: T020、T022、T023 は、別のファイルなので並列

### 並列の例（Phase 2）

```text
T004 件数のテストを 13 に直す
T005 coding-style-trim を「元の本文が先頭にある」形に直す
T006 summaries-unchanged を新規作成
```

## Implementation Strategy

### MVP（US1 だけ）

Phase 1 → Phase 2 → Phase 3 で、共通の 5 項目が、全ルートに届く。ここで止めても、使える。

### 順に増やす

US2（C++ と C#）→ US4（食い違いの再確認）→ US3（Unreal）→ US5（訳・版・README）→ Polish。各段階で `npm test` を実行する。

## Notes

- 各タスクの終わりに、`npm test` で、直前まで成功していたテストが壊れていないことを確かめる
- テストは、先に書いて、失敗を確かめる。失敗しないテストは、書き直す
- 規則の文面は、簡潔な英語で、1 行 1 文を基本とする
- 新しい食い違いを見つけたら、黙って決めず、ユーザーに報告して、決めてもらう（FR-010）
