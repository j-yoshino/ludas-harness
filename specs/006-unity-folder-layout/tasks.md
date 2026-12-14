---

description: "Unity ルートのフォルダ構成の規則の、実装タスク"
---

# Tasks: Unity ルートのフォルダ構成の規則

**Input**: Design documents from `/specs/006-unity-folder-layout/`

**Prerequisites**: plan.md、spec.md、research.md、data-model.md、contracts/folder-layout.md、quickstart.md

**Tests**: 必須。憲法の原則 III（テストファースト）に従い、各ストーリーで、テストを先に書いて失敗させ（Red）、そのあとで実装する（Green）。実装は、`superpowers:test-driven-development` で行う（`speckit-implement` は使わない）。

**Organization**: タスクは、ユーザーストーリーごとにまとめる。順は US1 → US2 → US3 → US4 → US5 → US6。どのストーリーも、同じファイル（`rules/unity/folder-layout.md`）の別の節を足すので、順に進める（並列にしない）。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しないので、並列に実行できる
- **[Story]**: 属するユーザーストーリー（US1〜US6）
- 追加する項目の ID（FL1〜FL19）と、節の見出し、検査の語は、`data-model.md §1` を正とする（ここに写さない）。ID は、仕様書の優先度（P1〜P3）と別。英語の本文の案は、`contracts/folder-layout.md §3` を正とする

## Path Conventions

- rules: `plugins/ludas-harness/rules/`（新しいファイルは `unity/folder-layout.md`）
- 日本語訳: `docs/rules-ja/`
- テスト: `tests/`（`node --test`、標準モジュールのみ）
- 道具: `tools/rules-ja.mjs`（変えない）
- 規則の文面は英語。食い違いの決定は、`research.md` R1 と `spec.md` の Clarifications を正とする。例に、名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使わない
- 節は、`contracts/folder-layout.md §2` の順に置く（`Own and Imported Assets`、`Asset Type Folders`、`Scripts`、`Feature Folders`、`Screens`、`Namespaces`）

## 決まった判断

- E1（名前空間の先頭をプロジェクト名にする）は、決定済み（research R1、spec の Clarifications）。実装中に、新しい食い違い（新しい規則と、公式規約の要約）を見つけたら、決める前にユーザーへ報告する（FR-014）。
- 優先の 1 行（`this rule takes precedence over the official guideline`）を書く規則は、1 か所だけ: `Namespaces` の最後の文（FL19）。
- 範囲外（利用者の判断。spec の Clarifications）: `Resources`、`Plugins`、`Editor`、`Editor Default Resources`、`Gizmos`、`StreamingAssets`。規則にも、テストにも、訳にも、書かない。

---

## Phase 1: Setup

**Purpose**: 変更前の状態を確かめる

- [x] T001 ブランチ `feature/unity-folder-layout` にいることと、作業ツリーに `specs/006-unity-folder-layout/` 以外の変更が無いことを確かめる（`git status`）
- [x] T002 変更前の基準を記録する: リポジトリのルートで `npm test`（511 テストが成功）と `node tools/rules-ja.mjs check`（13 ファイルが最新）を実行する

---

## Phase 2: Foundational（Red を作る前提）

**Purpose**: すべてのストーリーが使うテストの前提を直す。ここで、ファイルの数と、ルートのテストが Red になる

