---

description: "ECC 由来の rules の廃止と、rules の OKF 化の、実装タスク"
---

# Tasks: ECC 由来の rules の廃止と、rules の OKF 化

**Input**: Design documents from `/specs/003-drop-ecc-adopt-okf/`

**Prerequisites**: plan.md、spec.md、research.md、data-model.md、contracts/okf-rules-bundle.md、quickstart.md

**Tests**: 必須。憲法の原則 III（テストファースト）に従い、各ストーリーで、テストを先に書いて失敗させ（Red）、そのあとで実装する（Green）。実装は `superpowers:test-driven-development` で行い、`speckit-implement` は使わない。

**Organization**: タスクは、ユーザーストーリーごとにまとめる。ストーリーの順は、US1 → US2 → US3 → US4 → US5。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しないので、並列に実行できる
- **[Story]**: 属するユーザーストーリー（US1〜US5）
- `data-model.md` の制約つきのフィールドは、`data-model.md §<節>.<フィールド>` の形で引用する（制約の文は、ここに写さない）

## Path Conventions

- rules: `plugins/ludas-harness/rules/`
- 日本語訳: `docs/rules-ja/`
- テスト: `tests/`（`node --test`、標準モジュールのみ）
- 道具: `tools/rules-ja.mjs`
- 「ECC 由来の 21 ファイル」と「残る 12 ファイル」は、`contracts/okf-rules-bundle.md` の §5 と、plan の「Project Structure」を正とする

---

## Phase 1: Setup

**Purpose**: 作業の土台を作り、変更前の状態を記録する

- [x] T001 `origin/develop` から feature ブランチ `feature/drop-ecc-adopt-okf` を切り（spec のディレクトリ名 `003-…` とは別。リポジトリの慣習どおり）、未コミットの `docs/okf/`、`GLOSSARY.md`、`docs/adr/`、`specs/003-drop-ecc-adopt-okf/`、`.specify/feature.json` を、そのブランチに載せる（コミットは、ユーザーが指示したときに行う）
- [x] T002 変更前の基準を記録する: リポジトリのルートで `npm test`（247 テストが成功）と `node tools/rules-ja.mjs check`（33 ファイルが最新）を実行し、結果を確かめる。失敗があれば、先に原因を調べる（`superpowers:systematic-debugging`）

---

## Phase 2: Foundational（すべてのストーリーの前提）

**Purpose**: 以降のテストが共有する、定数と、フロントマターの読み取りを作る

**⚠️ CRITICAL**: このフェーズが終わるまで、ストーリーの作業を始めない

- [x] T003 [P] `tests/okf-helpers.test.mjs` を新規作成（Red）: `parseFrontmatter` の検査。次を検出して例外にすること — 先頭が BOM、先頭の行が `---` でない、キーの並びが `type`、`description`、`paths`、`sources` の順でない、禁止キー（`generated`、`verified`、`stale_after`、`status`、`tags`、`title`、`resource`）がある、値が二重引用符で囲まれていない、値に `"` か `\` がある、`type` が `Rule` と `Guideline Summary` 以外（contracts §1 の制約 1〜9、spec の FR-021）。正しい例では、`type`、`description`、`paths`、`sources`（`resource`、`title`、`x-ludas-license`）を返すこと。まだ `tests/okf-helpers.mjs` が無いので、失敗する
- [x] T004 `tests/okf-helpers.mjs` を新規作成（Green）: 次を `export` する。(a) `parseFrontmatter(text)`（T003 を通す）。(b) `KEPT_FILES`（残る 12 ファイルの相対パス、`type` つき。data-model §1 の木と同じ）。(c) `DELETED_FILES`（削除する 21 ファイル。contracts §5）。(d) `ROUTE_FILES`（8 ルートごとに入るファイル。spec の FR-005 の表）。(e) `ECC_PATTERN`（spec の FR-004 のパターン。大文字小文字を区別しない）。(f) `CODING_STYLE_HEADINGS`（5 ファイルの、残す `##` の見出し。contracts §4a）。(g) `EXPECTED_PATHS`（12 ファイルの `paths:` の元の値）。**(g) は、US1 の編集の前に、今のファイルから読み取って、定数に書き写す**（`paths` は、この機能で変えない。FR-010）

