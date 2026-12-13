---

description: "旧 rules の取り込みの、実装タスク"
---

# Tasks: 旧 rules の取り込み

**Input**: Design documents from `/specs/005-import-legacy-rules/`

**Prerequisites**: plan.md、spec.md、research.md、data-model.md、contracts/rules-additions.md、quickstart.md

**Tests**: 必須。憲法の原則 III（テストファースト）に従い、各ストーリーで、テストを先に書いて失敗させ（Red）、そのあとで実装する（Green）。実装は、`superpowers:test-driven-development` で行う（`speckit-implement` は使わない）。

**Organization**: タスクは、ユーザーストーリーごとにまとめる。順は US1 → US2 → US3 → US4 → US5 → US6。US1 と US2 は、同じファイル（`common/coding-style.md`）を触るので、順に進める。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しないので、並列に実行できる
- **[Story]**: 属するユーザーストーリー（US1〜US6）
- 追加する項目の ID（CM、LA、CP、CS、UE）と、置き場所、節の見出し、検査の語は、`data-model.md §1` を正とする（ここに写さない）。ID は、仕様書の優先度（P1〜P3）と別

## Path Conventions

- rules: `plugins/ludas-harness/rules/`
- 日本語訳: `docs/rules-ja/`
- テスト: `tests/`（`node --test`、標準モジュールのみ）
- 道具: `tools/rules-ja.mjs`（変えない）
- 規則の文面は英語。食い違いの決定は、`research.md` R1 と `spec.md` の Clarifications を正とする。例に、名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使わない
- 旧 rules の本文は、ルート直下の `rules/`（未追跡。変えない、コミットしない）から読む。バックスラッシュ（`\_` など）は、取り込むときに直す

## 決まった判断

- E1〜E7 と F1 は、ユーザーが決めた（research R1、spec の Clarifications）。実装中に、新しい食い違い（旧 rules と、Epic など公式規約の要約）を見つけたら、決める前にユーザーへ報告する（FR-007）。Unreal は Epic を全面採用する。
- 優先の 1 行（`this rule takes precedence over the official guideline`）を書く規則は、3 つの規則、4 か所: 日本語のコメント（共通）、`{}` の初期化（C++）、`protected`（C++ と C# の 2 か所）。

---

## Phase 1: Setup

**Purpose**: 変更前の状態を確かめる

- [x] T001 ブランチ `feature/import-legacy-rules` にいることと、作業ツリーに `specs/005-import-legacy-rules/` と、ルート直下の `rules/`（未追跡）以外の変更が無いことを確かめる（`git status`）
- [x] T002 変更前の基準を記録する: リポジトリのルートで `npm test`（420 テストが成功）と `node tools/rules-ja.mjs check`（13 ファイルが最新）を実行する

---

## Phase 2: Foundational（Red を作る前提）

**Purpose**: すべてのストーリーが使うテストの前提を直す。ここで、見出しのテストが Red になる

- [x] T003 `tests/okf-helpers.mjs` を直す: `CODING_STYLE_HEADINGS` を、新しい見出しを含む一覧に直す（common、cpp、csharp、unreal。`contracts/rules-additions.md §3`）。`ADDED_ITEMS_005` を、`data-model.md §1` の ID・置き場所・見出し・検査の語どおりに書き、export する。`rules-ja check` は 13 のまま
- [x] T004 [P] `tests/imported-rules-prefix.test.mjs` を新規作成: 6 つの `coding-style.md`（common、cpp、csharp、go、rust、unreal）と、4 つの訳に、名前の接頭辞（`arg`、`r_`、`p_`、`m_` に大文字が続く形）を使った例が無いこと（SC-008）。検査の関数を export し、接頭辞を含む文字列では検知し、含まない文字列では検知しないことを、自己検査のテストで確かめる（検知しない実装なら、先に失敗する。Red）。実ファイルへの検査は、ガードなので、最初から成功する
- [x] T005 [P] `tests/summaries-unchanged.test.mjs` を直す: 固定する対象に、`rust/coding-style.md` を足す（Rust の規則は、この機能で変えない。FR-009）。さらに、機能 004 完了時点の、common・cpp・csharp・unreal の `coding-style.md` の本文（フロントマターを除く、LF にそろえた全文）について、「先頭の N 文字（N は 004 時点の長さ）の SHA-256 が、004 時点の値と同じ」ことを検査する（新しい節は、そのあとに足されるので、先頭が変わらないことで、既存の節の不変を守る。FR-009）。ハッシュと長さは、`git show develop:<path>` から求めて、テストに書く。LF にそろえた SHA-256 を使う

