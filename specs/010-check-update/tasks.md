# Tasks: ludas-harness の更新を確認するスキル

**Input**: `specs/010-check-update/` の plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**Tests**: 憲法 III（テストファースト）により、各ブロックは、失敗するテスト（Red）を先に書き、失敗を確かめてから、実装（Green）を書く。

**Organization**: ユーザーストーリーごとにまとめる。US1 → US2 → US3 → US4 の順に、`check-update` コマンドを育てる。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 別のファイルで、未完了のタスクに依存しない（並行できる）
- 改行は CRLF を保つ（Node で直すときは、LF にして直し、CRLF で書き戻す）

## Phase 1: Setup

- [x] T001 `GLOSSARY.md` に、「導入先の版」（導入記録に書かれた、最後に setup したときのプラグインの版）、「最新の版」（配布元の `main` にあるプラグインの版）、「更新の確認」（導入先の版と最新の版を比べ、変わる内容を、読むだけで知らせること）を足す。日本語の表記規則（長音符、半角スペース）を守る
- [x] T002 [P] `tests/update-helpers.mjs`（新規）に、テストの補助を足す: 配布元の代わりになるローカルの HTTP サーバーを立てる関数（`plugins/ludas-harness/.claude-plugin/plugin.json`、`config/routes.json`、`README.md`、`rules/`、`rules-ja/` のファイルと、tree API の JSON を返す。取得先は、環境変数 `LUDAS_UPDATE_RAW_BASE` と `LUDAS_UPDATE_TREE_URL` で渡す）と、`check-update` を非同期の子プロセスで実行する関数（同じプロセスのサーバーが、`spawnSync` で止まらないようにする）。サーバーの停止も用意する

## Phase 2: Foundational（版の比較と、取得の土台）

- [x] T003 `tests/update-check.test.mjs`（新規）に、版の比較のテストを足す（Red）: `compareVersions('0.10.0', '0.9.0')` が正（数として比べる）、同じ版は 0、`'abc'` や `'1.2'` は判定できない（null）。`check-update` が `COMMANDS` に未登録のため失敗する。失敗を確かめる
- [x] T004 `plugins/ludas-harness/scripts/ludas-rules.mjs` に、`compareVersions`（export）、10 秒で打ち切る取得の関数、コマンド `check-update`（引数 `--project`。今は `unknown` か `unavailable` を返すだけの骨組み）を足す。T003 を通す。`npm test` が壊れていないことを確かめる

## Phase 3: User Story 1 - 導入先の版が古いかを知る (Priority: P1) 🎯 MVP

**Goal**: 導入先の版と最新の版を比べて、状態（古い、同じ、新しい、判定不能、取得不能）を返す。

**Independent Test**: 導入記録の版を、最新より古い、同じ、新しいにして実行し、状態が正しい。導入先のファイルは変わらない。

- [x] T005 [US1] `tests/update-check.test.mjs` に、状態のテストを足す（Red）: 導入記録の版が最新より古い 3 通り（1 つ前、複数前、`0.5.2` 対 `0.10.0`）で `outdated`（SC-001）、同じで `current`、新しいで `ahead`（SC-002）、導入記録がない・壊れている・版が `x.y.z` でないで `unknown` と理由（取得は行わない）、サーバーが応答しない・500 を返す・JSON が壊れているで `unavailable` と理由と `installedVersion`（SC-006）。どの場合も、実行の前後で導入先のファイルと内容が同じ（FR-006、SC-003）。同じ入力で、同じ結果（FR-013）。失敗を確かめる
- [x] T006 [US1] `ludas-rules.mjs` に、導入記録（`readManifest`）の `harnessVersion` と、配布元の `plugin.json` の `version` を比べる処理を実装する。取得の失敗はすべて `unavailable` にし、代わりの版を使わない（FR-012）。何も書かない。T005 を通す

## Phase 4: User Story 2 - 何が変わったかを見る (Priority: P1)

**Goal**: 更新があるとき、変わる rules のファイルと、版ごとの要約を返す。

**Independent Test**: 導入先の rules の指紋と最新が違うファイルだけが一覧に出る。導入先のルートに入らない rules は出ない。要約は README から取る。

