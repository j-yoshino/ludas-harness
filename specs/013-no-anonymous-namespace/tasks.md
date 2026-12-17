# Tasks: 無名名前空間を使わない規則（C++）

**Input**: `specs/013-no-anonymous-namespace/` の plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**Tests**: 憲法 III（テストファースト）により、各ブロックは、失敗するテスト（Red）を先に書き、失敗を確かめてから、rules と訳（Green）を書く。

**Organization**: ユーザーストーリーごとにまとめる。US1 → US2 → US3 → US4 の順に、「File-Local Helpers」の節を育てる。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しない（並行できる）
- 改行は CRLF を保つ（Node で直すときは、LF にして直し、CRLF で書き戻す。新しいファイルは、`sed -i 's/\r*$/\r/'` でそろえ、`file` で確かめる）。既存のファイルを `Write` で上書きしない（`Edit` か、`ed.mjs` を使う）

## Phase 1: Setup

- [ ] T001 `GLOSSARY.md` に、**ユニティビルド**（複数の `.cpp` を 1 つの翻訳単位にまとめてコンパイルする方法。別のファイルの同名の補助が、同じ範囲に入って、再定義になることがある）を足す。実装の詳細（特定のツールの設定名など）は書かない。日本語の表記規則（`japanese-writing.md`）に従う。既存の用語の並びと書式に合わせる。

## Phase 2: Foundational（既存テストの期待値を、新しい節に合わせる）

- [ ] T002 既存テストの期待値を、「File-Local Helpers」の節を足す前提に直す（Red）: `tests/okf-helpers.mjs` の `CODING_STYLE_HEADINGS` の `cpp/coding-style.md` の `Includes` と `Class Layout` のあいだに `File-Local Helpers` を足す。`tests/added-rules-lang.test.mjs` と `tests/imported-rules-lang.test.mjs` の C++ の `description` の完全一致を、data-model §2 の新しい値（`..., includes, file-local helpers, and class layout.`）にする。`npm test` を実行し、この 3 か所で失敗することを確かめる。

## Phase 3: User Story 1 - 無名名前空間とファイルスコープの static を使わず、ファイル名から付けた名前空間を使う (Priority: P1) 🎯 MVP

**Goal**: `.cpp` の中だけで使う補助に、無名名前空間と `static` を使わない規則が、C++ のすべてのルートに届く `cpp` に、命名の例とコード例つきで書かれている。

**Independent Test**: `cpp/coding-style.md` の「Includes」の次に「File-Local Helpers」があり、規則（無名名前空間、`static`）、名前（`VisualLobbySceneInfo`、`Info` はプロジェクトが決める）、コード例（悪い例と良い例）がある。

- [ ] T003 [US1] `tests/no-anonymous-namespace.test.mjs`（新規）に、US1 のテストを足す（Red）。`tests/okf-helpers.mjs` の `sectionOf` を使う。(a) 「File-Local Helpers」が、「Includes」の直後にあり、その次が「Class Layout」（NS1。直前の節だけを見張る）。(b) 節に、`unnamed namespace`、`namespace { ... }`、`file-scope \`static\``、`.cpp`、`A \`static\` class member is not covered` がある（NS1）。(c) 節に、`VisualLobbySceneInfo`、`VisualLobbyScene.cpp`、`Info`、`up to the project`、`same name as the file` がある（NS2）。(d) `cpp` のコードブロックが 1 つあり、`MAX_RETRY_COUNT` が 2 回、`namespace VisualLobbySceneInfo` がある（NS4）。(e) `rules/` のほかのコードブロックに、無名名前空間（`namespace {`、または `namespace` だけの行のあとの `{`）がない（NS4）。(f) `description` が `includes, file-local helpers, and class layout.` を含み、`rules/index.md` の C++ の一覧の説明文と一致する。失敗することを確かめる。
- [ ] T004 [US1] `plugins/ludas-harness/rules/cpp/coding-style.md` の「Includes」の次に、contracts の英語の本文から、見出し、規則の 1 つ目、名前の 2 つ目、コードブロックを足す（理由と、公式規約との関係は、US2 と US3）。US1 では、規則、名前、コードブロックの順に並べ、US2 で、理由を、名前の次に差し込む。`description` を data-model §2 の値にする。`rules/index.md` の C++ の一覧の説明文を同じにする。T002 と T003 を通す。`npm test` が壊れていないことを確かめる。ファイルは、`Edit` か `ed.mjs` で直し、CRLF のまま保つ（`file` で確かめる）。

## Phase 4: User Story 2 - 規則の理由が分かる (Priority: P1)

**Goal**: ビルドを壊さないための規則であることと、その理由が、同じ節に書かれている。

**Independent Test**: 節に、ユニティビルド、再定義、あとから突然出る、名前の一意性、外部リンケージ、の理由がある。

- [ ] T005 [US2] `tests/no-anonymous-namespace.test.mjs` に、US2 のテストを足す（Red）: (a) 節に、`not a matter of taste`、`unity build`、`translation unit`、`redefinition error`（NS3）。(b) 節に、`neither of them touched`、`when the set of files`（あとから突然出る。NS3）。(c) 節に、`unique among the \`.cpp\` files of the build`、`external linkage`（NS3）。名前の箇条書きに、`add the folder or module name`（NS2）。(d) 箇条書きの順: 規則、名前、理由、（コードブロック）、SF.22、Epic（契約の順。US3 のあとで、5 つになる）。ここでは、理由が、名前の次、コードブロックの前にあること。失敗することを確かめる。
- [ ] T006 [US2] `rules/cpp/coding-style.md` の「File-Local Helpers」に、contracts の理由の箇条書きを、名前の次、コードブロックの前に足す。T005 を通す。`npm test` が壊れていないことを確かめる。