- [x] T003 `tests/okf-helpers.mjs` を直す: `KEPT_FILES` に `{ file: 'unity/folder-layout.md', type: 'Rule', paths: ['Assets/**'] }` を足す（14 ファイル）。`ROUTE_FILES.unity` に `'unity/folder-layout.md'` を足す。`FOLDER_LAYOUT_HEADINGS`（6 つの見出しと順序。`contracts/folder-layout.md §2`）と、`FOLDER_LAYOUT_ITEMS`（`data-model.md §1` の FL1〜FL19 の、節の見出しと marker）を足す
- [x] T004 [P] ファイルの数を固定したテストを直す（Red）: `tests/okf-bundle.test.mjs`（description の重複なし 13 → 14）、`tests/okf-index.test.mjs`（リンクの一覧 14 ファイル）、`tests/source-record.test.mjs`（残るファイル 14、`.md` の計 16）、`tests/translation.test.mjs`（14 ファイル。公式規約の要約 7 ＋ `coding-style.md` 6 ＋ フォルダ構成 1）。テスト名と、コメントの「13」も直す
- [x] T005 [P] `tests/imported-rules-prefix.test.mjs` を直す: 名前の接頭辞（`arg`、`r_`、`p_`、`m_` に大文字が続く形）を使った例が無いことを確かめる対象に、`unity/folder-layout.md` と、その訳（`docs/rules-ja/unity/folder-layout.md`）を、最初から足す。ファイルがまだ無いあいだは Red になり、T008（規則）と T023（訳）で Green になる
- [x] T006 `tests/unity-folder-layout.test.mjs` を新規作成（Red）: `unity/folder-layout.md` について、フロントマターが固定の形（`type: Rule`、`paths` は `Assets/**` の 1 つ、`sources` と `x-ludas-license` を持たない、`description` は 1 行の英語）であること。`##` の見出しが `FOLDER_LAYOUT_HEADINGS` と過不足なく同じ順であること。`this rule takes precedence over the official guideline` を含む文が、ちょうど 1 つで、`## Namespaces` の中にあること。`unity` のルートの導入計画にだけ、このファイルが入り、ほかの 7 ルートには入らないこと（`routes.json` と `ludas-rules.mjs` は変えない）。範囲外の語を、規則のファイルが書いていないこと。語は `Plugins`、`Editor`、`Resources`、`Gizmos`、`StreamingAssets` で、大文字小文字を区別し、単語の境界で一致させる。`Resources.Load` と `UnityEditor` も対象にする。`plug-ins`（ハイフン入り。取り込んだものの説明）は対象外

**Checkpoint**: `npm test` の失敗は、ファイルの数（T004）と、新しいファイルがまだ無いこと（T003、T006）に関するものだけ。ほかは成功のまま

---

## Phase 3: User Story 1 - 制作物と取り込んだものが、混ざらない (Priority: P1)

**Goal**: 新しいファイルができ、`Own and Imported Assets` の節に、FL1〜FL4 が、英語で入る。`unity` のルートにだけ届く

**Independent Test**: `tests/unity-folder-layout.test.mjs`（US1 の部分）が成功する。`unity` のルートの導入計画に、新しいファイルが入る

- [x] T007 [US1] `tests/unity-folder-layout.test.mjs` に、US1 の検査を足す（Red）: `## Own and Imported Assets` に FL1〜FL4（`Assets/@<ProjectName>/`、`nothing else`、`ask the user`、`imported`、`do not edit`、`sorts`、`licence`）。失敗の理由が、ファイルが無いことだけであることを確かめる
- [x] T008 [US1] `plugins/ludas-harness/rules/unity/folder-layout.md` を新規作成する（Green）: フロントマター（`contracts/folder-layout.md §1`）、`# Unity Folder Layout`、`## Own and Imported Assets` を、`§3` の本文から、英語で書く。BOM なし、行末は、ほかの rules に合わせる。例は、接頭辞なしの名前にする
- [x] T009 [US1] `plugins/ludas-harness/rules/index.md` の `# unity` の節に、新しいファイルへのリンクと `description` を足す（ファイル名の順: `folder-layout.md`、`unity-style.md`）。`plugins/ludas-harness/rules/SOURCE.md` の 3 行目の、「5 つの `coding-style.md`（種別 `Rule`）」の文を、実態に合わせて直す（`Rule` の独自規則のファイルは 7 つ）。先に、テストが `SOURCE.md` の文面を固定していないか、`grep` で確かめる（`contracts/folder-layout.md §5`、research R7 の G2）

**Checkpoint**: US1 の検査と、ファイルの数のテスト（T004）、ルートのテストが成功する。見出しの順序のテスト（T006）は、US6 まで Red のまま

---

## Phase 4: User Story 2 - `@プロジェクト名` の中が、種類別のフォルダに分かれる (Priority: P1)

**Goal**: `Asset Type Folders` の節に、14 種の種類別フォルダと、FL6・FL7 が入る

**Independent Test**: `tests/unity-folder-layout.test.mjs`（US2 の部分）が成功する

- [x] T010 [US2] `tests/unity-folder-layout.test.mjs` に、US2 の検査を足す（Red）: `## Asset Type Folders` に、14 種のフォルダ名（`Scenes`、`Scripts`、`Prefabs`、`Animations`、`Materials`、`Physics Materials`、`Fonts`、`Textures`、`Models`、`Meshes`、`Particles`、`Audio`、`Shaders`、`Data`）が、`` `名前`: `` の形で、1 回ずつ出ること（SC-002）。FL6（`choose one`、`ask the user`）、FL7（`only when you first need it`）
- [x] T011 [US2] `plugins/ludas-harness/rules/unity/folder-layout.md` に、`## Asset Type Folders` の節を足す（Green）: `contracts/folder-layout.md §3` の本文から、英語で書く。節は、`Own and Imported Assets` のあとに置く

