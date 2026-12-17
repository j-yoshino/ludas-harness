# Tasks: 区切りコメントの形式 `//---< 名前 >---`

**Input**: `specs/014-separator-comment-format/` の plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**Tests**: 憲法 III（テストファースト）により、各ブロックは、失敗するテスト（Red）を先に書き、失敗を確かめてから、rules と訳（Green）を直す。

**Organization**: ユーザーストーリーごとにまとめる。US1 → US2 → US3 → US4 の順に、`common` の「Separator Format」と `cpp` の「Feature Groups」を直す。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しない（並行できる）
- 改行は CRLF を保つ（Node で直すときは、LF にして直し、CRLF で書き戻す。新しいファイルは、`sed -i 's/\r*$/\r/'` でそろえ、`file` で確かめる）。既存のファイルを `Write` で上書きしない（`Edit` か、`ed.mjs` を使う）。`ed.mjs` などのスクリプトで直したあとは、壊れた文字列（`(m) => m` など）がないことを、`git diff` で確かめる

## Phase 1: Setup

- [ ] T001 `GLOSSARY.md` に、**区切りコメント**（クラスのメンバーや関数、変数を、グループに分けるコメント。形は `//---< 名前 >---`。`<` と `>` は、コメントに書く文字である）を足す。実装の詳細は書かない。日本語の表記規則（`japanese-writing.md`）に従う。既存の用語の並びと書式に合わせる。

## Phase 2: Foundational（既存テストの期待値を、新しい形に合わせる）

- [ ] T002 `tests/imported-rules-common.test.mjs` の「区切りコメントの形式は、全言語で //--- 名前 --- である」の期待値を、`common` の「Separator Format」に `//---< Screen >---` と `every language` があること、`<name>` がないことに直す（Red）。`npm test` を実行し、この 1 件が失敗することを確かめる。

## Phase 3: User Story 1 - 区切りコメントの形式が、決まった形で rules に書かれている (Priority: P1) 🎯 MVP

**Goal**: `common` の「Separator Format」と、`cpp` の「Feature Groups」が、`//---< Screen >---` の形になっている。

**Independent Test**: 2 つの節の本文と例のコードが、新しい形で、古い形（`//--- <name> ---`）が残っていない。

- [ ] T003 [US1] `tests/separator-comment-format.test.mjs`（新規）に、US1 のテストを足す（Red）。`tests/okf-helpers.mjs` の `sectionOf` を使う。(a) `common` の「Separator Format」に、`//---< Screen >---`、`every language`、`Write \`<\` and \`>\` as they are`、`only the name`（SF1）。(b) 同じ節に、置き換えの記号 `<name>` がない（SF1）。(c) `cpp` の「Feature Groups」に、`//---< Screen >---` と `Separator Format` への言及があり、`<name>` がない（SF4）。(d) 同じ節に、`three hyphens after \`//\` and three after \`>\``（SF5）。(e) 例のコード（`cpp` のコードブロック）に、`//---< Screen >---` と `//---< Inventory >---` があり、`//--- ` の古い形がない（SF6）。失敗することを確かめる。
- [ ] T004 [US1] `plugins/ludas-harness/rules/common/coding-style.md` の「Separator Format」の 1〜2 つ目の行（形の例と、置き換え、ハイフンと半角スペースの規則）と、`plugins/ludas-harness/rules/cpp/coding-style.md` の「Feature Groups」の 1 つ目の行、ハイフンの行（common に従うと指す）、例のコード 2 行を、contracts の英語の本文に直す。T002 と T003 を通す。`npm test` が壊れていないことを確かめる。ファイルは、`Edit` か `ed.mjs` で直し、CRLF のまま保つ（`file` で確かめる）。

## Phase 4: User Story 2 - この形式を取り入れる理由が分かる (Priority: P1)

**Goal**: 理由（見分けやすさだけ）が、「Separator Format」の 1 行に書かれている。検索のしやすさは書かない。

**Independent Test**: 「Separator Format」に、`ruled line comment`、`//------` がある。

- [ ] T005 [US2] `tests/separator-comment-format.test.mjs` に、US2 のテストを足す（Red）: (a) `common` の「Separator Format」の 3 つ目の行に、`where the name starts and ends`、`ruled line comment`、`//------`（SF2）。(b) 同じ節に、`search`、`grep` の語がない（検索のしやすさを書かない。SF2）。失敗することを確かめる。
- [ ] T006 [US2] `rules/common/coding-style.md` の「Separator Format」に、contracts の理由の行（3 つ目）を足す。T005 を通す。`npm test` が壊れていないことを確かめる。

## Phase 5: User Story 3 - コメントの文字と置き換えの記号が区別できる (Priority: P1)

**Goal**: 置き換えの記号を使わず、実際の例と文で形を示している。既存の古い形を書き直さない旨が、書かれている。

