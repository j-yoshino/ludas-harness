# Tasks: rules の日本語訳を、希望したときだけ導入先に入れる

**Input**: `specs/009-rules-ja-install/` の plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**Tests**: 憲法 III（テストファースト）により、各ブロックは、失敗するテスト（Red）→ 実装（Green）→ 整理（Refactor）の順に進める。実装は `superpowers:test-driven-development` で行う（`speckit-implement` は使わない）。

**Organization**: ユーザーストーリーごとにまとめる。US4（訳がプラグインに届く）の土台（訳の移動）は、すべての前提なので Phase 2 に置く。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しない（並行できる）
- 改行は CRLF を保つ（Node で直すときは、LF にして直し、CRLF で書き戻す）

## Phase 1: Setup

**Purpose**: 用語と、テストの補助を先に整える

- [x] T001 `GLOSSARY.md` の「導入記録」の定義を、訳の導入記録も含むように広げ、「日本語訳」と「導入先の訳の置き場所」（`docs/ludas-rules-ja/`）を足す（憲法 II。コードより先に直す。plan: Constitution II）
- [x] T002 [P] `tests/helpers.mjs` に、訳の補助を足す: `makePluginRoot` に `translations`（`{ '<セット>/<ファイル>.md': 内容 }`、既定は DEFAULT_RULES と同じパスの訳）を渡せるようにし、`setTranslations(pluginRoot, translations)`、定数 `TRANS = 'docs/ludas-rules-ja'` と `TRANS_MANIFEST` を足す。偽のプラグインの訳は `rules-ja/` に置く。`runCli` と `plan` / `apply` の補助は、追加の引数を渡せるようにする

---

## Phase 2: Foundational（訳をプラグインの中へ移す。US4 の土台）

**Purpose**: 本物の訳の置き場所を `plugins/ludas-harness/rules-ja/` に移す（FR-001、FR-011）。ほかのすべてのストーリーの前提

**⚠️ CRITICAL**: このフェーズが終わるまで、US1〜US3 に進まない

- [x] T003 (Red) `tests/translation.test.mjs`、`tests/added-rules-unreal.test.mjs`、`tests/dangling-refs.test.mjs`、`tests/ecc-free.test.mjs`、`tests/imported-rules-prefix.test.mjs`、`tests/japanese-writing.test.mjs` の、`docs/rules-ja` の参照を、`plugins/ludas-harness/rules-ja` に直す。`tests/ecc-free.test.mjs` は、ファイルの接頭辞の検査（`docs/rules-ja/`）も新しい場所にする。検査の中身は変えない。`tests/rules-ja-tool.test.mjs` は、`docs/rules-ja/` の仮のリポジトリを `plugins/ludas-harness/rules-ja/` に直し、メッセージの期待も `rules-ja/<ファイル>` にする。`npm test` が、移す前なので失敗することを確かめる
- [x] T004 (Green) `git mv docs/rules-ja plugins/ludas-harness/rules-ja` で、15 ファイルを移し、`tools/rules-ja.mjs` の `jaDir` と、メッセージ内の `docs/rules-ja/` を新しい場所に直す。`npm test` と `node tools/rules-ja.mjs check`（「すべて最新です（15ファイル）」）が成功することを確かめる
- [x] T005 [P] `README.md` と `plugins/ludas-harness/rules/SOURCE.md` の、`docs/rules-ja/` へのリンクと手順の言及を、新しい場所に直す。`tests/dangling-refs.test.mjs` と `tests/manifest.test.mjs` が成功することを確かめる

**Checkpoint**: 訳の本物は、プラグインの中の 1 か所だけ。`npm test` がすべて成功する

---

## Phase 3: User Story 1 - 希望した利用者が、導入先で訳を読める (Priority: P1) 🎯 MVP

**Goal**: `--translations` を付けると、ルートに合う訳が `docs/ludas-rules-ja/` に入り、導入記録に載る（FR-002、FR-004、FR-005、FR-006、FR-009、FR-019）

**Independent Test**: 空のプロジェクトに `apply --route unity --translations` を実行し、Unity のルートの rules と同じ数の訳が、`.claude/rules/` の外に入ることを確かめる

### Tests for User Story 1（Red）