**Checkpoint**: `npm test` の失敗は、`coding-style-trim.test.mjs` の見出しの検査（common、cpp、csharp、unreal）だけ。ほかは成功のまま

---

## Phase 3: User Story 1 - コメントの規則が、全ルートに届く (Priority: P1)

**Goal**: 共通の規則に、コメントの 6 項目（CM1〜CM6）が、英語で入る

**Independent Test**: `tests/imported-rules-common.test.mjs`（コメントの部分）が成功する

- [x] T006 [US1] `tests/imported-rules-common.test.mjs` を新規作成（Red）: `common/coding-style.md` について、CM1〜CM6 の節 `## Comments` があり、検査の語がすべて入っていること。`bool` の true / false の両方の意味の規則、変更の経緯・コメントアウトしたコード・理由の無いチケット番号を残さない規則、日本語のコメントの規則（全角と半角の間の半角スペース、`-er`・`-or`・`-ar` の長音符）と、優先の 1 行があること。宣言のコメントが、関数・型・メンバーだけを対象にし、ローカル変数・引数・列挙子を対象外とすること（spec の Clarifications）。`node --test` で失敗を確かめる
- [x] T007 [US1] `plugins/ludas-harness/rules/common/coding-style.md` に、`## Comments` の節を足す（Green）: CM1〜CM6 を、旧 rules（`rules/common/code-comments.md`）から、英語で書く。例は、接頭辞なしの名前にする。`description` を、`contracts/rules-additions.md §1` のとおりに直し、`rules/index.md` の同じ行を直す

**Checkpoint**: コメントの検査が成功する。US1 だけで、全ルートに届く

---

## Phase 4: User Story 2 - 並び順とローカル変数の規則が届く (Priority: P1)

**Goal**: 共通の規則に、インクルード / using の順序、宣言順、ローカル変数（LA1〜LA3）が入る

**Independent Test**: `tests/imported-rules-common.test.mjs`（並び順の部分）が成功する

- [x] T008 [US2] `tests/imported-rules-common.test.mjs` に、並び順の検査を足す（Red）: `## Import Order`（アルファベット順）、`## Declaration Order`（抽象度の降順、対の隣接、新しいメンバーは原則が示す位置に入れる、グループを跨がない、グループの定義は言語の規則に任せる）、`## Local Variables`（1 回しか使わない変数を作らず、Unreal Engine を除くと書く。`unreal/coding-style.md` を指す）。`node --test` で失敗を確かめる
- [x] T009 [US2] `plugins/ludas-harness/rules/common/coding-style.md` に、`## Import Order`、`## Declaration Order`、`## Local Variables` の節を足す（Green）: 旧 rules（`rules/common/code-layout.md`）から、英語で書く。グループの定義（C++ のアクセス区分）は、共通に書かない

**Checkpoint**: 共通の規則の検査がすべて成功する

---

## Phase 5: User Story 3 - C++ と C# の書き方の規則が届く (Priority: P1)

**Goal**: C++ に CP1〜CP6、C# に CS1・CS2 が入る

**Independent Test**: `tests/imported-rules-lang.test.mjs` が成功する

