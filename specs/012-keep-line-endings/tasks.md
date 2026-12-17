# Tasks: 既存のファイルの改行コードと BOM を変えない規則

**Input**: `specs/012-keep-line-endings/` の plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**Tests**: 憲法 III（テストファースト）により、各ブロックは、失敗するテスト（Red）を先に書き、失敗を確かめてから、rules と訳（Green）を書く。

**Organization**: ユーザーストーリーごとにまとめる。US1 → US2 → US3 の順に、「Existing Files」の節を育てる。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しない（並行できる）
- 改行は CRLF を保つ（Node で直すときは、LF にして直し、CRLF で書き戻す。新しいファイルは、`sed -i 's/\r*$/\r/'` でそろえ、`file` で確かめる）。この機能は、改行コードを変えない規則を足すので、`Write` で既存のファイルを上書きしない（`Edit` か、`ed.mjs` を使う）

## Phase 1: Setup

- [x] T001 `GLOSSARY.md` に、**既存のファイルの形**（すでにあるファイルの改行コードと BOM。変更の前後で変えない）を足す。実装の詳細（道具の名前など）は書かない。日本語の表記規則（`japanese-writing.md`）に従う。既存の用語の並びと書式に合わせる。

## Phase 2: Foundational（既存テストの期待値を、新しい節に合わせる）

- [x] T002 既存テストの期待値を、「Existing Files」の節を足す前提に直す（Red）: `tests/okf-helpers.mjs` の `CODING_STYLE_HEADINGS` の `common/coding-style.md` の末尾に `Existing Files` を足す。`tests/added-rules-common.test.mjs` と `tests/imported-rules-common.test.mjs` の `description` の完全一致を、data-model §2 の新しい値（`..., local variables, and existing files.`）にする。`npm test` を実行し、この 3 か所で失敗することを確かめる。

## Phase 3: User Story 1 - 既存のファイルを直しても、改行コードと BOM が変わらない (Priority: P1) 🎯 MVP

**Goal**: 既存のファイルの改行コードと BOM を変えない規則が、すべてのルートに届く `common` に、理由と手段ごとの違いつきで書かれている。

**Independent Test**: `common/coding-style.md` の末尾に「Existing Files」があり、規則、理由（Perforce、`p4 diff -ds`）、手段ごとの違い（`Edit`、`sed -i`、`Write`）、新しいファイルは対象外、の語がある。

- [x] T003 [US1] `tests/keep-line-endings.test.mjs`（新規）に、US1 のテストを足す（Red）。`tests/okf-helpers.mjs` の `sectionOf` を使う。(a) 「Existing Files」が、「Separator Format」の直後にある（EL1。最後の節であることは見張らない。後の機能が節を後ろに足しても、壊れないようにする）。(b) 節に、`CRLF`、`LF`、`BOM`、「変えない」にあたる語（`Keep`、`Do not change`、`do not drop`）がある（EL2）。(c) 理由: `Perforce`、`p4 diff -ds`、`whole file`（EL3）。(d) 手段: `Edit`、`sed -i`、`Write`、`drops the BOM`（EL4）。(e) 新しいファイルは対象外（`new file`、`not covered`）で、BOM は言語ごとの規則に従う（EL7）。(f) `description` の末尾が `and existing files.`。(g) `index.md` の common の説明文が `description` と同じ。失敗することを確かめる。
- [x] T004 [US1] `plugins/ludas-harness/rules/common/coding-style.md` の末尾に、contracts の英語の本文から、見出し、導入、EL2、EL3、EL4、EL7 の項目を足す（EL5、EL6 は US2）。`description` を data-model §2 の値にする。`rules/index.md` の common の説明文を同じにする。T002 と T003 を通す。`npm test` が壊れていないことを確かめる。ファイルは、`Edit` か `ed.mjs` で直し、CRLF のまま保つ（`file` で確かめる）。

## Phase 4: User Story 2 - スクリプトでしか書き換えられないとき、確認し、書き換えたあとで検出する (Priority: P1)

**Goal**: 事前の確認と、事後の検出（bash のコード例と結果の読み方）が、同じ節に書かれている。

**Independent Test**: 節に、「ask the user」と「before」、`wc -c` と `tr -d '\r'` の bash のコードブロック、結果の読み方（0 なら LF になっている）がある。

- [x] T005 [US2] `tests/keep-line-endings.test.mjs` に、US2 のテストを足す（Red）: (a) 節に、`only a script`、`ask the user`、`before you start`（EL5）。(b) 節に、`bash` のコードブロックが 1 つあり、`wc -c` と `tr -d '\r'` を含む（EL6）。(c) コードブロックのあとに、結果の読み方（`result of 0`、`became LF`、`Restore the CRLF`）がある（EL6）。(d) 箇条書きの順: 確認、検出の導入、読み方、新しいファイルの順（契約の順）。失敗することを確かめる。
- [x] T006 [US2] `rules/common/coding-style.md` の「Existing Files」に、contracts の EL5（確認）、EL6（検出の導入、コードブロック、読み方）を、EL4 と EL7 のあいだに足す。T005 を通す。`npm test` が壊れていないことを確かめる。