- [x] T006 [US1] `tests/translations-install.test.mjs` を新規に作り、偽のプラグインで、次を失敗するテストとして書く: (a) `apply --translations` で、ルートに入る rules と同じパスの訳が `docs/ludas-rules-ja/` に入り、内容がプラグインの訳と同じ（FR-019）、(b) `.claude/rules/` の下に訳がない（SC-003）、(c) `docs/ludas-rules-ja/.manifest.json` が、`schemaVersion` 1、`route`、`harnessVersion`、`files`（相対パス → 指紋）を持つ、(d) rules の導入記録は、訳なしで入れたときと同じ内容（FR-006、FR-010）、(e) `plan --translations` の出力に `translations.requested`、`translations.dir`、`translations.actions` がある（contracts）、(f) `docs/` がなくても、作られる
- [x] T007 [US1] `tests/translations-install.test.mjs` に、本物のプラグインで、8 ルートのすべてについて、「そのルートの rules の数 ＝ 入った訳の数」（SC-001）、導入した各訳の 1 行目が、対応する英語の rules を指し（`source: rules/<パス>`）、2 行目に注記があること（FR-009）を確かめるテストを足す
- [x] T008 [US1] `tests/translations-install.test.mjs` に、`check-translations`（`{ installed: false }`、導入後は `{ installed: true }`、導入記録が壊れているときは `false`）のテストを足す（research R7）

### Implementation for User Story 1（Green）

- [x] T009 [US1] `plugins/ludas-harness/scripts/ludas-rules.mjs` を整理する（Refactor。挙動は変えない）: ファイルごとの判定と、1 件ごとに導入記録を書く実行を、「対象（元のファイル群、導入先のディレクトリ、導入記録の場所、記録に書く項目）」を引数に取る内部関数に取り出し、rules は今までの引数で呼ぶ。`readManifest` / `writeManifest` は、場所を引数に取れるようにする（既存の export の名前と戻り値は変えない）。`npm test` が、整理の前と同じ結果であることを確かめる（research R3）
- [x] T010 [US1] `ludas-rules.mjs` に、訳の対象（元は `<pluginRoot>/rules-ja/<セット>/`、導入先は `<project>/docs/ludas-rules-ja/`、導入記録は `docs/ludas-rules-ja/.manifest.json`、キーは `isSafeRuleKey` で検証）を足し、`plan` / `apply` に `--translations`、出力に `translations`（`--translations` を付けたとき、または訳の導入記録があるときだけ）を足す。新しいコマンド `check-translations` を足す。T006〜T008 が成功することを確かめる（FR-002、FR-004〜FR-006、FR-009、FR-019）

**Checkpoint**: 訳を希望した利用者が、導入先で訳を読める。ここまでで MVP

---

## Phase 4: User Story 2 - 希望しない利用者の導入先は、今までと同じ (Priority: P1)

**Goal**: `--translations` なしの導入は、ファイルも、導入記録も、CLI の出力も、今までと同じ（FR-003、FR-010）

**Independent Test**: 同じプロジェクトに、訳なしで `apply` を実行し、前後でファイル一覧と導入記録が同じであることを確かめる

### Tests for User Story 2（Red / 守りのテスト）

- [x] T011 [US2] `tests/translations-install.test.mjs` に、次のテストを足す: (a) `--translations` なしで `apply` しても、`docs/` も `docs/ludas-rules-ja/` も作られない（SC-002）、(b) 出力に `translations` がなく、`plan` の出力も今までと同じ項目だけである、(c) rules の導入記録が、訳の有無にかかわらず同じ形と内容である、(d) 0.8.0 相当の導入記録（`harnessVersion` が古い）がある導入先に、訳なしで再実行しても、rules と止める設定の結果が同じである（US2 シナリオ 3）。T010 の実装で、すでに成功するはずなので、成功しなければ、実装を直す（成功することを確かめる）。あわせて、`merge-deny` の結果が、訳の有無で変わらないことも確かめる

**Checkpoint**: 既存の利用者が、壊れない

---

## Phase 5: User Story 3 - 再実行・更新・ルートの選び直し・取り下げで、訳も rules と同じ扱い (Priority: P2)