**Checkpoint**: `node --test tests/okf-helpers.test.mjs` が成功する

---

## Phase 3: User Story 1 - ECC 由来の rules と、ECC の記録が、ハーネスから無くなる (Priority: P1) 🎯 MVP

**Goal**: ECC 由来の 21 ファイルを削除し、5 つの `coding-style.md` から ECC の文を除き、ECC の記録（`SOURCE.md` の ECC の節、MIT 表記、更新の手順）を無くす。

**Independent Test**: `plugins/`、`docs/rules-ja/`、`README.md` に、ECC を名指しする記述が 0 件（spec の SC-001）。`rules/` に、削除対象の 21 ファイルが無く、残る 12 ファイルがある。5 つの `coding-style.md` が、contracts §4a の見出しだけを持つ。

### Tests for User Story 1（Red）⚠️

> **NOTE**: 先に書き、実装の前に、失敗することを確かめる

- [x] T005 [P] [US1] `tests/source-record.test.mjs` を書き換える（ECC の記録を前提とする検査 — 26 ファイル、MIT、手直し、更新の手順、タグとコミット — を削除）。置き換えとして次を検査する: 削除対象の 21 ファイル（`DELETED_FILES`）が `rules/` に無い。`KEPT_FILES` の 12 ファイルがある。`SOURCE.md` に、7 つの出典の URL・ライセンス・取得した日・要約ファイルの表と、「公式規約を見直すとき」の節があり、MIT の許諾文、ECC のコピー元の節、「ECC の新しい版を取り込むとき」の節が無い（spec の FR-001、FR-003、contracts §3）
- [x] T006 [P] [US1] `tests/coding-style-trim.test.mjs` を新規作成: 5 つの `coding-style.md` が、`CODING_STYLE_HEADINGS` の `##` 見出しだけを持つ。C++ に `/// <summary>` を含む `Comments` の節、C# の `Formatting` に `=>` の規則と `public int Area() => width * height;` の例があり `dotnet format` の行が無い、`File Encoding` の節が、見出しと「BOM」の語を持つ（文言の細部は、検査しない）、共通に `Source File Format` と `Grouping` がある（spec の FR-002）。冒頭の `> This file extends` の行が無い
- [x] T007 [P] [US1] `tests/ecc-free.test.mjs` を新規作成: `plugins/` の配下、`docs/rules-ja/`、`README.md` の全ファイルを `ECC_PATTERN` で調べ、一致が 0 件であること。`GLOSSARY.md`、`docs/adr/`、`specs/`、`tests/` は、調べない（spec の FR-004、SC-001）
- [x] T008 [P] [US1] `tests/official-rules.test.mjs` の ECC を名指しする記述の検査（63〜65 行）を、`ECC_PATTERN` を使う形に揃える（spec の FR-004）
- [x] T009 [US1] `npm test` を実行し、T005〜T008 の新しい検査が、期待どおりの理由で失敗することを確かめる（削除対象のファイルがある、見出しが多い、ECC の言及がある）

### Implementation for User Story 1（Green）