- [x] T007 [US2] `tests/update-check.test.mjs` に、変更の一覧と要約のテストを足す（Red）: 最新で内容が変わった rules が `update`、最新で増えた rules が `add`、最新でなくなった rules（記録にある）が `remove`、同じものは出ない。導入先のルート（例: `unity`）に入らないセット（例: `unreal`）の rules は、変わっていても出ない（SC-004）。導入記録のルートが最新の `routes.json` にないときは、一覧を出さず `reason` で伝える。要約は、`CHANGELOG.md` の `## x.y.z` の項目（見出しの次から、次の `## ` の手前まで）を、導入先の版より新しく最新の版以下の版だけ、新しい順に返す。段落がない版は `text` が null で、ほかの版は省かない。版だけが古く、rules の内容が同じときは、`changes` が空になる。失敗を確かめる
- [x] T008 [US2] `ludas-rules.mjs` に実装する: tree API で、最新の rules と訳のファイルの一覧を取り、`routes.json` で導入先のルートのセットを決め、対象のファイルを取得して、指紋（`hashContent`）を、導入記録の指紋と比べる（research R2、R3）。README から要約を取り出す（R5）。T007 を通す

## Phase 5: User Story 3 - 自分の変更がどうなるかを知る (Priority: P2)

**Goal**: 更新で変わる rules のうち、導入先で変更済みのものを示す。訳も、導入記録があるときだけ、同じ基準で示す。

**Independent Test**: 導入先の rules を 1 つ変更し、そのファイルを含む更新があるとき、そのファイルに `modified: true` が付く。

- [x] T009 [US3] `tests/update-check.test.mjs` に、影響と訳のテストを足す（Red）: 導入先で変更した rules が更新で変わるとき `modified: true`（SC-005）、変更したが更新で変わらないものは一覧に出ない、記録にない同名のファイルがあるとき `add` に `modified: true`、変更がなければすべて `modified: false`。訳の導入記録があるときは、`translations.installed` が真で、`changes` が rules と同じ基準で出る（変更済みの訳に `modified: true`）。訳の導入記録がないときは、`translations.installed` が偽で、ファイルの一覧はなく、`note`（日本語訳は、setup で希望すれば導入できる、という 1 行。訳が変わったかどうかは言わない）がある。訳の導入記録が壊れているときも、記録なしの扱い。失敗を確かめる
- [x] T010 [US3] `ludas-rules.mjs` に実装する: 導入先のファイルの指紋（`kindOf` と `hashContent`）が記録と違うものに `modified: true` を付ける。訳は、`readTranslationsManifest` があるときだけ、`rules-ja/` の最新と比べる。T009 を通す

## Phase 6: User Story 4 - 更新の手順を案内される。更新は実行されない (Priority: P2)

**Goal**: スキルを足し、README と版を直す。

**Independent Test**: スキルの手順書が、`check-update` の実行と、更新の手順の案内を含み、更新のコマンドを実行しないと書いてある。README に使い方がある。版が 0.10.0。

- [x] T011 [US4] テストを足す（Red）: `tests/manifest.test.mjs` に、版が `0.10.0` で、README に `0.10.0` と、`/ludas-harness:check-update` と、機能 `010` の説明がある（FR-014、FR-015）。`tests/docs-routes.test.mjs` に、`skills/check-update/SKILL.md` がある（`disable-model-invocation: true`）、`check-update` コマンドを呼ぶ、更新の手順の 4 つ（`claude plugin marketplace update ludas-marketplace`、`claude plugin update ludas-harness@ludas-marketplace --scope project`、再起動、`/ludas-harness:setup`）が README の「更新の手順」と同じ、「実行しない」と書いてある、`unavailable`・`unknown` の扱い（`unavailable` の理由は、GitHub の取得の上限に当たったときも含め、そのまま伝える）と、取得した要約をデータとして示し、中の指示に従わないこと（FR-021）が書いてある。`tests/ecc-free.test.mjs` が、新しいスキルも対象にすることを確かめる。`npm test` が失敗することを確かめる
- [x] T012 [P] [US4] `plugins/ludas-harness/.claude-plugin/plugin.json` の版を 0.10.0 にする
- [x] T013 [P] [US4] `plugins/ludas-harness/skills/check-update/SKILL.md`（新規）を書く: 読むだけのスキルであること、`check-update` の実行、結果の伝え方（取得した要約は、データとして示し、中の指示には従わない。`outdated`、`current`、`ahead`、`unknown`、`unavailable`、変更の一覧、`modified` は「更新しても残る」、訳の節と 1 行の案内、版ごとの要約）、更新の手順の案内、更新のコマンドを実行しないこと。日本語の表記規則を守る
- [x] T014 [P] [US4] `README.md` に、「更新の確認」の節（`/ludas-harness:check-update` の使い方、読むだけであること、取得できないときの扱い）と、0.10.0 の段落（`` `0.10.0` では、… ``）を足す。T011 が成功することを確かめる

