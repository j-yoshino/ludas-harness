---

description: "ゲーム開発用ハーネスのタスク一覧"
---

# Tasks: ゲーム開発用ハーネス

**Input**: Design documents from `/specs/001-game-dev-harness/`

**Prerequisites**: plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**Tests**: 憲法 III（テストファースト）により、テストを含める。各ストーリーで、テストを先に書き、失敗を確かめてから実装する（Red → Green → Refactor）。実装は `superpowers:test-driven-development` で進める（`speckit-implement` は使わない）。

**Organization**: タスクはユーザーストーリー単位で分け、ストーリーごとに独立して実装・検証できるようにする。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 並行して実行できる（別のファイルで、未完了のタスクに依存しない）
- **[Story]**: タスクが属するストーリー（US1〜US4）
- 説明には、正確なファイルパスを含める

## Path Conventions

- プラグイン本体: `plugins/ludas-harness/`
- マーケットプレイス: `.claude-plugin/marketplace.json`（リポジトリ直下）
- テスト: `tests/`（リポジトリ直下。プラグインには同梱しない）
- 実行は、リポジトリ直下から `node --test（または npm test）`

## Phase 1: Setup（共通の土台）

**Purpose**: ディレクトリとテストの補助を用意する

- [x] T001 plan の構成どおりにディレクトリを作る: `.claude-plugin/`、`plugins/ludas-harness/.claude-plugin/`、`plugins/ludas-harness/skills/setup/`、`plugins/ludas-harness/scripts/`、`plugins/ludas-harness/config/`、`plugins/ludas-harness/rules/`、`tests/fixtures/`。`.codex-plugin` などの Codex・Antigravity 用のディレクトリは作らない（FR-014）
- [x] T002 [P] `tests/helpers.mjs` に、テスト用の補助を書く: 一時ディレクトリに導入先の状態を作る `makeProject({ settings, files })`、`ludas-rules.mjs` を子プロセスで実行して `{ code, json }` を返す `runCli(args)`、一時ディレクトリを片づける関数（`node:fs`、`node:os`、`node:child_process` のみ。外部パッケージは使わない）

---

## Phase 2: Foundational（すべてのストーリーの前提）

**Purpose**: 設定ファイル、取り込む rules、スクリプトの骨組み。これが終わるまで、ストーリーの作業は始めない

**⚠️ CRITICAL**: US1〜US4 は、すべてこのフェーズの完了に依存する