- [x] T010 [P] [US1] `plugins/ludas-harness/rules/` の ECC 由来の 21 ファイルを削除する: `common/{git-workflow,patterns,performance,security,testing}.md`、および `cpp/`、`csharp/`、`go/`、`rust/` の、それぞれ `hooks.md`、`patterns.md`、`security.md`、`testing.md`（spec の FR-001）
- [x] T011 [P] [US1] `plugins/ludas-harness/rules/common/coding-style.md` を、`Source File Format` と `Grouping` の 2 節だけにする（`# Coding Style` の見出しは残す。ほかの節は、すべて削除）。残す節の文は変えない（spec の FR-002、research R7）
- [x] T012 [P] [US1] `plugins/ludas-harness/rules/cpp/coding-style.md` を、`File Encoding` と `Comments` の 2 節だけにする。`paths:` の部分は残し、`> This file extends ...` などの冒頭の説明は削除する（spec の FR-002）
- [x] T013 [P] [US1] `plugins/ludas-harness/rules/csharp/coding-style.md` を、`File Encoding` と `Formatting`（`=>` の規則の行と、そのコード例だけ。`dotnet format` と `using` の行は削除）にする。`paths:` は残す（spec の FR-002）
- [x] T014 [P] [US1] `plugins/ludas-harness/rules/go/coding-style.md` を、`File Encoding` の 1 節だけにする。`paths:` は残す（spec の FR-002）
- [x] T015 [P] [US1] `plugins/ludas-harness/rules/rust/coding-style.md` を、`File Encoding` の 1 節だけにする。`paths:` は残す（spec の FR-002）
- [x] T016 [US1] `plugins/ludas-harness/rules/SOURCE.md` を書き直す: 冒頭の説明を「公式規約の要約 7 ファイルと、ユーザー自身の規則」に直し、ECC のコピー元、取り込んだファイルの一覧、除外したファイル、取り込み時の手直し、「ECC の新しい版を取り込むとき」、MIT のライセンスの節を削除する。「公式規約」の表（7 行）、C++ Core Guidelines のライセンスの注記、「公式規約を見直すとき」は残す。`index.md` と `SOURCE.md` が導入先に入らないことを、1 文で足す（contracts §3）
- [x] T017 [P] [US1] `README.md` から、ECC 由来の rules の項目（ECC へのリンク、`SOURCE.md` での出どころの説明）を削除し、rules の説明を「公式規約の要約と、このプロジェクト独自の規則」に直す。版の説明は、US4 で直す
- [x] T018 [P] [US1] `plugins/ludas-harness/skills/setup/SKILL.md`、`plugins/ludas-harness/config/`、`plugins/ludas-harness/.claude-plugin/` を、`ECC_PATTERN` で調べ、一致があれば直す（なければ、そのまま。結果を記録する）
- [x] T019 [P] [US1] `docs/rules-ja/` の、削除した 21 ファイルの訳を削除する（`common/{git-workflow,patterns,performance,security,testing}.md`、各言語の `hooks.md`、`patterns.md`、`security.md`、`testing.md`）（spec の FR-014）
- [x] T020 [US1] `docs/rules-ja/{common,cpp,csharp,go,rust}/coding-style.md` の 5 つの訳から、英語版で削った節に対応する節と、冒頭の ECC 由来の説明を削除する。残る節の訳文は変えない。1 行目のハッシュは、US5 の再スタンプで直す（spec の FR-015）
- [x] T021 [US1] `npm test` を実行する。T005〜T008 の検査が成功することを確かめる。**この時点で、訳のハッシュと、`translation.test.mjs` の「33 ファイル」の検査は失敗してよい**（US5 で直す）。それ以外の失敗（`foundation`、`plan-apply`、`safety` など、実物の rules を使うテスト）が出たら、失敗の一覧を記録し、削除したファイルを前提にしているものだけを、8 ルートの一覧（spec の FR-005 の表）に合わせて直す。直したテストは、plan の「テストの変更」の表に行を足して記録する（SC-007）

**Checkpoint**: ECC の言及が 0 件で、削除と見出しの検査が成功する（訳の鮮度の検査を除く）

---

## Phase 4: User Story 2 - 8 つのルートが、新しい rules で導入できる (Priority: P1)

**Goal**: 8 つのルートの、どれを選んでも、これまでどおり導入でき、入るファイルが spec の FR-005 の表と一致する。

**Independent Test**: 空の対象プロジェクトで、8 つのルートそれぞれの `plan` が、表のファイルだけを返し、`index.md` と `SOURCE.md` を含まない。