**Checkpoint**: US2 の検査が成功する

---

## Phase 5: User Story 3 - `Scripts` 以下が、`Core` と `Presentation` に分かれる (Priority: P2)

**Goal**: `Scripts` の節に、FL8〜FL11 が入る

**Independent Test**: `tests/unity-folder-layout.test.mjs`（US3 の部分）が成功する

- [x] T012 [US3] `tests/unity-folder-layout.test.mjs` に、US3 の検査を足す（Red）: `## Scripts` に FL8（`Core`、`Presentation`、`noEngineReferences`）、FL9（`may reference`、`must not reference`）、FL10（`by feature`、`child folder`）、FL11（`Do not number`、`digit`）
- [x] T013 [US3] `plugins/ludas-harness/rules/unity/folder-layout.md` に、`## Scripts` の節を足す（Green）: `contracts/folder-layout.md §3` の本文から、英語で書く。節は、`Asset Type Folders` のあとに置く

**Checkpoint**: US3 の検査が成功する

---

## Phase 6: User Story 4 - 機能名のフォルダが、判断基準で決まる (Priority: P2)

**Goal**: `Feature Folders` の節に、FL12・FL13 と、例のフォルダ構成が入る

**Independent Test**: `tests/unity-folder-layout.test.mjs`（US4 の部分）が成功する

- [x] T014 [US4] `tests/unity-folder-layout.test.mjs` に、US4 の検査を足す（Red）: `## Feature Folders` に FL12（`what the code changes`、`UI/`、`Manager`、`disappear`）と FL13（`Replace`、`common to every game`）。例のフォルダ構成（`Core` と `Presentation` の下に、`Player`、`Enemy`、`Background`、`UI`、`Manager`）が、コードブロックにあること。受け入れ条件の 3 例（ジャンプの入力 → `Player`、距離の表示 → `UI/`、設定の保存 → `Manager`）が、規則の文面の中の対応する記述（`jump input`、`distance display`、`saving settings`）で確かめられること。分類の結果そのものは、文面の語では確かめきれないので、レビューで確かめる（quickstart §7）
- [x] T015 [US4] `plugins/ludas-harness/rules/unity/folder-layout.md` に、`## Feature Folders` の節を足す（Green）: `contracts/folder-layout.md §3` の本文から、英語で書く。フォルダ構成の例は、コードブロックで囲む。節は、`Scripts` のあとに置く

**Checkpoint**: US4 の検査が成功する

---

## Phase 7: User Story 5 - 画面（Scene）ごとのフォルダに、番号がつく (Priority: P3)

**Goal**: `Screens` の節に、FL14〜FL16 が入る

**Independent Test**: `tests/unity-folder-layout.test.mjs`（US5 の部分）が成功する

- [x] T016 [US5] `tests/unity-folder-layout.test.mjs` に、US5 の検査を足す（Red）: `## Screens` に FL14（`Scenes/<buildIndex>_<Name>/`、`buildIndex`）、FL15（`Prefabs/3_InGame/`、`Scripts` と `Scenes` を分けない旨）、FL16（`100_Common`）。`Scripts` の節の「番号をつけない」と、矛盾しないこと（`Scripts` を分けない対象に挙げていること）
- [x] T017 [US5] `plugins/ludas-harness/rules/unity/folder-layout.md` に、`## Screens` の節を足す（Green）: `contracts/folder-layout.md §3` の本文から、英語で書く。節は、`Feature Folders` のあとに置く

**Checkpoint**: US5 の検査が成功する

---

## Phase 8: User Story 6 - 公式の要約と、新しい規則が、矛盾しない (Priority: P2)

**Goal**: `Namespaces` の節に、FL17〜FL19 が入る。公式の要約は、変わっていない。見出しの順序のテスト（T006）が成功する

**Independent Test**: `tests/unity-folder-layout.test.mjs` がすべて成功する。`tests/summaries-unchanged.test.mjs` が成功する