## Phase 5: User Story 3 - 公式規約との関係が分かる (Priority: P2)

**Goal**: SF.22 との食い違いと、この規則が優先すること、Epic の `Private` 名前空間との関係が、同じ節に書かれている。`SOURCE.md` と、公式規約の要約は、変えない。

**Independent Test**: 節に、`SF.22`、`does not mention unity builds`、`takes precedence`、`Private` がある。

- [ ] T007 [US3] `tests/no-anonymous-namespace.test.mjs` に、US3 のテストを足す（Red）: (a) 節の最後の 2 つの箇条書きが、SF.22（`C++ Core Guidelines SF.22`、`does not mention unity builds`、`takes precedence over the official guideline`）と、Epic（`Private`、`name made from the file name`）である（NS5、NS6）。(b) 「疑う」「怪しい」にあたる語（`doubt`、`suspicious`）がない（確かめられていない主張を避ける。research の R2）。(c) 公式規約の要約 7 件と `rules/SOURCE.md` に、`File-Local Helpers`、`VisualLobbySceneInfo` がない（FR-009）。失敗することを確かめる。
- [ ] T008 [US3] `rules/cpp/coding-style.md` の「File-Local Helpers」の最後に、contracts の SF.22 の箇条書きと、Epic の箇条書きを足す。T007 を通す。`npm test` が壊れていないことを確かめる。

## Phase 6: User Story 4 - 日本語訳 (Priority: P2)

**Goal**: 日本語訳が、英語と同じ内容で、構造もそろっている。

**Independent Test**: `node tools/rules-ja.mjs check` が「すべて最新です（15 ファイル）」を示す。訳の節の見出し、箇条書き、コードブロックの数が、英語と同じ。

- [ ] T009 [US4] `tests/no-anonymous-namespace.test.mjs` に、US4 のテストを足す（Red）: (a) `rules-ja/cpp/coding-style.md` に、節「ファイルの中だけの補助」が、「インクルード」の訳の直後にある（見出しの位置は、英語の位置と同じ）。(b) コードブロックが、英語と同じ（バイト列が同じ）。(c) 訳に、`VisualLobbySceneInfo`、`SF.22`、`Private`、`static` がある。(d) 箇条書きの数が、英語と同じ（5）。失敗することを確かめる。
- [ ] T010 [US4] `rules-ja/cpp/coding-style.md` の同じ位置に、contracts の日本語訳の本文を足す。`node tools/rules-ja.mjs stamp cpp/coding-style.md` でハッシュを更新し、`check` が「すべて最新です」を示すことを確かめる。T009 と、訳の構造のテストを通す。日本語の表記規則（長音、半角スペース）を、足した行で確かめる。

## Phase 7: Polish & 版（FR-009〜FR-014）

- [ ] T011 `tests/manifest.test.mjs` の期待値を、0.13.0 にする（Red）: 版 `0.13.0`、README に 0.13.0 の段落（`0.13.0` で、`cpp` の `coding-style.md` に、無名名前空間とファイルスコープの `static` を使わない規則を足した旨、機能 013）がある。失敗することを確かめる。
- [ ] T012 `plugins/ludas-harness/.claude-plugin/plugin.json` の版を 0.13.0 にする。`README.md`（「### 再実行したとき」の前に、0.13.0 の段落）と `CHANGELOG.md`（`## 0.12.0` の上に、`## 0.13.0` の項目）を足す。文は、機能 010〜012 の書き方に合わせる（何が変わったか、どのルートに届くか、公式規約との関係、日本語訳も直したこと）。T011 を通す。
- [ ] T013 全体の確認（quickstart.md の 1〜12）: `npm test` が全件成功（`scripts/` と `skills/` を変えないので、setup、更新の確認、止める設定の結果が変わらないこと〔FR-014〕は、既存のテストで足りる）。`node tools/rules-ja.mjs check` が最新。`claude plugin validate --strict plugins/ludas-harness` が成功。ECC の言及が 0 件。`SOURCE.md`、公式規約の要約、`routes.json`、`scripts/`、`skills/`、`rules/unreal/`、過去の仕様（001〜012）の `git diff` が空。`config/routes.json` の、`cpp` を持つ 3 つのルート（`unreal`、`custom-cpp`、`server-cpp`）に、規則が届く（FR-006、SC-004）。既存の `rules/unreal/epic-coding-standard.md` の `static` の規則（ヘッダーに、重要な `static` 変数を置かない）と、新しい規則（`.cpp` の中だけで使う補助に `static` を使わない）が、矛盾しないことを、目で確かめる（話題が違う）。追加した行に、日本語の表記規則の違反がない。変えたファイルが CRLF のままである（`file` で確かめる）。

## Dependencies & Order

- T001 → T002 → T003 → T004（US1）→ T005 → T006（US2）→ T007 → T008（US3）→ T009 → T010（US4）→ T011 → T012 → T013。
- US2、US3 は、US1 の節に足す。US4 は、英語の本文が決まってから訳す。[P] は付けない（同じファイルを順に育てる）。

## Implementation Strategy

- MVP は US1（T001〜T004）。ここで、規則、名前、コード例が、すべての C++ のルートに届く。
- 各ブロックで、Red を確かめてから Green に進み、`npm test` を全件通してから、次のブロックに進む。