> **NOTE**: この story は、導入の既存の仕組みを変えない（`routes.json` と `ludas-rules.mjs` は変更しない）。削除は US1 で済んでいるので、ここでのテストは、すでにある動作を確かめるもの（characterization）で、書いた直後に成功することが多い。失敗したときは、`superpowers:systematic-debugging` で原因を調べる。

### Tests for User Story 2

- [x] T022 [P] [US2] `tests/route-files.test.mjs` を新規作成: 8 ルートそれぞれで、空の対象プロジェクトに `plan` を実行し、`actions` のパスの集合が `ROUTE_FILES[ルート]` と一致し、すべて `add`、`requiresApproval` が偽、`notices` と `enginePlugin` が `config/routes.json` のものと同じであること（spec の FR-005、SC-004）。`index.md` と `SOURCE.md` が、どのルートの `actions` にも無いこと（spec の FR-012）
- [x] T023 [P] [US2] `tests/dangling-refs.test.mjs` を新規作成: 残る 12 ファイル、`SOURCE.md`、`docs/rules-ja/` の訳、`README.md`、`plugins/ludas-harness/skills/setup/SKILL.md` に、削除した 21 ファイルを指すリンクやファイル名（`common/patterns.md`、`../common/testing.md`、`hooks.md` など）が無いこと（spec の FR-006）

### Implementation for User Story 2

- [x] T024 [US2] `npm test` を実行し、T022、T023 の結果を確かめる。T023 が失敗したときは、見つかった参照（優先順位の説明、`extends` の行など）を、該当ファイルで直す。直したファイルを記録する。**同じファイルを US3 の T031〜T035 も触るので、この修正は US3 の完了後に行う**（US2 の他のタスクは、先に進めてよい）
- [x] T025 [US2] `config/routes.json` と `scripts/ludas-rules.mjs` が、この機能で変更されていないことを、`git diff` で確かめる

**Checkpoint**: 8 ルートの導入が、表のとおりで、参照切れが無い

---

## Phase 5: User Story 3 - rules が OKF のバンドルとして読める (Priority: P2)

**Goal**: 残る 12 ファイルに OKF のフロントマターを付け、`rules/index.md` を置いて、`rules/` を OKF v0.3 のバンドルにする。

**Independent Test**: 12 ファイルのフロントマターが contracts §1 の固定の形に一致し、`index.md` が contracts §2 と一致し、`rules/` の `.md` が 14 ファイルである。

### Tests for User Story 3（Red）⚠️

- [x] T026 [P] [US3] `tests/okf-bundle.test.mjs` を新規作成: `KEPT_FILES` の 12 ファイルすべてで、`parseFrontmatter` が通ること。`type` が、`data-model.md §2.type`（`Rule` か `Guideline Summary`）で、ファイルごとの期待値（data-model §1 の木）と一致すること。`description` が `data-model.md §2.description`（英語、1 行、空でない）に合うこと。`paths` が `EXPECTED_PATHS` と一致し、`common/coding-style.md` には `paths` が無いこと（`data-model.md §2.paths`）。`Guideline Summary` が `sources` をちょうど 1 エントリ持ち、`resource` が本文の `> **Source**:` の URL と同じ、`title` が空でない、`x-ludas-license` が空でなく本文の `> **License**:` の行に含まれ、contracts のライセンスの値の表と一致すること（`data-model.md §3.resource`、`§3.title`、`§3.x-ludas-license`）。`Rule` が `sources` を持たないこと（spec の FR-008〜FR-011、FR-021）
- [x] T027 [P] [US3] `tests/okf-index.test.mjs` を新規作成: `rules/index.md` のフロントマターが `okf_version: "0.3"`、`title`、`description` だけで `license` が無いこと（`data-model.md §4.okf_version`）。本文の見出しが、`common`、`cpp`、`csharp`、`go`、`rust`、`unity`、`unreal` の順で、リンクの先の集合が `KEPT_FILES` と過不足なく一致し、各説明が対応するファイルの `description` と同じ文であり、各見出しの中がファイル名の順であること（spec の FR-007、contracts §2）
- [x] T028 [P] [US3] `tests/source-record.test.mjs` に、`rules/` の `.md` が、ちょうど 14 ファイル（`KEPT_FILES` の 12 と、`index.md`、`SOURCE.md`）であることの検査を足す（spec の SC-002）
- [x] T029 [P] [US3] `tests/official-rules.test.mjs` の、先頭のフロントマターの正規表現（29 行）を、新しい形（`type`、`description`、`paths`、`sources`）を許す形に直す。箇条書きの数え方（フロントマターを除く 50 行、75 行）が、`sources` のリストにも耐えることを確かめる
- [x] T030 [US3] `npm test` を実行し、T026〜T029 の新しい検査が失敗することを確かめる（フロントマターが `paths` だけ、`index.md` が無い）