- [x] T018 [US6] `tests/unity-folder-layout.test.mjs` に、US6 の検査を足す（Red）: `## Namespaces` に FL17（`MyGame.Core.Player`、`without the`）、FL18（`unity/unity-style.md`）、FL19（`takes precedence over the official`、`reverse domain`）
- [x] T019 [US6] `plugins/ludas-harness/rules/unity/folder-layout.md` に、`## Namespaces` の節を足す（Green）: `contracts/folder-layout.md §3` の本文から、英語で書く。節は、最後に置く。優先の 1 行は、最後の文
- [x] T020 [US6] `research.md` R1 の E1 に、`spec.md` の Clarifications の判断があることを確かめる。T008〜T019 で書いた英語の規則を、Unity ルートに届く 3 つの要約（`unity/unity-style.md`、`csharp/ms-coding-conventions.md`、`csharp/ms-identifier-names.md`）と、`common/coding-style.md`、`csharp/coding-style.md` に突き合わせ、新しい食い違いが無いか確かめる。見つけたら、決める前に、ユーザーに報告する
- [x] T021 [US6] `node --test tests/summaries-unchanged.test.mjs` を実行し、公式規約の要約 7 ファイルと、既存の 6 つの `coding-style.md`（機能 004 の本文）が、変わっていないことを確かめる。優先の 1 行が、1 か所だけであることを確かめる（T006 の検査）

**Checkpoint**: `tests/unity-folder-layout.test.mjs` がすべて成功し、見出しの順序のテストも成功する

---

## Phase 9: Polish & Cross-Cutting（日本語訳、版、README）

**Purpose**: 訳と版と README を追従させ、検証する

- [x] T022 `tests/manifest.test.mjs` を直す（Red）: プラグインの版が 0.6.0 であること、README が 0.6.0 での Unity ルートのフォルダ構成の規則を伝えること（`0.6.0`、`006` を含み、`ECC` を含まない）
- [x] T023 [P] `docs/rules-ja/unity/folder-layout.md` を新規作成する: 英語の構造に合わせて訳す（見出し、箇条書き、コードブロックの数を、英語と合わせる）。先頭の注記（読み込み条件）は、`` `Assets/**` `` にする。コード、識別子、フォルダ名は、原文のまま
- [x] T024 変更した訳をスタンプする: `node tools/rules-ja.mjs stamp unity/folder-layout.md`。`node tools/rules-ja.mjs check` が「すべて最新です（14ファイル）」と報告することを確かめる
- [x] T025 [P] `plugins/ludas-harness/.claude-plugin/plugin.json` の版を `0.6.0` に上げる
- [x] T026 [P] `README.md` に、0.6.0 の段落を足す（Unity ルートのフォルダ構成の規則を足したこと。制作物と取り込んだものの分け方、種類別フォルダ、`Scripts` の構成、画面ごとの番号、名前空間）。仕様の一覧に「006: Unity ルートのフォルダ構成の規則」を足す。ECC の語は書かない
- [x] T027 `quickstart.md` の手順をすべて実行する（`claude plugin validate --strict plugins/ludas-harness` を含む）。さらに、`git diff --stat develop -- plugins/ludas-harness/config plugins/ludas-harness/scripts plugins/ludas-harness/skills tools specs/001-game-dev-harness specs/002-official-style-rules specs/003-drop-ecc-adopt-okf specs/004-add-own-coding-rules specs/005-import-legacy-rules` と、公式の要約 7 件の差分が、空であることを確かめる
- [x] T028 `plugins/`、`docs/rules-ja/`、`README.md` に、ECC を名指しする記述が無いことを確かめる（`tests/ecc-free.test.mjs`）
- [x] T029 `/speckit-converge` を実行し、仕様書・計画・タスクと実装の差を確かめる。追記があれば、実装に戻る
- [x] T030 `superpowers:requesting-code-review` で、`origin/develop` との差分のレビューを依頼し、重要な指摘を直す。最後に `npm test` を実行する

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 → US3 → US4 → US5 → US6 → Phase 9。US は、すべて `rules/unity/folder-layout.md` と `tests/unity-folder-layout.test.mjs` を触るので、順に進める。
- T004、T005 は、別のファイルなので、T003 のあと、並列に実行できる。T006 は T003 の `FOLDER_LAYOUT_HEADINGS` を使う。
- T009 は、`rules/index.md` と `SOURCE.md` を直すので、T008（ファイルの作成）のあと。
- 訳（T023）は、英語の規則が確定したあと（T019、T020 のあと）。T020 の確認で英語が変わったら、訳も直す。T025、T026 は、T022（Red）のあと。

## Implementation Strategy

- MVP は、US1（制作物と取り込んだものの分け方）と US2（種類別フォルダ）。この 2 つで、「どこに置くか」の確認の多くが減る。
- 各ストーリーは、Red（失敗を確かめる）→ Green → `npm test` の順。失敗の理由が、規則の不足だけであることを確かめてから、実装する。
- 規則は、公式の要約（`unity-style.md` ほか）を変えない。食い違いを見つけたら、規則を書く前に、ユーザーへ報告する。