- [x] T003 `specs/001-game-dev-harness/checklists/delivery-and-rules.md` のうち、実装に影響する項目（CHK001・CHK002・CHK014・CHK015・CHK016）を、先に決める。決まった内容は `spec.md` と `plan.md`（research R3・R4）に反映してから、T004 以降に進む。チェックを付けるのは、レビュー担当（利用者）
- [x] T004 [P] `plugins/ludas-harness/config/routes.json` を書く（data-model の Route）。`id` は `unity`、`unreal`、`custom-cpp`、`custom-rust` の4つだけ。`ruleSets` は、unity=`common`+`csharp`、unreal=`common`+`cpp`、custom-cpp=`common`+`cpp`、custom-rust=`common`+`rust`。`notices` は、`custom-cpp` と `custom-rust` に「Vulkan 向けの指針は含まれません」（FR-013）、他は空。`enginePlugin` は、unity=`unity@unity-agent-plugin`（`marketplaceSource`: `Unity-Technologies/unity-agent-plugin`）、unreal=`unreal-engine-skills-for-claude-code@claude-plugins-official`、他は `null`
- [x] T005 [P] `plugins/ludas-harness/config/deny.json` を書く（data-model の DenyList）。`basedOn` は `0.2.0`。`deny` は、anvil-harness の `setup` が追加する11件と同じ: `Skill(superpowers:brainstorming)`、`Skill(superpowers:writing-plans)`、`Skill(superpowers:executing-plans)`、`Skill(mattpocock-skills:tdd)`、`Skill(mattpocock-skills:code-review)`、`Skill(mattpocock-skills:diagnosing-bugs)`、`Skill(mattpocock-skills:to-spec)`、`Skill(mattpocock-skills:to-tickets)`、`Skill(mattpocock-skills:implement)`、`Skill(mattpocock-skills:implement-spec)`、`Skill(speckit-taskstoissues)`
- [x] T006 ECC のコミット `c05b2d6614f62f6db0047669aa4eefb223d478f9`（タグ `v2.2.3`）から、rules を `plugins/ludas-harness/rules/` に取り込む（research R3）。`gh api repos/affaan-m/ECC/contents/rules/<セット>/<ファイル>?ref=<コミット>` で取得する。取り込むのは、`common/` の `coding-style.md`、`git-workflow.md`、`patterns.md`、`performance.md`、`security.md`、`testing.md`、と、`cpp/`、`csharp/`、`rust/` の `coding-style.md`、`patterns.md`、`security.md`、`testing.md`、`hooks.md`。`common/` の `agents.md`、`code-review.md`、`development-workflow.md`、`hooks.md` は取り込まない
- [x] T007 T006 の後に、`plugins/ludas-harness/rules/common/git-workflow.md` から「ECC-managed installs set `includeCoAuthoredBy`...」の注記を削除し、`plugins/ludas-harness/rules/{cpp,csharp,rust}/hooks.md` から「extends `common/hooks.md`」の行を削除する（research R3）。手直しの内容を、T009 の `SOURCE.md` 用に控える
- [x] T008 T006 の後に、取り込んだ rules の中の相対リンクと、ECC のエージェント・スキル・コマンドへの言及（`planner`、`tdd-guide`、`code-reviewer`、`security-reviewer`、`ecc:` など）を洗い出し、取り込んでいないファイルや入れない機能を指すものを直す（CHK015・CHK016）。直した箇所を、T009 の `SOURCE.md` 用に控える。洗い出した結果は T029 のテスト（FR-007・FR-018）で機械的に確かめる
- [x] T009 `tests/foundation.test.mjs` に、先に失敗するテストを書く: (a) 改行を LF にそろえてから SHA-256 を計算する関数が、CRLF と LF の同じ内容に同じ値を返す（research R4）、(b) 壊れた、存在しない、または `schemaVersion` が `1` 以外（知らない新しい版）の導入記録を、記録なしとして扱う（data-model の InstallManifest、FR-017）、(c) `routes.json` が4つの `id` だけを持ち、`ruleSets` の名前が `rules/` 直下のディレクトリと一致し、`custom-*` に Vulkan の告知があり、`enginePlugin` が data-model の表どおり、(d) `--project` を省略すると終了コード `1`、存在しないパスでも `1`
- [x] T010 `plugins/ludas-harness/scripts/ludas-rules.mjs` の骨組みを作り、T009 を通す: コマンド（`check-anvil`、`plan`、`apply`、`merge-deny`）と `--project`、`--route`、`--approve-removal` の解析、標準出力に JSON を1つ出す、終了コード（`0` 成功、`2` 承認が要る、`1` 失敗）、LF 正規化ハッシュ、導入記録の読み込み、`routes.json` の読み込み。各コマンドの本体は、US1〜US3 で実装する
- [x] T011 U2 を確かめる: 一時的な対象プロジェクトの `.claude/rules/ludas/csharp/probe.md` に、目印になる1行の rules を置き、Claude Code が入れ子のディレクトリから読み込むかを確かめる。読み込まれなければ、rules の出力先を平らな形（`.claude/rules/ludas-<セット名>.md`）に変える方針を、`data-model.md`・`contracts/ludas-rules-cli.md`・T012〜T014 の出力先に反映する。結果は `research.md` の「未解決の事項」に記録する（T016 の前に済ませる）

**Checkpoint**: 基盤ができた。US1 から着手する

---

## Phase 3: User Story 1 - 対象プロジェクトにハーネスを導入する (Priority: P1) 🎯 MVP

**Goal**: ルートを選ぶと、そのルートに必要な rules とエンジンのプラグインだけが入る。再実行しても差分が出ず、導入先で変更した rules は守られる。

**Independent Test**: 空の対象プロジェクトに導入し、ルートを1つ選ぶ。選んだルートの rules だけが入り、他のルートの rules は入っていない。再実行しても差分が出ない（quickstart の手順 1・2・5・6・7）。

### Tests for User Story 1（先に書き、失敗を確かめる）