**Independent Test**: `rules/` に、`<name>` の形が 0 件。古い形 `//--- ` は、「書き直さない」の行の 1 件だけ。

- [ ] T007 [US3] `tests/separator-comment-format.test.mjs` に、US3 のテストを足す（Red）: (a) `common` の「Separator Format」の 4 つ目の行に、`Do not rewrite an existing separator in the old form`、`//--- Screen ---`、`Use the new form for a separator you write or change`（SF3）。(b) 「Separator Format」の箇条書きは 4 つ（SF3）。(c) `rules/` の全ファイルで、`//--- <` の形（置き換えの記号つき）が 0 件で、`//--- ` の古い形は、`common/coding-style.md` の 1 件だけ（SF6）。(d) 公式規約の要約 7 件と `rules/SOURCE.md` に、`//---<` がない（FR-008）。失敗することを確かめる。
- [ ] T008 [US3] `rules/common/coding-style.md` の「Separator Format」に、contracts の 4 つ目の行を足す。T007 を通す。`npm test` が壊れていないことを確かめる。

## Phase 6: User Story 4 - 日本語訳 (Priority: P2)

**Goal**: 日本語訳が、英語と同じ内容で、構造もそろっている。

**Independent Test**: `node tools/rules-ja.mjs check` が「すべて最新です（15 ファイル）」を示す。訳の節の箇条書きとコードブロックの数が、英語と同じ。

- [ ] T009 [US4] `tests/separator-comment-format.test.mjs` に、US4 のテストを足す（Red）: (a) `rules-ja/common/coding-style.md` の「区切りの形式」に、`//---< Screen >---`、`置き換える`、`そのまま書く`、`3 本ずつ`、`罫線`、`書き直さない` があり、箇条書きが 4 つ。(b) `rules-ja/cpp/coding-style.md` の「機能グループ」に、`//---< Screen >---`、`common/coding-style.md`（区切りの形式）のとおり、がある。ハイフンの数は書かず、`区切り線` の語がない。(c) 訳のコードブロックが、英語と同じ。(d) `rules-ja/` に、`//--- <` と、古い形（`//--- ` の `<` なし）が、「書き直さない」の行の 1 件だけ。失敗することを確かめる。
- [ ] T010 [US4] `rules-ja/common/coding-style.md` と `rules-ja/cpp/coding-style.md` に、contracts の日本語訳の本文を直す。`node tools/rules-ja.mjs stamp common/coding-style.md` と `stamp cpp/coding-style.md` でハッシュを更新し、`check` が「すべて最新です」を示すことを確かめる。T009 と、訳の構造のテストを通す。日本語の表記規則（長音、半角スペース）を、直した行で確かめる。

## Phase 7: Polish & 版（FR-010〜FR-014）

- [ ] T011 `tests/manifest.test.mjs` の期待値を、0.14.0 にする（Red）: 版 `0.14.0`、README に 0.14.0 の段落（`0.14.0` で、区切りコメントの形式、機能 014）がある。失敗することを確かめる。
- [ ] T012 `plugins/ludas-harness/.claude-plugin/plugin.json` の版を 0.14.0 にする。`README.md`（0.13.0 の段落の後に、0.14.0 の段落）と `CHANGELOG.md`（`## 0.13.0` の上に、`## 0.14.0` の項目）を足す。文は、機能 010〜013 の書き方に合わせる（何が変わったか、どのルートに届くか、理由、既存のコードは直さないこと、日本語訳も直したこと）。T011 を通す。
- [ ] T013 全体の確認（quickstart.md の 1〜11）: `npm test` が全件成功。`node tools/rules-ja.mjs check` が最新。`claude plugin validate --strict plugins/ludas-harness` が成功。ECC の言及が 0 件。`SOURCE.md`、公式規約の要約、`routes.json`、`scripts/`、`skills/`、`rules/unreal/`、過去の仕様（001〜013）の `git diff` が空。`common` は全ルートに入る（`routes.json` は変えない）。追加した行に、日本語の表記規則の違反がない。変えたファイルが CRLF のままである（`file` で確かめる）。スクリプトで直したファイルに、壊れた文字列がない（`git diff` で確かめる）。

## Dependencies & Order

- T001 → T002 → T003 → T004（US1）→ T005 → T006（US2）→ T007 → T008（US3）→ T009 → T010（US4）→ T011 → T012 → T013。
- US2、US3 は、US1 で直した「Separator Format」に足す。US4 は、英語の本文が決まってから訳す。[P] は付けない（同じファイルを順に直す）。

## Implementation Strategy

- MVP は US1（T001〜T004）。ここで、新しい形が、全言語（`common`）と C++（`cpp`）に届く。
- 各ブロックで、Red を確かめてから Green に進み、`npm test` を全件通してから、次のブロックに進む。