- [x] T010 [US3] `tests/imported-rules-lang.test.mjs` を新規作成（Red）: `cpp/coding-style.md` に、`## Initialization`（`{}`、`=`、`()` と、優先の 1 行。`int hitPoint = 100;` は可、`int hitPoint{100};` は不可）、`## Enumerations`（`MAX`）、`## Parameter Passing`（値型は `const T` の値渡し、それ以外は `const T&`、変更するなら `T&`、宣言と定義で `const` をそろえる、ムーブする引数は例外）、`## Includes`（自ファイルのヘッダーが先、浅い順、同じ階層はアルファベット順、`../` は絶対パスのあと）、`## Class Layout`（公開関数 → 公開変数 → 非公開関数 → 非公開変数、アクセス修飾子を書き直す、`protected` を原則使わないことと理由、優先の 1 行）、`## Feature Groups`（`//--- name ---`）があること。`csharp/coding-style.md` に、`## Using Directives` と `## Protected Members`（優先の 1 行を含む）があること。`description` が契約のとおりであること。節の見出しの順序が `contracts/rules-additions.md §3` のとおりであること。`node --test` で失敗を確かめる
- [x] T011 [US3] `plugins/ludas-harness/rules/cpp/coding-style.md` に、CP1〜CP6 の節を足す（Green）: 旧 rules（`rules/cpp/coding-style.md`）から、英語で書く。例は、接頭辞なしの名前にする。`description` と `rules/index.md` の行を直す
- [x] T012 [US3] `plugins/ludas-harness/rules/csharp/coding-style.md` に、CS1・CS2 の節を足す（Green）。CS1 は、共通の `Import Order` を `using` に適用する 1 行にする。`description` と `rules/index.md` の行を直す

**Checkpoint**: C++ と C# の検査が成功する。機能 004 の `Parameters` の節は、変わっていない

---

## Phase 6: User Story 4 - Unreal Engine 固有の規則が届く (Priority: P2)

**Goal**: Unreal の規則に、UE1〜UE7 が入る

**Independent Test**: `tests/imported-rules-unreal.test.mjs` が成功する

- [x] T013 [US4] `tests/imported-rules-unreal.test.mjs` を新規作成（Red）: `unreal/coding-style.md` に、`## Memory Management`、`## Containers and Strings`、`## Headers`（`generated.h` が最後のインクルード。アルファベット順より優先）、`## Object Creation`、`## Parameters`（`UObject` はポインタで渡し、変更しないときは `const` のポインタ）、`## Integer Types`、`## Local Variables`（Epic に従い、`const` の中間変数を許す）があること。機能 004 の 3 つの節（`Checking Builds`、`Algorithms`、`Comments`）が、先頭に、そのままあること。`description` が契約のとおりであること。`node --test` で失敗を確かめる
- [x] T014 [US4] `plugins/ludas-harness/rules/unreal/coding-style.md` に、UE1〜UE7 の節を足す（Green）: 旧 rules（`rules/unreal/coding-style.md`）から、英語で書く。`TEXT()` は足さない。`description` と `rules/index.md` の行を直す

**Checkpoint**: Unreal の検査が成功する。Unreal 以外のルートの導入計画に、変更は無い（ファイルの集合は同じ）

---

## Phase 7: User Story 5 - 食い違いを、決めた形で書く (Priority: P1)

**Goal**: 優先の 1 行と、公式規約の要約の不変が、確かめられる

**Independent Test**: `summaries-unchanged.test.mjs` と、優先の 1 行の検査が成功する

- [x] T015 [US5] `research.md` R1 の E1〜E7 と F1 のすべてに、`spec.md` の Clarifications の判断があることを確かめる。T007〜T014 で書いた英語の規則を、7 つの要約と突き合わせ、新しい食い違いが無いか確かめる。機能 004 の規則（制御構文の波括弧、`default`、`Parameters` など）と、重ねて書いていないかも確かめる。見つけたら、実装を止めて、ユーザーに報告し、決めてもらう（FR-007）。決まったら、Clarifications と research R1 に記録する
- [x] T016 [US5] `node --test tests/summaries-unchanged.test.mjs` を実行し、公式規約の要約 7 ファイルと、Go・Rust の `coding-style.md` が、変わっていないことを確かめる。優先の 1 行が、3 つの規則（日本語のコメント、`{}` の初期化、`protected` の C++ と C#）のすべてにあることを、T006・T010 のテストが確かめていることを確認する

---

## Phase 8: User Story 6 - 日本語訳と、版と、README が追従する (Priority: P3)

**Goal**: 訳が最新で、版が 0.5.0 で、README に追記される

**Independent Test**: `rules-ja check` が「すべて最新（13ファイル）」。`npm test` がすべて成功する