- [x] T012 [P] [US1] `tests/plan-apply.test.mjs`: 4つのルートそれぞれで、`plan` が data-model の対応どおりのファイルを `add` する（SC-002: 不要な言語の rules は1件も入らない）。`apply` が `.claude/rules/ludas/<セット>/<ファイル>` を書き、`.manifest.json` に `schemaVersion`（1）、`harnessVersion`、`route`、ファイルごとの `sha256` を記録する。`plan` の出力が `enginePlugin`（unity と unreal は値あり、`custom-*` は `null`）と `notices` を含む。同じ状態で `apply` を2回実行すると、2回目は `add`・`update`・`remove` が0件で、ファイルの内容が変わらない（FR-012、SC-004）。`--route` が不明、または省略されたときは、何も書かず終了コード `1`（エッジケース: ルートを選ばずに終えようとした場合）
- [x] T013 [P] [US1] `tests/route-change.test.mjs`: ルートを選び直すと、`plan` が前のルートの未変更ファイル（新ルートにないもの）を `remove` とし、`requiresApproval` が `true` になる。`--approve-removal` なしの `apply` は、何も書かず終了コード `2`（FR-016）。承認ありなら、未変更のものを取り除いて新しいルートの rules に置き換える。前後のルートに共通する `common/` は取り除かない（CHK007）。ハーネスにないファイル（利用者が足したもの）は取り除かない（CHK004）
- [x] T014 [P] [US1] `tests/modified-rules.test.mjs`: 導入先で内容を変えたファイルは、再実行でも、ルートの選び直しでも、変更も削除もされず、`keep-modified` として知らされる（FR-017、SC-007）。変更前後のファイル内容が100%一致する。導入記録がない、壊れている、そのファイルの記録がない、`schemaVersion` が未知の版の場合は、`unknown` として `keep-modified` と同じ扱いにする。変更していないファイルは、ハーネス側が新しい内容に変わったとき、再実行で `update` される。CRLF に変わっただけのファイルは変更済みとみなさない。一方、空白・末尾の改行・BOM だけの違いは、変更済みとみなす（FR-017）
- [x] T015 [P] [US1] `tests/manifest.test.mjs`: `.claude-plugin/marketplace.json` の `allowCrossMarketplaceDependenciesOn` が `anvil-marketplace`、`claude-plugins-official`、`i-have-adhd` を含み、`unity-agent-plugin` を含まない。`plugins/ludas-harness/.claude-plugin/plugin.json` の `dependencies` が `anvil-harness@anvil-marketplace` だけ（FR-002・FR-003・FR-007: Unity、Unreal、ECC を含まない）。`.codex-plugin` と `.antigravity-plugin` のディレクトリがない（FR-014）

### Implementation for User Story 1

- [x] T016 [US1] `ludas-rules.mjs` の `plan` を実装する（contracts/ludas-rules-cli.md、data-model の ActionPlan・FileState）。状態は `absent`・`unchanged`・`modified`・`unknown`、行動は `add`・`update`・`noop`・`keep-modified`・`remove`。`previousRoute` は導入記録から読む。`remove` が1件以上なら `requiresApproval` を `true` にする。何も書き込まない。T012〜T014 の `plan` に関する部分を通す
- [x] T017 [US1] `ludas-rules.mjs` の `apply` を実装する。`plan` と同じ計画を作り、`requiresApproval` が `true` で `--approve-removal` がなければ、何も書かず終了コード `2`。`add` と `update` を書き、`remove` を削除し、`keep-modified` と `noop` には触らない。導入記録を更新する（`keep-modified` のファイルの記録は、元のハッシュのまま残す）。書き込みは、導入記録を最後に書く順にして、途中で失敗したときの状態を、`unknown` として次回に扱えるようにする（CHK005）。T012〜T014 を通す
- [x] T018 [P] [US1] `.claude-plugin/marketplace.json` を書く（contracts/manifests.md）。`name` は `ludas-marketplace`、`plugins` は `ludas-harness`（`source`: `./plugins/ludas-harness`）、`allowCrossMarketplaceDependenciesOn` は `["anvil-marketplace", "claude-plugins-official", "i-have-adhd"]`。`owner.name` は、リポジトリの所有者（git の設定、または利用者に確認）
- [x] T019 [P] [US1] `plugins/ludas-harness/.claude-plugin/plugin.json` を書く。`name` は `ludas-harness`、`version` は `0.1.0`、`dependencies` は `["anvil-harness@anvil-marketplace"]` だけ。T015 を通す
- [x] T020 [US1] `plugins/ludas-harness/skills/setup/SKILL.md` を書く（contracts/manifests.md の手順 2〜5、7、8）。`name: setup`、`disable-model-invocation: true`。ルートを4つから選ばせ、`plan` の結果（`keep-modified`、`notices`）を示し、`requiresApproval` なら取り除くファイルを示して確認し、断られたら何も変更せず終わり、`apply` を実行し、`enginePlugin` があれば導入するコマンド（research R10）を示して確認を得て導入する。断られた、または失敗したときは、rules の導入はそのままにして知らせる。前のルートのエンジンのプラグインが残っていれば、取り除かずに知らせる（FR-003）。最後に、実行したこと・実行しなかったこと・確認できなかったことを報告する。手順 1（US3）と手順 6（US2）は、それぞれのストーリーで足す、ルートが選ばれるまでは `apply` を実行せず、選択を求める（エッジケース: ルート未選択）。
- [x] T021 [US1] `claude plugin validate .claude-plugin/marketplace.json --strict` と `claude plugin validate plugins/ludas-harness --strict` を実行し、警告とエラーを直す
- [x] T022 U1 を確かめる: このリポジトリをローカルのマーケットプレイスとして追加し、`ludas-harness` を導入する。依存の anvil-harness と、その孫の依存（`i-have-adhd` など）の許可エラーが出ないことを確かめる。出たら、`allowCrossMarketplaceDependenciesOn` を直す（`tests/manifest.test.mjs` の期待も一緒に直す）。結果は `research.md` の「未解決の事項」に記録する（T021 の後）