## Phase 5: User Story 3 - 利用者が、日本語訳でも、同じ規則を読める (Priority: P2)

**Goal**: 日本語訳が、英語と同じ内容で、構造もそろっている。

**Independent Test**: `node tools/rules-ja.mjs check` が「すべて最新です（15ファイル）」を示す。訳の節の見出し、箇条書き、コードブロックの数が、英語と同じ。

- [x] T007 [US3] `tests/keep-line-endings.test.mjs` に、US3 のテストを足す（Red）: (a) `rules-ja/common/coding-style.md` の末尾に、節「既存のファイル」がある（「Separator Format」の訳の次）。(b) コードブロックが、英語と同じ（バイト列が同じ）。(c) 訳に、`Perforce`、`p4 diff -ds`、`Edit`、`sed -i`、`Write`、`BOM`、`CRLF` がある。失敗することを確かめる。
- [x] T008 [US3] `rules-ja/common/coding-style.md` の末尾に、contracts の日本語訳の本文を足す。`node tools/rules-ja.mjs stamp common/coding-style.md` でハッシュを更新し、`check` が「すべて最新です」を示すことを確かめる。T007 と、訳の構造のテストを通す。日本語の表記規則（長音、半角スペース）を、足した行で確かめる。

## Phase 6: Polish & 版（FR-009〜FR-014）

- [x] T009 `tests/manifest.test.mjs` の期待値を、0.12.0 にする（Red）: 版 `0.12.0`、README に 0.12.0 の段落（`0.12.0` で、`common` の `coding-style.md` に、既存のファイルの改行コードと BOM を変えない規則を足した旨、機能 012）がある。`CHANGELOG.md` に `## 0.12.0` がある。失敗することを確かめる。
- [x] T010 `plugins/ludas-harness/.claude-plugin/plugin.json` の版を 0.12.0 にする。`README.md`（「### 再実行したとき」の前に、0.12.0 の段落）と `CHANGELOG.md`（`## 0.11.0` の上に、`## 0.12.0` の項目）を足す。文は、機能 010、011 の書き方に合わせる（何が変わったか、どのルートに届くか、日本語訳も直したこと）。T009 を通す。
- [x] T011 全体の確認（quickstart.md の 1〜10）: `npm test` が全件成功（`scripts/` と `skills/` を変えないので、setup、更新の確認、止める設定の結果が変わらないこと〔FR-014〕は、既存のテストで足りる）。`config/routes.json` の全ルートの `ruleSets` に `common` があり、規則がどのルートの導入先にも届く（FR-006、SC-003）。`node tools/rules-ja.mjs check` が最新。`claude plugin validate --strict plugins/ludas-harness` が成功。ECC の言及が 0 件。`SOURCE.md`、公式規約の要約、`routes.json`、`scripts/`、`skills/`、過去の仕様（001〜011）の `git diff` が空。追加した行に、日本語の表記規則の違反がない。変えたファイルが CRLF のままである（`file` で確かめる）。

## Phase 7: コードレビューの指摘（Important 2、Minor 5）

- [x] T012 レビューの Important を直す。spec（FR-003、FR-005、FR-007）、契約、data-model、research を先に直し、テストを先に直してから（Red）、英語と日本語訳の規則を直す（Green）: (1) 検出を、書き換えの前後で CR の数を比べる形にし、部分的な変換も見つける。改行が混ざったファイルは、そろえない、と 1 文足す。(2) BOM を確かめる 1 行（`head -c 3 | od`）を足し、読み方に `ef bb bf` を書く。
- [x] T013 レビューの Minor を直す: (3) `sed -i` は Git Bash と限定する。(4) `Edit`、`Write` を実機で確かめた。`Edit` は CRLF と BOM を保ち、`Write` は CRLF を LF に変えたが BOM は残したので、「BOM も落とすことがある」にした。(5) `p4 diff -ds` は、「ファイル全体を変更として報告する」にした。(6) コード例に `file=path/to/file` を足した。(7) 検出の例を、実際に bash で動かすテストを足した（bash が使えない環境では飛ばす）。README と CHANGELOG.md の文も、前後で比べる書き方に直した。

## Dependencies & Order

- T001 → T002 → T003 → T004（US1）→ T005 → T006（US2）→ T007 → T008（US3）→ T009 → T010 → T011。
- US2 は、US1 の節に足す。US3 は、英語の本文が決まってから訳す。[P] は付けない（同じファイルを順に育てる）。

## Implementation Strategy

- MVP は US1（T001〜T004）。ここで、規則と理由と手段の違いが、すべてのルートに届く。
- 各ブロックで、Red を確かめてから Green に進み、`npm test` を全件通してから、次のブロックに進む。