### Implementation for User Story 3（Green）

> 12 ファイルの `description` は、先に、各ファイルに書く。`index.md`（T043）は、それを写す

- [x] T031 [P] [US3] `plugins/ludas-harness/rules/common/coding-style.md` の先頭に、`type: Rule` と英語 1 行の `description` を持つフロントマターを足す。`paths` は付けない（`data-model.md §2.type`、`§2.description`、`§2.paths`、contracts §1 の「`paths` なし」の例）
- [x] T032 [P] [US3] `plugins/ludas-harness/rules/cpp/coding-style.md` のフロントマターに、`type: Rule` と `description` を、`paths` の前に足す（`data-model.md §2.type`、`§2.description`、`§2.paths`。`paths` は元のまま）
- [x] T033 [P] [US3] `plugins/ludas-harness/rules/csharp/coding-style.md` のフロントマターに、`type: Rule` と `description` を足す（引用は T032 と同じ）
- [x] T034 [P] [US3] `plugins/ludas-harness/rules/go/coding-style.md` のフロントマターに、`type: Rule` と `description` を足す（引用は T032 と同じ）
- [x] T035 [P] [US3] `plugins/ludas-harness/rules/rust/coding-style.md` のフロントマターに、`type: Rule` と `description` を足す（引用は T032 と同じ）
- [x] T036 [P] [US3] `plugins/ludas-harness/rules/cpp/core-guidelines.md` のフロントマターを、`type: Guideline Summary`、`description`、`paths`（元のまま）、`sources`（`resource`、`title`、`x-ludas-license: "Standard C++ Foundation license"`）にする（`data-model.md §2.type`、`§2.paths`、`§2.sources`、`§3.resource`、`§3.title`、`§3.x-ludas-license`）
- [x] T037 [P] [US3] `plugins/ludas-harness/rules/csharp/ms-coding-conventions.md` のフロントマターを同じ形にする（`x-ludas-license: "CC BY 4.0"`。引用は T036 と同じ）
- [x] T038 [P] [US3] `plugins/ludas-harness/rules/csharp/ms-identifier-names.md` のフロントマターを同じ形にする（`x-ludas-license: "CC BY 4.0"`。引用は T036 と同じ）
- [x] T039 [P] [US3] `plugins/ludas-harness/rules/go/google-style.md` のフロントマターを同じ形にする（`x-ludas-license: "CC BY 3.0"`。引用は T036 と同じ）
- [x] T040 [P] [US3] `plugins/ludas-harness/rules/rust/api-guidelines-naming.md` のフロントマターを同じ形にする（`x-ludas-license: "Apache-2.0 OR MIT"`。引用は T036 と同じ）
- [x] T041 [P] [US3] `plugins/ludas-harness/rules/unity/unity-style.md` のフロントマターを同じ形にする（`x-ludas-license: "No licence permitting reproduction was found"`。許諾を推測した値を書かない。引用は T036 と同じ）
- [x] T042 [P] [US3] `plugins/ludas-harness/rules/unreal/epic-coding-standard.md` のフロントマターを同じ形にする（`x-ludas-license: "No licence permitting reproduction was found"`。引用は T036 と同じ）
- [x] T043 [US3] `plugins/ludas-harness/rules/index.md` を新規作成する: フロントマターは `okf_version: "0.3"`、`title`、`description`（`license` は付けない）。本文は、`common`、`cpp`、`csharp`、`go`、`rust`、`unity`、`unreal` の順の見出しと、各ファイルへのリンク・`description` と同じ文の説明（T031〜T042 に依存。`data-model.md §4.okf_version`、`§4.title`、`§4.description`、contracts §2）
- [x] T044 [US3] `npm test` を実行し、T026〜T029 の検査が成功することを確かめる。**訳のハッシュの検査は、US5 まで失敗してよい**