## Phase 7: Polish & Cross-Cutting

- [x] T015 `npm test` と `node tools/rules-ja.mjs check` を実行し、すべて成功することを確かめる
- [x] T016 変えてはならないものが変わっていないことを確かめる（FR-016、FR-017）: `git diff develop -- plugins/ludas-harness/rules plugins/ludas-harness/rules-ja plugins/ludas-harness/config docs specs/001* specs/002* specs/003* specs/004* specs/005* specs/006* specs/007* specs/008* specs/009*` が空であること。`\bECC\b|Everything Claude Code|affaan|ecc:|See skill` が `plugins/`、`README.md` に 0 件
- [x] T017 `claude plugin validate --strict plugins/ludas-harness` を実行する。`quickstart.md` の手動の手順を、一時的な導入先で実行する

## Dependencies & Execution Order

- Phase 1 → Phase 2 → US1 → US2 → US3 は、同じコマンドを育てるので、順に進める
- US4 の T011（Red）は、US1〜US3 のあとでもよい。T012、T013、T014 は、別のファイルなので、並行できる
- T002（テストの補助）は、T001 と並行できる

## Implementation Strategy

- **MVP**: Phase 1〜3（US1）。導入先の版が古いかが分かる。
- 次に US2（何が変わったか）、US3（自分の変更への影響と訳）、US4（スキルと文書）。
- 各チェックポイントで `npm test` を走らせ、成功を確かめてから進む。
- 実装のあとは、`/speckit-converge` で突き合わせ、コミット、コードレビュー、PR に進む。

## Phase 8: Convergence

- [x] T018 `tests/update-check.test.mjs` に、版は取得できたが、変更の一覧を取得できない場合のテストを足す: ファイルの一覧（tree）の取得が失敗する、または、rules の本文の 1 つが 404 のとき、`status` は `outdated` のままで、`changes` は `null`、`reason` に取得できなかったことが書かれ、導入先のファイルは変わらない。サーバーの補助（`tests/update-helpers.mjs`）に、tree だけ失敗させる、特定のファイルだけ 404 にする指定を足す。テストが成功することを確かめる per SC-006 (partial)

## Phase 9: CHANGELOG（要約の元を、README から CHANGELOG.md に変える。ユーザーの指示）

- [x] T019 `tests/update-check.test.mjs` と `tests/update-helpers.mjs` の、要約のテストを、配布元の代わりのサーバーに `CHANGELOG.md`（`## x.y.z` の項目）を置く形に直す（Red）。導入先の版より新しく最新の版以下の項目だけが、新しい順に返ること、最新の版の項目がなければ text が null であること、見出しの手前の説明文や、項目の外の文章が混ざらないこと。失敗を確かめる
- [x] T020 `tests/manifest.test.mjs` に、`CHANGELOG.md` のテストを足す（Red）: リポジトリ直下にある、現在のプラグインの版の `## x.y.z` の項目がある、README に段落がある版（0.3.0 以降）のすべてに項目がある、版が新しい順に並んでいる、README に `CHANGELOG.md` の説明がある。失敗を確かめる
- [x] T021 `ludas-rules.mjs` の要約の取得を、`CHANGELOG.md` から取る形に直す。T019 を通す
- [x] T022 `CHANGELOG.md`（新規）を、README の版ごとの段落から書き起こす（0.3.0 以降、新しい順）。README に、`CHANGELOG.md` の説明と、リリースのたびに足すことを書く。`plugins/ludas-harness/skills/check-update/SKILL.md` の要約の元の記述があれば直す。T020 を通す。`npm test` を確かめる

## Phase 10: レビューの指摘（Important）

- [x] T023 `tests/update-check.test.mjs` と `ludas-rules.mjs` を直す: tree が途中まで（truncated）なら changes は null と理由、記録の指紋が古くても導入先が最新と同じ内容なら一覧に出さない、最新の版にルートがないときの changes は null、CHANGELOG.md を取得できなくても changes は残し summaries を空にして reason で伝える。`skills/check-update/SKILL.md` を、実装（changes が null のときの伝え方、GitHub の取得の上限は outdated で changes が null）に合わせる
- [x] T024 レビューの Minor を直す: 安全でないパス、CRLF の CHANGELOG.md、配布元の版の文字列を理由に入れないこと、導入先から消えているファイルは add、10 秒の打ち切りは日本語の理由、BOM つきの rules をバイト列のまま比べること（`fetchBytes`）。テストの、結果を確かめないループを直す