**Checkpoint**: `node --test（または npm test）` が通り、US1 が単独で動く。ここまでが MVP

---

## Phase 4: User Story 2 - 開発フローで重なるスキルを止める (Priority: P1)

**Goal**: 開発フローで使わないと定めたスキルが、止める設定にすべて書かれる。既存の設定は消えない。

**Independent Test**: 導入後の `.claude/settings.json` に、`config/deny.json` の項目がすべてあり、`enabledPlugins` など既存の設定が残っている（quickstart の手順 8）。

### Tests for User Story 2

- [x] T023 [P] [US2] `tests/merge-deny.test.mjs`: `settings.json` がなければ新しく作る。既存の `enabledPlugins` や `permissions.allow` を変更も削除もしない。足りない項目だけを足し、`added` と `alreadyPresent` を返す。足す項目がなければ、ファイルを書き換えない（FR-012）。`settings.json` が JSON として読めなければ、何も書かず終了コード `1`。`config/deny.json` の `deny` が、anvil-harness の `setup` が追加する11件と一致する（SC-003）

### Implementation for User Story 2

- [x] T024 [US2] `ludas-rules.mjs` の `merge-deny` を実装する（contracts/ludas-rules-cli.md）。`permissions.deny` を和集合にし、項目は足されるだけで消えない。T023 を通す
- [x] T025 [US2] `plugins/ludas-harness/skills/setup/SKILL.md` に手順 6 を足す: `merge-deny` を実行し、「止める設定が実際に効くかは確認していません」と利用者に伝える（FR-009、U3）

**Checkpoint**: US1 と US2 が、どちらも単独で動く

---

## Phase 5: User Story 3 - anvil-harness の導入を前提にする (Priority: P2)

**Goal**: anvil-harness の導入手順が未実行なら、先に実行するよう案内して止まる。代行はしない。

**Independent Test**: anvil-harness の導入手順を実行していないプロジェクトで `setup` を実行すると、案内が出て、何も書かれない（quickstart の手順 3）。

### Tests for User Story 3

- [x] T026 [P] [US3] `tests/check-anvil.test.mjs`: `enabledPlugins` に `anvil-harness@anvil-marketplace` がない、`.specify/` がない、`permissions.deny` に `deny.json` の項目が欠けている、のそれぞれで、`ok: false` と、対応する不足が `missing` に入る。3つがすべて満たされていれば `ok: true` で `missing` が空。どちらも終了コード `0`。何も書き込まない（FR-010、SC-006、research R8）

### Implementation for User Story 3

- [x] T027 [US3] `ludas-rules.mjs` の `check-anvil` を実装する。T026 を通す
- [x] T028 [US3] `plugins/ludas-harness/skills/setup/SKILL.md` に手順 1 を足す: `check-anvil` を実行し、`ok: false` なら不足を示して「先に `/anvil-harness:setup` を実行してください」と案内して終わる。何も書かない。anvil-harness の導入手順を代わりに実行しない（FR-010）

**Checkpoint**: US1〜US3 が、それぞれ単独で動く

---

## Phase 6: User Story 4 - ECC の rules の出どころを記録する (Priority: P3)