**Checkpoint**: `rules/` が OKF v0.3 のバンドルで、12 ファイルと `index.md` のフロントマターが、固定の形に一致する

---

## Phase 6: User Story 4 - 既存の導入先を更新しても、変更した rules は失われない (Priority: P2)

**Goal**: 旧い導入先の更新で、変更していない旧ファイルが確認のうえで削除され、変更したファイルは残る。版は 0.3.0 になり、README が利用者に伝える。

**Independent Test**: ダミーの旧い導入先で、`plan` が `remove`・`keep-modified` を返し、承認なしの `apply` が何も書かない。`plugin.json` の版が 0.3.0 で、README が 0.3.0 の廃止を伝えている。

> **NOTE**: 更新の仕組み（`remove`、`keep-modified`、承認）は、機能 001・002 で実装済みで、ここでは変えない。更新のテストは、すでにある動作を確かめるもの（characterization）。版と README は、通常の Red → Green。

### Tests for User Story 4

- [x] T045 [US4] `tests/upgrade.test.mjs` を書き換える: 現在の「ECC のスキル参照は消え」の検査を、次に置き換える。旧い版の導入先を、**ダミーの文**のフィクスチャで再現する（削除対象のファイル名と、導入記録のハッシュだけが意味を持つ。ECC から取った文を置かない。spec の FR-017）。検査する動作は、(a) 削除対象で変更していないファイルが `remove` になり `requiresApproval` が真、(b) 変更した 1 ファイルが `keep-modified`、(c) 承認なしの `apply` が終了コード 2 で何も書かない、(d) `--approve-removal` つきの `apply` で、変更していないファイルだけが消え、導入記録が新しいファイルのハッシュになる、(e) 導入記録のない導入先で、記録にないファイルに触らない、(f) 変更していない `coding-style.md` が `update`、変更した `coding-style.md` が `keep-modified`、(g) 途中で失敗した（導入記録に一部だけが書かれた）状態から再実行すると、続きから適用され、すでに適用した分は変わらない（spec の FR-013、SC-005）
- [x] T046 [P] [US4] `tests/manifest.test.mjs` の、プラグインの版の期待値（35〜36 行）を `0.3.0` にし、`README.md` に、0.3.0 で ECC 由来の rules を廃止したこと、更新すると変更していない旧ファイルが確認のうえで削除されることが書かれていることの検査を足す（spec の FR-016）。まだ版と README が古いので、失敗する
- [x] T047 [US4] `npm test` を実行し、T045 の結果（成功するはず。失敗したら `superpowers:systematic-debugging`）と、T046 の失敗を確かめる

### Implementation for User Story 4

- [x] T048 [P] [US4] `plugins/ludas-harness/.claude-plugin/plugin.json` の `version` を `0.3.0` にする（spec の FR-016）
- [x] T049 [P] [US4] `README.md` の、版の説明（70 行あたり）に、`0.3.0` を足し、外部から取り込んでいた rules（テスト、セキュリティ、パターン、性能、git ワークフロー、言語別フック）を廃止したこと（ECC の名前は、FR-004 の範囲なので書かない）、更新すると、変更していない旧い rules が、確認のうえで削除されること、変更したファイルは残ることを書く（spec の FR-016）
- [x] T050 [US4] `npm test` を実行し、T045、T046 の検査が成功することを確かめる