- [x] T017 [US6] `tests/manifest.test.mjs` を直す（Red）: プラグインの版が 0.5.0 であること、README が 0.5.0 での旧 rules の取り込みを伝えること（`0.5.0`、`005` を含み、`ECC` を含まない）
- [x] T018 [P] [US6] `docs/rules-ja/common/coding-style.md`、`docs/rules-ja/cpp/coding-style.md`、`docs/rules-ja/csharp/coding-style.md`、`docs/rules-ja/unreal/coding-style.md` に、足した節の訳を足す。英語と、見出し・箇条書き・コードブロックの数を合わせる。既存の訳の本文は変えない
- [x] T019 [US6] 変更した 4 ファイルをスタンプする: `node tools/rules-ja.mjs stamp common/coding-style.md`（`cpp`、`csharp`、`unreal` も）。`node tools/rules-ja.mjs check` が「すべて最新です（13ファイル）」と報告することを確かめる
- [x] T020 [P] [US6] `plugins/ludas-harness/.claude-plugin/plugin.json` の版を `0.5.0` に上げる
- [x] T021 [P] [US6] `README.md` に、0.5.0 の段落を足す（旧 rules の規則を取り込んだこと。コメント、並び順、C++・C#・Unreal の書き方）。仕様の一覧に「005: 旧 rules の取り込み」を足す。ECC の語は書かない

**Checkpoint**: `npm test` がすべて成功し、訳が最新

---

## Phase 9: Polish & Cross-Cutting

- [x] T022 `quickstart.md` の手順をすべて実行する（`claude plugin validate --strict plugins/ludas-harness` を含む）。さらに、`git diff --stat develop -- plugins/ludas-harness/config/routes.json plugins/ludas-harness/scripts tools specs/001-game-dev-harness specs/002-official-style-rules specs/003-drop-ecc-adopt-okf specs/004-add-own-coding-rules` が空であることを確かめる（FR-014、FR-015）
- [x] T023 `plugins/`、`docs/rules-ja/`、`README.md` に、ECC を名指しする記述が無いことを確かめる（`tests/ecc-free.test.mjs`）
- [ ] T024 `/speckit-converge` を実行し、仕様書・計画・タスクと実装の差を確かめる。追記があれば、実装に戻る
- [ ] T025 `superpowers:requesting-code-review` で、`origin/develop` との差分のレビューを依頼し、重要な指摘を直す。最後に `npm test` を実行する

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2（同じファイル）→ US3 → US4 → US5 → US6 → Polish。
- T011 と T012 は、どちらも `rules/index.md` を直すので、並列にしない（順に進める）。US4 の T013（テストを書く）は、US3 と別のファイルなので、並列に始められるが、T014 は `index.md` を直すので、T012 のあとに行う。
- 訳（T018）は、英語の規則が確定したあと。T015 の食い違いの確認で、英語が変わったら、訳も直す。

## Implementation Strategy

- MVP は、US1（コメント）と US2（並び順）。共通の規則だけで、全ルートに届く。
- 各ストーリーは、Red（失敗を確かめる）→ Green → `npm test` の順。失敗の理由が、規則の不足だけであることを確かめてから、実装する。

---

## Phase 10: Convergence

- [x] T026 `cpp/coding-style.md` の `## Class Layout` から、「変更しない関数は `const` メンバー関数にする」の箇条書きを削除する。`docs/rules-ja/cpp/coding-style.md` の同じ箇条書きも削除し、`node tools/rules-ja.mjs stamp cpp/coding-style.md` を実行する。先に `tests/imported-rules-lang.test.mjs` に、C++ の規則に `const` メンバー関数の規則が無いことを確かめる検査を足し、失敗を確かめる（Red）。FR-006 と Assumptions のとおり、Epic の「Mark methods const」と重なる項目は取り込まない per FR-006 (contradicts)
- [x] T027 `unreal/coding-style.md` の `## Memory Management` の最初の箇条書きから、存在しない `cpp/coding-style.md` のスマートポインタの規則への言及を外し、C++ Core Guidelines の要約だけを指すように直す。`docs/rules-ja/unreal/coding-style.md` の訳も直し、スタンプする。先にテストで、この箇条書きが `cpp/coding-style.md` を参照しないことを確かめ、失敗を確かめる（Red） per UE1 (partial)