**Goal**: ECC 由来の rules の、コピー元のタグとコミット、除外したファイル、手直しの内容を、記録から確認できる。

**Independent Test**: `plugins/ludas-harness/rules/SOURCE.md` を見て、出どころを特定できる（quickstart の手順 9）。

### Tests for User Story 4

- [x] T029 [P] [US4] `tests/source-record.test.mjs`: `SOURCE.md` が、タグ `v2.2.3` とコミット `c05b2d6614f62f6db0047669aa4eefb223d478f9` を含む。`rules/` 配下のすべての `.md` ファイルが、`SOURCE.md` の取り込み一覧に載っている（SC-005）。除外した4ファイル（`common/` の `agents.md`、`code-review.md`、`development-workflow.md`、`hooks.md`）とその理由が載っている。MIT ライセンスの表記がある。`rules/` 配下のすべての `.md` の相対リンクが、`rules/` の中の実在するファイルを指す（FR-018、CHK016）。`rules/` 配下に、`ecc:`、`planner`、`tdd-guide`、`code-reviewer`、`security-reviewer`、`build-error-resolver` などの ECC のエージェント名への言及がない（FR-007、CHK015）

### Implementation for User Story 4

- [x] T030 [US4] `plugins/ludas-harness/rules/SOURCE.md` を書く（research R6）。コピー元のリポジトリ、リリースタグ、コミット、取り込んだ日（2026-11-29）、取り込んだファイルの一覧、除外したファイルと理由、取り込み時の手直し（T007・T008 で控えた内容）、ECC のライセンス（MIT）の表記。rules の正はハーネス側にあり、ECC の更新に自動では追従しないことを明記する。T029 を通す。さらに、ECC の新しい版を取り込むときの更新手順（コピー元のタグとコミットの書き換え、除外と手直しの見直し）を1段落で書く（US4-2）。rules への以降の手直しは Git の履歴に任せ、`SOURCE.md` には、取り込み時の除外と手直しだけを書く（US4-3）

**Checkpoint**: すべてのストーリーが、それぞれ単独で動く

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: 全体の検証と、後始末

- [x] T031 [P] `README.md` を書く: ハーネスの目的、導入手順（`claude plugin marketplace add` と `claude plugin install ... --scope project`、`/ludas-harness:setup`）、ルートと取り込まれる rules の対応、Vulkan の指針は含まれないこと、Claude Code のみ検証済みで、Codex と Antigravity は将来の目標（未検証）であること（FR-013・FR-014）。anvil-harness の README にある「不具合修正のフロー」（`systematic-debugging` → `test-driven-development` → `requesting-code-review`）へのリンクと、憲法の同じ項目への参照も入れる。Windows ではセッション開始フックに bash（Git Bash か WSL）が要る場合があることも書く（エッジケース）
- [x] T032 `node --test（または npm test）` を実行し、すべて通ることを確かめる。`claude plugin validate` の両方を `--strict` で再実行する。あわせて、README、`SKILL.md`、`config/routes.json` の用語が `GLOSSARY.md` と合っているかを照合する（FR-015）
- [ ] T033 `specs/001-game-dev-harness/quickstart.md` の手順 1〜9 を、実際の空の対象プロジェクトで実行する。U1 と U2 は T022・T011 で確認済みのはずなので、ここでは通しで再確認し、結果が変わっていないことを `research.md` の「未解決の事項」と照らす。外れたときは、`allowCrossMarketplaceDependenciesOn` や rules の出力先を直す（直す内容は、テストを先に書く）。FR-003（エンジンのプラグインの確認・断った場合・失敗・取り除かない）の動きは、自動テストがないので、この手作業の確認で必ず見る。SC-001 もここで確かめる
  - 進捗（2026-11-29）: 手順 1（導入、U1）・2（Rust ルートの導入）・3（anvil 未実行の案内）・5（再実行は自動テストで確認）・8（止める設定、Vulkan の告知）を、`claude -p` と自動テストで確認した。未確認: Unity／Unreal のルートでのエンジンのプラグインの導入（手順 2・7）、ルートの選び直しと変更済みの rules の、実際の対話（手順 6・7）、`paths:` つきの rules の読み込み（手順 4）。