**Checkpoint**: 旧い導入先の更新が、期待どおりで、版が 0.3.0

---

## Phase 7: User Story 5 - 日本語訳が、残った rules に追従する (Priority: P3)

**Goal**: 訳が、残る 12 ファイルの分だけで、すべて最新（1 行目のハッシュが、英語版と一致）。

**Independent Test**: `node tools/rules-ja.mjs check` が「すべて最新です（12ファイル）」を返す。

### Tests for User Story 5（Red）⚠️

- [x] T051 [P] [US5] `tests/translation.test.mjs` を書き換える: 「33 ファイル」の検査を「12 ファイル」に、英語版の一覧から除外するファイルを `SOURCE.md` だけから、`SOURCE.md` と `rules/` 直下の `index.md` に広げる（spec の FR-014、SC-006）
- [x] T052 [P] [US5] `tests/rules-ja-tool.test.mjs` に、`rules/` 直下の `index.md` が、訳の対象から外れる（訳が無くても `check` が失敗しない）検査を足す
- [x] T053 [US5] `npm test` と `node tools/rules-ja.mjs check` を実行し、失敗することを確かめる（ハッシュが古い、`index.md` の訳が無いとされる）

### Implementation for User Story 5（Green）

- [x] T054 [US5] `tools/rules-ja.mjs`（33 行あたり）の、除外するファイルを、`SOURCE.md` に加えて、`rules/` 直下の `index.md` にする（`rules/common/index.md` のような、サブディレクトリの同名ファイルは除外しない）
- [x] T055 [US5] 12 ファイルの訳を、`node tools/rules-ja.mjs stamp <セット>/<ファイル名>` で再スタンプする（`common/coding-style.md`、`cpp/{coding-style,core-guidelines}.md`、`csharp/{coding-style,ms-coding-conventions,ms-identifier-names}.md`、`go/{coding-style,google-style}.md`、`rust/{coding-style,api-guidelines-naming}.md`、`unity/unity-style.md`、`unreal/epic-coding-standard.md`）。訳文は変えない（フロントマターは訳さない。spec の FR-015）
- [x] T056 [US5] `node tools/rules-ja.mjs check`（「すべて最新です（12ファイル）」）と `npm test` を実行し、すべて成功することを確かめる

**Checkpoint**: 訳が 12 ファイルで、すべて最新

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: 全体の確認と、仕様との突き合わせ

- [x] T057 `npm test` の全体を実行し、すべて成功することを確かめる（spec の SC-007。書き換えたテストは、plan の「テストの変更」の表のものだけで、ほかのテストは変更していないことを `git diff --stat tests/` で確かめる。T021 で足した行も含む）。あわせて、過去の仕様書を書き換えていないことを `git diff --stat -- specs/001* specs/002*` が空であることで確かめる（spec の FR-020）
- [x] T058 [P] `node tools/rules-ja.mjs check` と `claude plugin validate --strict plugins/ludas-harness` を実行する
- [x] T059 [P] quickstart.md の §4（ECC の言及の確認）と §5（8 ルートの導入）を実行する。§6（旧い導入先の更新）は、T045 のテストで確かめたことを記録する
- [x] T060 `GLOSSARY.md`（「rules」「出どころ記録」「OKF」）と ADR-0001、ADR-0004 が、実装の結果と食い違わないことを、読んで確かめる（spec の FR-018）。食い違いがあれば、先に `GLOSSARY.md` と ADR を直す
- [x] T061 `/speckit-converge` を実行し、spec・plan・tasks と実装の差を確かめる。追記されたタスクがあれば、実装に戻る
- [ ] T062 `superpowers:requesting-code-review` で、変更をレビューに出す。指摘は、重要度の高いものから直す
- [ ] T063 `superpowers:verification-before-completion` に従い、完了の報告の前に、T057〜T059 の検証コマンドを、もう一度実行して結果を確かめる

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: すぐ始められる
- **Foundational (Phase 2)**: Setup のあと。すべてのストーリーを止める
- **US1 (Phase 3)**: Foundational のあと。削除と整理の本体で、ほかのストーリーの前提になる
- **US2 (Phase 4)**: US1 のあと（削除が済んだ状態の、導入の動作を確かめる）。T024 の参照の修正だけは、US3 の T031〜T035 と同じファイルを触るので、US3 の完了後に行う
- **US3 (Phase 5)**: US1 のあと（`coding-style.md` を整理してから、フロントマターを足す）。US2 とは、独立に進められる
- **US4 (Phase 6)**: US1 のあと。US3 とは、独立（`plugin.json`、`README.md`、`tests/upgrade.test.mjs`、`tests/manifest.test.mjs` だけを触る）
- **US5 (Phase 7)**: US1 と US3 のあと（英語版のフロントマターと本文が、確定してから、ハッシュを再スタンプする）
- **Polish (Phase 8)**: すべてのストーリーのあと