**Goal**: 変更していない訳だけを更新し、変更した訳は残し、取り除きは確認つきにする（FR-007、FR-008、FR-016、FR-017）

**Independent Test**: spec の US3 のシナリオ 1〜6 を、偽のプラグインで再現する

### Tests for User Story 3（Red）

- [x] T012 [US3] `tests/translations-install.test.mjs` に、再実行と更新のテストを足す: (a) 利用者が書き換えた訳は、再実行しても残り、`keep-modified` として報告される（FR-007、SC-004）、(b) プラグインの訳が新しくなると、変更していない訳は `update` で新しくなる、(c) 変更なしの再実行は、すべて `noop` で、導入記録が書き換わらない、(d) 導入記録がない（壊れている、知らない形式）とき、すでにある同名のファイルは、`keep-modified` で、上書きされない（FR-016）、(e) `docs/ludas-rules-ja` が、ファイルやシンボリックリンクのとき、上書きも、リンク先への書き込みもしない
- [x] T013 [US3] `tests/translations-install.test.mjs` に、ルートの選び直しと取り下げのテストを足す: (a) unity → unreal で、Unity にだけ必要だった、変更していない訳が `remove` になり、`requiresApproval` が `true`、承認なしの `apply` は終了コード 2 で、rules も訳も変わらない（SC-005）、(b) 承認つきで、その訳だけが取り除かれ、`common` の訳は残り、空になったディレクトリが片付く、(c) 取り除く対象を利用者が変えていたら、残る、(d) `--translations` なしの `apply`（訳を入れた導入先）は、変更していない訳を `remove` として計画し、承認なしでは何も変えず、承認つきで取り除く。変更した訳は残る（FR-017）、(e) 訳が 0 件になったら、訳の導入記録と、空の `docs/ludas-rules-ja/` が取り除かれ、`docs/` は残る、(f) rules の取り除きと訳の取り除きが同時にあっても、承認は 1 回で、どちらも対象になる、(g) 途中で書き込みに失敗したとき（導入先にファイルがあるなど）、終了コード 1 で、`completed` に書けた分が出て、再実行で続きから入る

### Implementation for User Story 3（Green）

- [x] T014 [US3] `ludas-rules.mjs` に、訳の取り除き、承認の合流（`requiresApproval` を rules と訳で合わせる）、`--translations` なしで訳の導入記録があるときの取り下げ計画、訳が 0 件になったときの記録と空ディレクトリの片付け、失敗時の `completed` に訳の分を含めることを実装する。T012、T013 が成功することを確かめる

**Checkpoint**: 訳が、rules と同じ規則で扱われる

---

## Phase 6: User Story 4 - 訳がプラグインの一部として届く（Priority: P3）

**Goal**: 版を 0.9.0 に上げ、README と setup の手順書で、新しい導入を説明する（FR-012〜FR-014）

**Independent Test**: 配布物に 15 の訳が含まれ、README に導入の方法があり、版が 0.9.0 であることを確かめる

### Tests for User Story 4（Red）

- [x] T015 [US4] `tests/manifest.test.mjs` を直す: 版の検査を `0.9.0` にし、README の検査を、0.9.0 での訳の導入の説明（希望したときだけ導入先の `docs/ludas-rules-ja/` に入ること、英語が正であること）に変える。「訳は、導入先には入りません」が README に残っていないことも確かめる。`tests/translation.test.mjs` に、`plugins/ludas-harness/rules-ja/` の訳が、英語の rules と 1 対 1（15 ファイル）で、訳が `.claude/rules/` の導入に混ざらない（plan の actions に訳のパスが出ない）ことのテストを足す（SC-006）。`tests/docs-routes.test.mjs` に、setup の手順書（`skills/setup/SKILL.md`）が、`--translations`、`check-translations`、「日本語訳も導入しますか」の確認、毎回確認すること、前の答え（訳を入れてあれば「はい」、なければ「いいえ」）が初期値であること、の文言を含むことのテストを足す（FR-012、FR-018）。`npm test` が失敗することを確かめる

### Implementation for User Story 4（Green）