- [ ] T034 `specs/001-game-dev-harness/checklists/delivery-and-rules.md` の、T003 で決めなかった残りの項目を見直す。決まった内容は `spec.md` に反映する。特に、CHK003（変更済みの rules の新版を利用者がどう知るか）、CHK010・CHK011（エンジンのプラグインの導入失敗・無効化）。チェックを付けるのは、あなた（レビュー担当）
- [x] T035 `.specify/memory/constitution.md` の先頭の Sync Impact Report（HTML コメント）を削除する（コメントに書かれた指示）
- [ ] T036 `/speckit-converge` で、実装と `spec.md`・`plan.md`・`tasks.md` を突き合わせる。未実装の分があれば、`tasks.md` に追記して、実装に戻る

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1（Setup）**: 依存なし。すぐに始められる
- **Phase 2（Foundational）**: Phase 1 の完了に依存する。**すべてのストーリーをブロックする**。最初の T003 は、利用者（レビュー担当）の決定を待つ。T004 以降はその後に始める。T011（U2 の確認）は、US1 の実装（T016）の前に済ませる
- **Phase 3〜6（US1〜US4）**: Phase 2 の完了に依存する
- **Phase 7（Polish）**: 目的のストーリーの完了に依存する

### User Story Dependencies

- **US1（P1）**: Phase 2 の後に始められる。ほかのストーリーに依存しない。`apply` を実装する
- **US2（P1）**: Phase 2 の後に始められる。US1 とは別のコマンド（`merge-deny`）。ただし `SKILL.md`（T020）が先にないと、T025 は追記できない
- **US3（P2）**: Phase 2 の後に始められる。別のコマンド（`check-anvil`）。T028 は T020 の後
- **US4（P3）**: T006〜T008 の後に始められる。コードに依存しない

### Within Each User Story

- テストを先に書き、失敗を確かめてから、実装する（憲法 III）
- 同じファイル（`ludas-rules.mjs`、`SKILL.md`）を触るタスクは、並行にしない

### Parallel Opportunities

- Phase 1: T002 は T001 のあとで、他と並行できる
- Phase 2: T004・T005 は並行できる。T006 の後に、T007・T008 が続く（同じ rules を触るので、T007 → T008 の順）
- US1 のテスト: T012・T013・T014・T015 は、別のファイルなので並行できる
- US1 のマニフェスト: T018・T019 は並行できる
- US2・US3・US4 のテスト: T023・T026・T029 は、別のファイルなので並行できる
- US4 は、US1〜US3 とは別のファイルだけを触るので、並行して進められる

### Parallel Example: User Story 1

```text
# US1 のテストを、まとめて書く（別のファイル）:
T012 tests/plan-apply.test.mjs
T013 tests/route-change.test.mjs
T014 tests/modified-rules.test.mjs
T015 tests/manifest.test.mjs

# マニフェストを、まとめて書く:
T018 .claude-plugin/marketplace.json
T019 plugins/ludas-harness/.claude-plugin/plugin.json
```

---

## Implementation Strategy

### MVP First（US1 だけ）

1. Phase 1: Setup を完了する
2. Phase 2: Foundational を完了する（**重要**: 全ストーリーをブロックする）
3. Phase 3: US1 を完了する
4. **ここで止めて検証する**: `node --test（または npm test）`、`claude plugin validate`、quickstart の手順 1・2・5・6・7
5. 問題なければ、次に進む

### Incremental Delivery

1. Setup + Foundational → 基盤ができる
2. US1 → 単独でテストする → MVP
3. US2 → 止める設定が入る
4. US3 → anvil-harness の前提確認が入る
5. US4 → 出どころの記録が入る
6. 各ストーリーは、前のストーリーを壊さずに価値を足す

---

## Notes

- [P] のタスクは、別のファイルで、依存がない
- [Story] ラベルで、タスクとストーリーを対応づける
- 各ストーリーは、単独で完了し、検証できる
- テストが失敗することを確かめてから、実装する
- タスクごと、または論理的なまとまりごとに、コミットする（コミットはあなたの指示を待つ）
- チェックリストのチェックは、レビュー担当のあなたが付ける。実装が `tasks.md` のチェックと混ざらないよう、`/speckit-implement` は使わない

---

## Phase 8: Convergence

**Purpose**: `/speckit-converge`（2026-11-29）が見つけた、実装と spec・plan・tasks の差分。実装は `superpowers:test-driven-development` で進める（テストを先に書く）。