### User Story Dependencies

- **US1 (P1)**: Foundational のあと。他に依存しない
- **US2 (P1)**: US1 のあと
- **US3 (P2)**: US1 のあと
- **US4 (P2)**: US1 のあと
- **US5 (P3)**: US1 と US3 のあと

### Within Each User Story

- テストを先に書き、失敗を確かめてから、実装する（原則 III）。US2 と US4 の「更新・導入のテスト」は、既存の仕組みの動作を確かめるもので、書いた直後に成功してよい
- 同じファイルを触るタスクは、並列にしない（たとえば、5 つの `coding-style.md` は、US1 の T011〜T015 と、US3 の T031〜T035 で、別々に触る）

### Parallel Opportunities

- US1: T005〜T008（別のテストファイル）、T010〜T015（別のファイル）、T017〜T019
- US3: T026〜T029（別のテストファイル）、T031〜T042（12 の別のファイル）
- US4: T046、T048、T049
- US2 と US3 と US4 は、US1 のあと、別々の作業者なら並列にできる（ただし、T024 の修正は US3 のあと）

---

## Parallel Example: User Story 3

```text
# 12 ファイルのフロントマターを、まとめて足す（別のファイル）:
Task: "T031 common/coding-style.md にフロントマターを足す"
Task: "T032 cpp/coding-style.md にフロントマターを足す"
Task: "T036 cpp/core-guidelines.md のフロントマターを OKF の形にする"
...
# 全部が済んでから:
Task: "T043 rules/index.md を作る（各ファイルの description を写す）"
```

---

## Implementation Strategy

### MVP First（US1 だけ）

1. Phase 1: Setup、Phase 2: Foundational
2. Phase 3: US1（ECC の廃止）
3. **止めて確かめる**: ECC の言及が 0 件で、削除と見出しの検査が成功する。訳の鮮度の検査だけが失敗している（US5 で直す）
4. US1 だけでは、訳のハッシュが古い。US5 まで続けて行うのが、実用上の最小の単位

### Incremental Delivery

1. Setup + Foundational → 土台
2. US1 → ECC の廃止（MVP）
3. US2 → 8 ルートの導入の確認
4. US3 → OKF 化
5. US4 → 旧い導入先の更新と版
6. US5 → 訳の追従
7. Polish → 全体の確認、`/speckit-converge`、レビュー

---

## Notes

- [P] のタスクは、別のファイルで、依存が無い
- [Story] のラベルで、タスクを、ストーリーに結びつける
- 失敗を確かめてから、実装する（Red → Green → Refactor）
- 不具合が出たときは、`superpowers:systematic-debugging` → `superpowers:test-driven-development` → `superpowers:requesting-code-review` の順に直す。原因が分かる前に、修正案を出さない
- コミットは、ユーザーが指示したときに、タスクのまとまりごとに行う
- 避けること: あいまいなタスク、同じファイルの競合、ストーリーの独立を壊す依存