- [x] T016 [US4] `plugins/ludas-harness/.claude-plugin/plugin.json` の版を `0.9.0` に上げる
- [x] T017 [US4] `plugins/ludas-harness/skills/setup/SKILL.md` に、確認の手順を足す: 導入の前に `check-translations` で前の答えを調べ、「日本語訳も導入しますか?」を毎回聞き（初期値は前の答え）、答えを `--translations` の有無に写して、`plan` と `apply` に渡す。計画の説明に訳の分（`translations.actions`）を含め、取り除きの確認は、rules と訳をまとめて 1 回で聞く。報告に、訳の場所と数、`rules/<パス>` が `.claude/rules/ludas/<パス>` に当たることを含める（FR-009、FR-012、FR-017、FR-018）
- [x] T018 [US4] `README.md` の「日本語訳」の項を、希望したときだけ導入先の `docs/ludas-rules-ja/` に入ること、入る訳はルートに合うものだけであること、英語が正であること、`rules/<パス>` と `.claude/rules/ludas/<パス>` の対応、訳が要らなくなったときの扱い（setup で「いいえ」）を説明する形に直し、0.9.0 の変更点の段落を足す。本文には、日本語の表記規則（長音符、半角スペース）を守る（FR-013）。T015 が成功することを確かめる

**Checkpoint**: すべてのストーリーが成り立つ

---

## Phase 7: Polish & Cross-Cutting

- [x] T019 [P] `npm test` をすべて走らせ、すべて成功すること（SC-007）、`node tools/rules-ja.mjs check` が「すべて最新です（15ファイル）」であることを確かめる
- [x] T020 [P] 変えてはならないものが変わっていないことを確かめる: 公式規約の要約 7 件、`config/routes.json`、英語の rules の本文、`specs/001`〜`specs/008` の、`develop` との差分が空である（FR-015）。`ECC` の言及（`\bECC\b|Everything Claude Code|affaan|ecc:|See skill`）が、`plugins/`、`README.md` で 0 件である
- [x] T021 [P] `claude plugin validate --strict plugins/ludas-harness` が成功すること。`quickstart.md` の手順 1〜6 を、一時ディレクトリで実行し、期待どおりであること

---

## Dependencies & Execution Order

- Phase 1 → Phase 2 → Phase 3（US1）→ Phase 4（US2）／Phase 5（US3）→ Phase 6（US4）→ Phase 7
- T001 は、コードより先（憲法 II）。T002 は T001 と並行できる
- T003（Red）→ T004（Green）。T005 は T004 のあと
- T006〜T008（Red）→ T009（整理）→ T010（Green）。T009 は、挙動を変えないので、先にしてよい
- US2（T011）は、T010 のあと。US3（T012〜T014）は、T010 のあと。T011 と T012/T013 は、同じテストファイルなので、並行しない
- US4 の T015（Red）→ T016、T017、T018（Green）。T016、T017、T018 は、別のファイルなので、並行できる

## Parallel Example

- T001 と T002
- T016、T017、T018
- T019、T020、T021

## Implementation Strategy

- **MVP**: Phase 1〜3（US1）。訳を希望した利用者が、導入先で訳を読める
- 次に US2（既存の利用者を守る）、US3（再実行・取り下げ）、US4（版・README・手順書）の順
- 各チェックポイントで `npm test` を走らせ、成功を確かめてから進む
- 実装のあとは、`/speckit-converge` で突き合わせ、コミット、レビュー、PR（develop 向け）の順に進める

## Phase 8: Convergence

- [x] T022 `tests/translations-install.test.mjs` に、実プラグインの 8 ルートすべてで、`--translations` を付けて `apply` したとき、導入先の `docs/ludas-rules-ja/` の訳の数が、`.claude/rules/ludas/` に入る rules の数と同じで、訳が `.claude/rules/` の下に 0 ファイルであることのテストを足す（SC-001、SC-003 の、8 ルートでの確認）。テストが成功することを確かめる per SC-001 (partial)
- [x] T023 `tests/translations-install.test.mjs` に、導入した訳の 1 行目が `<!-- source: rules/<パス> ·` で始まり、2 行目に「英語の rules が正」の注記があること（読めば英語が正で、対応する英語の rules が分かること）のテストを足す。テストが成功することを確かめる per FR-009 (partial)