- [x] T037 [US1] `tests/route-change.test.mjs` に、前のルートのエンジンのプラグインに関するテストを先に書く: `plan` の出力が `previousEnginePlugin`（前のルートの `enginePlugin`。前のルートがない、または今回と同じルートなら `null`）を返す。unity から unreal へ選び直すと、`previousEnginePlugin.name` が `unity@unity-agent-plugin` になる。unity から unity の再実行では `null`。自作ゲームから選び直すときは `null` per FR-003 (partial)
- [x] T038 [US1] T037 の後に、`plugins/ludas-harness/scripts/ludas-rules.mjs` の `buildPlan` に `previousEnginePlugin` を足してテストを通し、`specs/001-game-dev-harness/contracts/ludas-rules-cli.md` の `plan` の出力例と説明に同じ項目を足す per FR-003 (partial)
- [x] T039 [US1] T038 の後に、`plugins/ludas-harness/skills/setup/SKILL.md` の手順 7 を直す: `plan` の `previousEnginePlugin` が `null` でなければ、`claude plugin list` でそのプラグインが入っているかを確かめ、入っていれば「残っています。不要ならご自身で取り除いてください」と知らせる（取り除かない）。`claude plugin validate plugins/ludas-harness --strict` を再実行する per FR-003 (partial)
- [x] T040 `tests/errors.test.mjs` に、想定外のエラーに関するテストを先に書く: `.claude/rules/ludas/common` がファイルである対象プロジェクトで `apply` を実行すると、終了コード 1、標準出力に `error` を持つ JSON が1つ出て、`.manifest.json` が作られない。`settings.json` が読めない状態での `merge-deny` も、同じく JSON の `error` と終了コード 1 を返す（既存の挙動の固定）per contracts/ludas-rules-cli.md (partial)
- [x] T041 T040 の後に、`plugins/ludas-harness/scripts/ludas-rules.mjs` の `main` を直す: `CliError` 以外の例外も捕まえ、`{ "error": <メッセージ> }` を標準出力に出して終了コード 1 にする（スタックトレースを出さない）。T040 を通し、`npm test` がすべて通ることを確かめる per contracts/ludas-rules-cli.md (partial)
- [x] T042 `specs/001-game-dev-harness/plan.md` の「Source Code」の構成に、リポジトリ直下の `package.json`（`npm test` を呼ぶだけの設定。外部パッケージなし）を追記し、理由（Node 22 で `node --test tests/` が動かないため）を一文で書く per plan: Structure Decision (unrequested)

---

## Phase 9: Code Review（superpowers:requesting-code-review、2026-11-29）

**Purpose**: レビューの指摘への対応。テストを先に書いて、失敗を確かめてから直した。

- [x] T043 [US1] C1（CRITICAL）: 導入記録のキーを信頼できないデータとして扱う。`../` を含むキー、絶対パス、バックスラッシュ区切り、`.md` で終わらないキー、空のキー、`.` は無視し、`rules/ludas` の外を変更・削除しない（`tests/safety.test.mjs`、`isSafeRuleKey`、`assertInside`）
- [x] T044 [US1] I1: ファイルであるべき場所がディレクトリやシンボリックリンクでも、コマンドが落ちず、触れない（`kindOf`）
- [x] T045 [US1] I2・I6: 導入記録を、ファイルを1つ書くたびに更新し、失敗したときは完了した分を `completed` で返す。原因を直して再実行すれば、続きから入る
- [x] T046 [US2] I3: `permissions` がオブジェクトでないとき、`merge-deny` は何も書かず終了コード 1
- [x] T047 [US3] I4: BOM つきの `settings.json` を読めるようにし、読めないときは `check-anvil` が「読めません」を不足として示す
- [x] T048 [US3] I5: `check-anvil` が見るのは、プロジェクトの `.claude/settings.json` だけであることを、README と `SKILL.md` に明記した
- [x] T049 軽微な指摘: 未使用の `rmSync` の import の削除、`removeEmptyDirs` の `relative()` 化、オプションの値の検査、テンプレートリテラルの生の改行の修正、`SKILL.md` に `--approve-removal` を付ける条件の明記
- [x] T050 決定（2026-11-29、レビューの I2 の提案）: 導入記録がなく、内容がハーネス側の現行版と同じファイルも、変更されたものとして扱う（FR-017 のまま、変更しない）。コードと仕様は、そのまま
- [ ] T051 判断待ち（レビューの軽微）: 大文字小文字を区別しないファイルシステムの扱い。シンボリックリンクは「触らない」にしたが、大文字小文字の違いだけのキーは未対応
