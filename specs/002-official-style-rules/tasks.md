---

description: "公式規約の取り込みと、ゲームサーバーのルートのタスク一覧"

---

# Tasks: 公式規約の取り込みと、ゲームサーバーのルート

**Input**: Design documents from `/specs/002-official-style-rules/`

**Prerequisites**: plan.md、spec.md、research.md、data-model.md、contracts/、quickstart.md

**Tests**: 憲法 III（テストファースト）により、テストを含める。各ストーリーで、テストを先に書き、失敗を確かめてから実装する（Red → Green → Refactor）。実装は `superpowers:test-driven-development` で進める。要約の「正確さ」だけは、機械では確かめられない（ADR-0003）ので、人が確かめるタスクを置く。すでに実装されている挙動を固定するだけのテスト（旧い導入先への再実行など）は、最初から通る。そのことを、タスクに書いた。

**Organization**: タスクはユーザーストーリー単位で分ける。ただし、日本語訳（US3）は、英語の rules が確定してから訳すので、US2 のあとになる。

## Format: `[ID] [P?] [Story] Description`

- **[P]**: 並行して実行できる（別のファイルで、未完了のタスクに依存しない）
- **[Story]**: タスクが属するストーリー（US1〜US5）
- 説明には、正確なファイルパスを含める

## Path Conventions

- プラグイン本体: `plugins/ludas-harness/`（`config/routes.json`、`rules/<セット>/`、`skills/setup/SKILL.md`）
- 日本語訳: `docs/rules-ja/<セット>/<ファイル名>.md`
- 開発用ツール: `tools/rules-ja.mjs`
- テスト: `tests/`
- 実行は、リポジトリ直下から `npm test`

## Phase 1: Setup（共通の土台）

**Purpose**: テストの補助とディレクトリを用意する

- [x] T001 [P] `tests/helpers.mjs` の `DEFAULT_RULES` に、偽のプラグイン置き場が8ルートのセットを持てるよう、`go/g.md`、`unity/u.md`、`unreal/r.md` を足す（既存のテストの期待は変えない。`unity` と `unreal` のルートの `ruleSets` は、US2 で変わる）
- [x] T002 [P] 空のディレクトリを作る: `plugins/ludas-harness/rules/go/`、`plugins/ludas-harness/rules/unity/`、`plugins/ludas-harness/rules/unreal/`、`docs/rules-ja/common/`、`docs/rules-ja/cpp/`、`docs/rules-ja/csharp/`、`docs/rules-ja/rust/`、`docs/rules-ja/go/`、`docs/rules-ja/unity/`、`docs/rules-ja/unreal/`、`tools/`

---

## Phase 2: Foundational（すべてのストーリーの前提）

**Purpose**: 既存の ECC 由来の rules の手直し（FR-024）と、Go の rules の取り込み。英語の rules の内容が確定する前に、訳（US3）を始めない

**⚠️ CRITICAL**: US1〜US5 は、このフェーズの完了に依存する

- [x] T003 `tests/source-record.test.mjs` を更新する（先に失敗させる）: (a) 取り込む ECC 由来の rules を、26ファイル（`common` 6、`cpp`・`csharp`・`rust`・`go` の各5）にする、(b) ECC を名指しする記述の検出を、導入先に入る rules（`SOURCE.md` を除く、`rules/<セット>/` の `.md`）すべてに適用し、パターンに `\bECC\b`、`ecc:`、エージェント名、`See skill` を含める（FR-024、SC-009）。期待: 既存9ファイルの10行と、Go の5ファイルの欠落で失敗する
- [x] T004 T003 の後に、既存の9ファイルから、`See skill: ...` の行を削除する（FR-024、research R10）。対象: `plugins/ludas-harness/rules/cpp/coding-style.md`（44行）、`cpp/patterns.md`（51）、`cpp/security.md`（51）、`cpp/testing.md`（44）、`csharp/security.md`（58）、`rust/coding-style.md`（151）、`rust/patterns.md`（168）、`rust/security.md`（140、141）、`rust/testing.md`（154）。末尾の空行が残らないようにする。削除した内容を、T039 の `SOURCE.md` 用に控える
- [x] T005 `affaan-m/ECC` のコミット `c05b2d6614f62f6db0047669aa4eefb223d478f9` の `rules/golang/` の5ファイル（`coding-style.md`、`hooks.md`、`patterns.md`、`security.md`、`testing.md`）を、`gh api` で取得して `plugins/ludas-harness/rules/go/` に置く。手直し: `coding-style.md`、`patterns.md`、`testing.md` の末尾の `## Reference`（`See skill: ...`）の節を削除し、`hooks.md` の「This file extends `common/hooks.md`」の行を削除する（research R7、FR-007）。手直しの内容を、T039 用に控える。T003 の ECC 由来26ファイルの検査が通ることを確かめる

**Checkpoint**: 既存の rules から、ECC への言及が消え、Go の ECC 由来の rules が入った。US1 から着手する

---

## Phase 3: User Story 1 - ゲームサーバーのプロジェクトに、言語を選んで導入する (Priority: P1) 🎯 MVP

**Goal**: 種別 → 言語の2段階で、ゲームサーバー（Go／C#／C++／Rust）を選べ、選んだ言語の rules だけが入る。エンジンのプラグインも Vulkan の告知もない。

**Independent Test**: 空の対象プロジェクトで、サーバーの4つの言語をそれぞれ選び、選んだ言語の rules だけが入ることを確かめる（quickstart の手順 1・2）。

### Tests for User Story 1（先に書き、失敗を確かめる）

- [x] T006 [P] [US1] `tests/foundation.test.mjs` を更新する: ルートが8つで、id が `unity`、`unreal`、`custom-cpp`、`custom-rust`、`server-go`、`server-csharp`、`server-cpp`、`server-rust`。サーバーの4ルートは、`ruleSets` が `common` と、それぞれ `go`／`csharp`／`cpp`／`rust`、`enginePlugin` が `null`、`notices` が空。Vulkan の告知を持つのは `custom-cpp` と `custom-rust` だけ。`enginePlugin` を持つのは `unity` と `unreal` だけ。期待: 8ルートでないため失敗する
- [x] T007 [P] [US1] `tests/plan-apply.test.mjs` を更新する: `EXPECTED` に、サーバーの4ルートを足す（`server-go` は `common/a.md`、`common/b.md`、`go/g.md`。`server-csharp` は `common/*` と `csharp/s.md`。`server-cpp` は `common/*` と `cpp/c.md`。`server-rust` は `common/*` と `rust/r.md`）。サーバーのルートで、`plan` の `enginePlugin` が `null`、`notices` が空であること。期待: 未知のルートとして失敗する
- [x] T008 [P] [US1] `tests/route-change.test.mjs` に、種別をまたぐ選び直しのテストを足す: `server-csharp` から `server-go`（`csharp/s.md` が `remove`、`go/g.md` が `add`、`common/*` は `noop`）、`custom-cpp` から `server-cpp`（すべて `noop`。承認は要らない）、`server-rust` から `server-go`。期待: 未知のルートとして失敗する

### Implementation for User Story 1

- [x] T009 [US1] `plugins/ludas-harness/config/routes.json` に、サーバーの4ルートを足す（data-model の Route の表のとおり）。`id` は `server-go`（`label`: ゲームサーバー（Go）、`ruleSets`: `common`、`go`）、`server-csharp`（`common`、`csharp`）、`server-cpp`（`common`、`cpp`）、`server-rust`（`common`、`rust`）。いずれも `notices` は空、`enginePlugin` は `null`。T006〜T008 を通す
- [x] T010 [US1] `plugins/ludas-harness/skills/setup/SKILL.md` の「ルートを選ばせる」を、`contracts/routes.md` のとおり、種別 → 言語の2段階に直す。種別は Unity／Unreal Engine／自作ゲーム／ゲームサーバー。言語は、自作ゲームで C++／Rust、ゲームサーバーで Go／C#／C++／Rust を聞き、Unity と Unreal Engine は聞かない。種別と言語から `--route` を組み立てる表を載せる。ゲームサーバーを選んだときは、「Unity や Unreal Engine の専用サーバーは、それぞれのエンジンのルートで扱う」と一文で伝える（FR-005）。選択の途中でやめたら何も導入せず、種別を選び直したら言語をやり直す（エッジケース）。自作ゲームのルートでだけ、Vulkan の告知が出ることも書く
- [x] T011 [US1] `claude plugin validate .claude-plugin/marketplace.json --strict` と `claude plugin validate plugins/ludas-harness --strict` を実行し、`npm test` が通ることを確かめる

**Checkpoint**: サーバーの4ルートが選べ、US1 が単独で動く。ここまでが MVP

---

## Phase 4: User Story 2 - 各ルートに、公式規約の要約が入る (Priority: P1)

**Goal**: 各ルートに、公式規約の要約が入る。要約は、出典の文を写さず、出典・ライセンス・優先順位を冒頭に持つ。

**Independent Test**: 8つのルートそれぞれで、入る要約が対応表どおりであること、7つの要約の形が契約どおりであること（quickstart の手順 1・3）。

### Tests for User Story 2（先に書き、失敗を確かめる）

- [x] T012 [P] [US2] `tests/official-rules.test.mjs`（新規）: 要約の7ファイル（`cpp/core-guidelines.md`、`csharp/ms-identifier-names.md`、`csharp/ms-coding-conventions.md`、`unity/unity-style.md`、`unreal/epic-coding-standard.md`、`rust/api-guidelines-naming.md`、`go/google-style.md`）が、`contracts/rules-file-formats.md` の検査を満たす: 先頭の `paths:` と1つ以上の glob、`> This file extends [common/coding-style.md](../common/coding-style.md)` の行（`unity`・`unreal` は、同じ形で、拡張する対象を明記）、`> **Source**:` の行に `https://` の URL（research R4 の URL と一致）、`> **License**:`、`> **Retrieved**:` に `YYYY-MM-DD`、`> **Precedence**:`、160行以下、`ECC` という語がない。期待: 7ファイルがないため失敗する。要約の本文の規則（`- ` で始まる箇条書き）が、すべて末尾に、出典の節を示す括弧つきの引用を持つこと（FR-014）
- [x] T013 [P] [US2] `tests/foundation.test.mjs` と `tests/plan-apply.test.mjs` を更新する: `unity` ルートの `ruleSets` が `common`、`csharp`、`unity`、`unreal` ルートが `common`、`cpp`、`unreal`。`ruleSets` が指す7つのセット（`common`、`cpp`、`csharp`、`rust`、`go`、`unity`、`unreal`）が `rules/` 直下に実在する。偽のプラグイン置き場で、`unity` ルートに `unity/u.md`、`unreal` ルートに `unreal/r.md` が `add` される。期待: 失敗する

### Implementation for User Story 2

各ファイルは、出典を読み、自分の言葉で要約する（原文を写さない: FR-008）。原文として書いてよいのは、ルール ID、見出し、識別子、10語未満の用語だけ。範囲は research R4、冒頭の形は `contracts/rules-file-formats.md`、行数は160行以下（目安150行）。

- [x] T014 [P] [US2] `plugins/ludas-harness/rules/cpp/core-guidelines.md`: C++ Core Guidelines（https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines ）の I・F・C・R・ES・E・NL・CP を要約する。引用は、ルール ID（例: `F.15`）。License は、Standard C++ Foundation の独自ライセンス（個人・社内利用に限る）と、変更した旨。`paths:` は既存の `cpp/*.md` と同じ。Precedence: engine-specific rules > this file > the `coding-style.md` of this set
- [x] T015 [P] [US2] `plugins/ludas-harness/rules/csharp/ms-identifier-names.md`: Microsoft の C# の識別子名（https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/identifier-names ）を要約する。引用は見出し。License は CC BY 4.0（出典: dotnet/docs）と、変更した旨。`paths:` は `**/*.cs`、`**/*.csx`
- [x] T016 [P] [US2] `plugins/ludas-harness/rules/csharp/ms-coding-conventions.md`: Microsoft の Common C# code conventions（https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/coding-conventions ）の、言語の指針とスタイル（コメント、レイアウト）を要約する。セキュリティの節は除く。引用は見出し。License は CC BY 4.0
- [x] T017 [P] [US2] `plugins/ludas-harness/rules/unity/unity-style.md`: Unity の記事（https://unity.com/ja/how-to/naming-and-code-style-tips-c-scripting-unity ）の、識別子名、ケーシング、フィールド、列挙、クラスとインターフェース、メソッド、イベント、名前空間、プレフィックスを要約する。引用は見出し（日本語の原文のまま）。License は、「転記を許す表示を確認できていない。要約であり、原文ではない」と書く。Precedence: this file > the language's official rules (csharp) > the `coding-style.md`。`paths:` は `**/*.cs`
- [x] T018 [P] [US2] `plugins/ludas-harness/rules/unreal/epic-coding-standard.md`: Epic の UE C++ コーディング規約（https://dev.epicgames.com/documentation/unreal-engine/epic-cplusplus-coding-standard-for-unreal-engine ）の、命名規則、移植可能な C++、標準ライブラリ、コメント、`const`、C++11 以降の記法、コードのフォーマットを要約する。「インクルーシブな言葉の選択」は除く。引用は見出し。License は T017 と同じ書き方。Precedence は T017 と同じ形（cpp）。`paths:` は `**/*.cpp`、`**/*.h`、`**/*.hpp`、`**/*.Build.cs`、`**/*.Target.cs`
- [x] T019 [P] [US2] `plugins/ludas-harness/rules/rust/api-guidelines-naming.md`: Rust API Guidelines の命名（https://rust-lang.github.io/api-guidelines/naming.html ）を要約する。引用は、チェックリスト ID（例: `C-CASE`）。License は Apache-2.0／MIT。`paths:` は `**/*.rs`
- [x] T020 [P] [US2] `plugins/ludas-harness/rules/go/google-style.md`: Google の Go スタイルガイドの Guide と Decisions（https://google.github.io/styleguide/go/ ）を要約する。Best Practices は含めない。引用は `Guide: ...`／`Decisions: <章> > <節>`。License は CC BY 3.0。`paths:` は `**/*.go`、`**/go.mod`
- [x] T021 [US2] `plugins/ludas-harness/config/routes.json` の `unity` ルートの `ruleSets` に `unity`、`unreal` ルートの `ruleSets` に `unreal` を足す。T012・T013 を通す
- [x] T022 [US2] `npm test` と、`wc -l plugins/ludas-harness/rules/*/*.md` で、160行を超えるファイルがないことを確かめる。超えていれば、要点に絞って直す
- [x] T023 [US2] 訳を始める前に、人が、要約の正確さを、出典と見比べて確かめる（research U3、quickstart の手順 8）: 7つの要約ファイルそれぞれについて、規則の項目を3つ選び、末尾の引用を頼りに、出典の該当箇所と見比べる。要約が出典の趣旨と合っていること、出典の文を写していないことを確認する。誤りは、要約を直す（日本語訳も、`stamp` で更新する）。この確認を、日本語訳（T027〜T032）より前に済ませる（確認で要約を直すと、訳も作り直しになるため）。直したときは、要約のファイルを英語版の正とし、訳は、そのあとで作る
  - 支援（2026-11-29）: 人が見る前に、検証用のエージェントが、読み取り専用で、出典と見比べた。C++（69項目中6件）、Unreal（94項目中5件）、Unity（45項目中5件）、Go（79項目中15件。担当は大半の節を出典を読まずに書いたと報告していた）の問題を、訂正した（出典にない断定、他の文書の内容、節の取り違え、原文のタイトルに近い言い回し）。C#（2ファイル）と Rust は、出典の markdown 全体を読んで書かれ、語の並びの一致も0件。人による確認は、まだ。確認が済むまで、要約7ファイルの訳（T027〜T032 のうち該当分）は始めない
  - 確認（2026-11-29）: 利用者が、7ファイルを出典と見比べ、「確認済み」と回答した。これを受けて、要約7ファイルの訳に進む

**Checkpoint**: 8ルートの rules が、対応表どおりに入る。US1 と US2 が、それぞれ単独で動く

---

## Phase 5: User Story 3 - rules の日本語訳を読む (Priority: P2)

**Goal**: `rules/` 以下の33ファイルすべてに、日本語訳がある。英語版が変わって、訳が古いままなら、検出される。

**Independent Test**: 33ファイルに訳があること、英語版を変えると訳が「古い」と検出されること（quickstart の手順 4）。

### Tests for User Story 3（先に書き、失敗を確かめる）

- [x] T024 [P] [US3] `tests/translation.test.mjs`（新規）: `rules/<セット>/*.md`（`SOURCE.md` を除く、33ファイル）それぞれに、`docs/rules-ja/<セット>/<同じファイル名>.md` がある。1行目が `<!-- source: rules/<セット>/<ファイル名> · source-sha256: <64桁の16進数> -->` の形で、パスが訳のパスと一致し、ハッシュが現在の英語版の `hashContent` と一致する。2行目に「英語の rules が正で、これは参考訳です」を含む。対応する英語版がない訳がない。導入先（`plan` の `actions` と `apply` の結果）に `docs` のファイルが含まれない。失敗メッセージに、期待する1行目を出す。期待: 訳がないため失敗する
- [x] T025 [P] [US3] `tests/rules-ja-tool.test.mjs`（新規）: `tools/rules-ja.mjs` の `check`（`--root <ディレクトリ>` で、一時ディレクトリの `rules/` と `docs/rules-ja/` を検査する）が、欠けている、または古い訳があるとき終了コード `1`、すべて最新なら `0`。`stamp <セット>/<ファイル名>` が、訳の1行目のハッシュだけを書き換え、本文を変えない。訳がないファイルへの `stamp` は終了コード `1`。期待: ツールがないため失敗する

### Implementation for User Story 3

- [x] T026 [US3] `tools/rules-ja.mjs` を実装する（`contracts/rules-file-formats.md` の「開発用ツール」）。`check` と `stamp` の2コマンド。ハッシュは、`plugins/ludas-harness/scripts/ludas-rules.mjs` の `hashContent` を import して再利用する。外部パッケージは使わない。T025 を通す
- [x] T027 [P] [US3] `docs/rules-ja/common/` に、`rules/common/` の6ファイル（`coding-style`、`git-workflow`、`patterns`、`performance`、`security`、`testing`）の日本語訳を作る。地の文だけを訳し、コード、識別子、ツール名、出典のタイトルは原文のまま。冒頭の2行（出典とハッシュ、注記）を付け、`node tools/rules-ja.mjs stamp` でハッシュを入れる
- [x] T028 [P] [US3] `docs/rules-ja/cpp/` に、`rules/cpp/` の6ファイル（ECC 由来5 ＋ `core-guidelines`）の日本語訳を作る。T027 と同じ方針
- [x] T029 [P] [US3] `docs/rules-ja/csharp/` に、`rules/csharp/` の7ファイル（ECC 由来5 ＋ `ms-identifier-names`、`ms-coding-conventions`）の日本語訳を作る。T027 と同じ方針
- [x] T030 [P] [US3] `docs/rules-ja/rust/` に、`rules/rust/` の6ファイル（ECC 由来5 ＋ `api-guidelines-naming`）の日本語訳を作る。T027 と同じ方針
- [x] T031 [P] [US3] `docs/rules-ja/go/` に、`rules/go/` の6ファイル（ECC 由来5 ＋ `google-style`）の日本語訳を作る。T027 と同じ方針
- [x] T032 [P] [US3] `docs/rules-ja/unity/unity-style.md` と `docs/rules-ja/unreal/epic-coding-standard.md` の日本語訳を作る。T027 と同じ方針
- [x] T033 [US3] `node tools/rules-ja.mjs check` が、33ファイルすべて「最新」と表示し、`npm test` が通ることを確かめる

**Checkpoint**: 33ファイルの訳があり、鮮度が検査される

---

## Phase 6: User Story 4 - 導入済みの対象プロジェクトに、新しい rules が届く (Priority: P2)

**Goal**: 旧い版で導入した対象プロジェクトに、新しい版で再実行すると、新しい rules が追加され、変更済みのファイルは守られる。版は `0.2.0`。

**Independent Test**: 旧い導入先に再実行し、`add` と `update` がデータモデルの表どおりで、変更したファイルが変わらないこと（quickstart の手順 5）。

### Tests for User Story 4

- [x] T034 [P] [US4] `tests/upgrade.test.mjs`（新規）: 偽の旧いプラグイン置き場（`common/a.md`、`csharp/s.md`（`See skill:` の行つき）など）で `unity` を導入し、1つのファイルを導入先で変更する。偽の新しいプラグイン置き場（`csharp/s.md` の行を除去、`csharp/ms.md` と `unity/u.md` を追加）に差し替えて `plan` と `apply` を実行する。期待: 新しいファイルは `add`、行を除去した未変更ファイルは `update`、変更したファイルは `keep-modified` で内容が変わらない（SC-005）。（既存の仕組みを固定する回帰テストなので、最初から通る。通らなければ、既存の挙動の不具合）
- [x] T035 [P] [US4] `tests/manifest.test.mjs` を更新する: プラグインの版が `0.2.0`（FR-020）。期待: `0.1.0` のため失敗する

### Implementation for User Story 4

- [x] T036 [US4] `plugins/ludas-harness/.claude-plugin/plugin.json` の `version` を `0.2.0` にする。T035 を通す
- [x] T037 [US4] `README.md` に、更新の手順の節を足す（FR-019）: プラグインを更新し（`claude plugin marketplace update ludas-marketplace`、`claude plugin update ludas-harness@ludas-marketplace --scope project`）、`/ludas-harness:setup` を再実行する。変更した rules は残ること、版が上がらないと更新が届かないこと（`0.2.0`）も書く

**Checkpoint**: 旧い導入先への再実行が、検証され、版が上がった

---

## Phase 7: User Story 5 - 要約の出どころと正確さを確認する (Priority: P3)

**Goal**: 7つの出典と、ECC 由来の26ファイルの出どころが、`SOURCE.md` に記録される。

**Independent Test**: `SOURCE.md` から、7つの出典の URL、ライセンス、取得した日と、ECC の26ファイルを特定できる（quickstart の手順 6）。

### Tests for User Story 5

- [x] T038 [P] [US5] `tests/source-record.test.mjs` に、`SOURCE.md` の検査を足す: 「公式規約」の節があり、7つの出典それぞれの URL（research R4 と一致）、ライセンス、取得した日（`YYYY-MM-DD`）がある。「ECC 由来」の節に、26ファイルすべてが載っている。取り込み時の手直しに、`See skill` の除去と、Go の手直しが載っている。`rules/` の33ファイルすべてが、一覧に載っている。期待: 失敗する

### Implementation for User Story 5

- [x] T039 [US5] `plugins/ludas-harness/rules/SOURCE.md` を、3つの節（ECC 由来、公式規約、更新の手順）に書き直す（data-model の SourceRecord）。ECC 由来: 一覧を26にし、T004・T005 で控えた手直しを足す。公式規約: 7つの出典の URL、ライセンス、取得した日（要約を書いた日）、範囲、要約ファイル。T038 を通す

**Checkpoint**: すべてのストーリーが、それぞれ単独で動く

---

## Phase 8: Polish & Cross-Cutting Concerns

**Purpose**: 文書の更新、実際の動作の確認、人による確認、後始末

- [x] T040 [P] `README.md` を更新する（FR-022）: ルートの表を8つ（種別と言語）に直し、サーバーのルートの説明（専用サーバーは、それぞれのエンジンのルートで扱う）、日本語訳の場所（`docs/rules-ja/`。英語が正）、公式規約が「要約」であること（出典とライセンスは、各ファイルと `SOURCE.md`）を書く
- [x] T041 [P] 機能 001 の `specs/001-game-dev-harness/spec.md`（FR-004、FR-005、FR-006 など）、`data-model.md`（Route の表）、`contracts/ludas-rules-cli.md`、`contracts/manifests.md`、`quickstart.md` の、ルートが4つであることに関わる記述を、8つのルートに合わせる（FR-022）。`tasks.md`（完了した作業の記録）は更新しない
- [x] T042 SC-008 を確かめる: `grep -rn "4つのルート\|ルートは4つ\|custom-rust" README.md plugins/ludas-harness/skills specs/001-game-dev-harness`（`tasks.md` を除く）で、4つであることを前提にした記述が残っていないことを確認し、残っていれば直す。`tests/` に、4ルートを前提にした期待値が残っていないことも確かめる
- [x] T043 実際の動作を確かめる（research U4、quickstart の手順 2）: このリポジトリをローカルのマーケットプレイスとして追加して、一時プロジェクトに導入し、`/ludas-harness:setup` を `claude -p` で実行する。種別 → 言語の2段階で聞かれること、ゲームサーバー（Go）を選ぶと `common/` と `go/` が入り、エンジンのプラグインも Vulkan の告知もないことを確認する。確認後、追加したマーケットプレイスと導入を取り除く
  - 進捗（2026-11-29）: `claude -p` で、種別を指定しないと、最初に種別（4つ）を聞き、何も書かないこと。ゲームサーバー（C#）を指定すると、`server-csharp` として共通と C# の13ファイルが入り、Unity 用の rules、エンジンのプラグイン、Vulkan の告知がないことを確認した。確認用のマーケットプレイスと導入は、取り除いた。未確認: ゲームサーバー（Go、C++、Rust）の個別の対話（自動テストでは確認済み）
- [x] T044 `npm test`、`node tools/rules-ja.mjs check`、`claude plugin validate`（マーケットプレイスとプラグイン、`--strict`）を実行し、すべて通ることを確かめる。`plugins/ludas-harness/rules/*/*.md` に、`ECC` という語と `See skill` がないことを `grep` でも確かめる（SC-009）。あわせて、(a) `git diff --numstat` で、既存の ECC 由来のファイル（T004 で触った9ファイル）の変更が、削除だけ（追加0行）であること（FR-013）、(b) README、`plugins/ludas-harness/skills/setup/SKILL.md`、`plugins/ludas-harness/config/routes.json`、要約7ファイルに、`GLOSSARY.md` の「Avoid」の語（例: セットアップ、インストール、バックエンド、サーバーサイド、公式ルール、スタイルガイド）がないこと（FR-023）を、`grep` で確かめる
  - 結果（2026-11-29）: `npm test` 213件が通過、`node tools/rules-ja.mjs check` は33ファイルすべて最新、`claude plugin validate`（マーケットプレイスとプラグイン、`--strict`）は通過。導入先に入る rules に、`ECC` という語と `See skill` は0件。T004 で触った9ファイルの変更は、削除だけ（追加0行）。README、`SKILL.md`、`routes.json` に、用語集の「Avoid」語は0件
- [ ] T045 レビュー担当（利用者）が、チェックリスト `specs/002-official-style-rules/checklists/summaries-routes-upgrade.md` の17項目を見直し、問題がなければチェックを付ける。チェックを付けるのは、利用者である
- [ ] T046 `/speckit-converge` で、実装と `spec.md`・`plan.md`・`tasks.md` を突き合わせる。未実装の分があれば、`tasks.md` に追記して、実装に戻る
- [x] T047 `superpowers:requesting-code-review` で、レビューに出す。指摘のうち、Critical と Important は、テストを先に書いて直す

---

## Dependencies & Execution Order

### Phase Dependencies

- **Phase 1（Setup）**: 依存なし。T001・T002 は並行できる
- **Phase 2（Foundational）**: Phase 1 の後。T003 → T004、T005 の順（T003 が先に失敗する）。**すべてのストーリーをブロックする**
- **Phase 3〜7（US1〜US5）**: Phase 2 の後
- **Phase 8（Polish）**: 目的のストーリーの完了後

### User Story Dependencies

- **US1（P1）**: Phase 2 の後に始められる。ほかのストーリーに依存しない（サーバーのルートは、既存のセットだけで動く）
- **US2（P1）**: Phase 2 の後に始められる。US1 とは別のファイル（`routes.json` の別の行）。ただし、T021 は T009 の後（同じファイル）
- **US3（P2）**: **US2 と、要約の確認（T023）の後**（英語の rules が確定してから訳す）。T026 → T027〜T032 → T033。T026（ツール）とテスト（T024・T025）は、確認の前に進めてよい
- **US4（P2）**: T036 は、US2・US3 とは独立。T034 は、US2 の後に書くと、実際の rules に近づく
- **US5（P3）**: T039 は、T004・T005（手直しの控え）と、T014〜T020（要約の完成）の後

### Within Each User Story

- テストを先に書き、失敗を確かめてから、実装する（憲法 III）
- 同じファイル（`routes.json`、`SKILL.md`、`README.md`、`SOURCE.md`）を触るタスクは、並行にしない

### Parallel Opportunities

- Phase 1: T001・T002
- US1 のテスト: T006・T007・T008（別のファイル）
- US2 のテスト: T012・T013。要約7ファイル: T014〜T020（別のファイル。出典の取得も別）
- US3 のテスト: T024・T025。訳: T027〜T032（別のディレクトリ）
- US4 のテスト: T034・T035
- Polish: T040・T041

### Parallel Example: User Story 2

```text
# 7つの要約を、まとめて書く（別のファイル）:
T014 plugins/ludas-harness/rules/cpp/core-guidelines.md
T015 plugins/ludas-harness/rules/csharp/ms-identifier-names.md
T016 plugins/ludas-harness/rules/csharp/ms-coding-conventions.md
T017 plugins/ludas-harness/rules/unity/unity-style.md
T018 plugins/ludas-harness/rules/unreal/epic-coding-standard.md
T019 plugins/ludas-harness/rules/rust/api-guidelines-naming.md
T020 plugins/ludas-harness/rules/go/google-style.md
```

---

## Implementation Strategy

### MVP First（US1 だけ）

1. Phase 1・2: 土台と、既存の rules の手直し
2. Phase 3: US1（サーバーの4ルートと、2段階の `setup`）
3. **ここで止めて検証する**: `npm test`、`claude plugin validate`、quickstart の手順 1・2

### Incremental Delivery

1. Setup + Foundational → 既存の rules から ECC への言及が消える（FR-024）
2. US1 → サーバーのルートが選べる → MVP
3. US2 → 公式規約の要約が入る
4. US3 → 日本語訳が揃う
5. US4 → 版が `0.2.0` になり、旧い導入先に届く
6. US5 → 出どころが記録される
7. Polish → 文書、実際の動作、人による確認

---

## Notes

- [P] のタスクは、別のファイルで、依存がない
- 要約（T014〜T020）は、出典を読んで書く。原文を写さない（FR-008、ADR-0003）。日本語の出典（Unity、Epic、Microsoft）は、日本語で読み、要約は英語で書く
- 日本語訳（T027〜T032）は、数が多い（33ファイル）。セットごとに並行して進められる
- T045（あなたのレビュー）と T023（要約の正確さの確認）は、人の作業である。チェックを付けるのは、あなたである
- タスクごと、または論理的なまとまりごとに、コミットする（コミットはあなたの指示を待つ）

---

## Phase 9: Code Review（superpowers:requesting-code-review、2026-11-29）

**Purpose**: レビューの指摘（Critical 0、Important 5、Minor 数件）への対応。再現できるものは自分で確かめ、テストを先に書いて、失敗を確かめてから直した。

- [x] T048 `plugins/ludas-harness/skills/setup/SKILL.md` の `description`（スキルの一覧に出る説明）が、4つのルートのままだった。種別と言語の2段階、ゲームサーバーに触れる形に直した。README・`SKILL.md` の表と `routes.json` の食い違いを検出する `tests/docs-routes.test.mjs`（19件）を足した（I1、I3: FR-022、SC-008）
- [x] T049 `tools/rules-ja.mjs check` が、存在しない `--root` や、rules が1つもない root で、「最新（0ファイル）」と終了コード 0 を返していた（再現済み）。エラーにし、`--root` に値がないときも、エラーにした。`stamp` は、`..`、絶対パス、`.md` 以外を拒み、バックスラッシュ区切りは `/` に直す（I2）
- [x] T050 要約の引用（FR-014）が、どんな括弧でも通っていた。出典ごとの形（C++ はルール ID、Rust は `C-xxx`、Go は `Guide:`／`Decisions:`、C#・Unity・Unreal は、出典に実在する見出しの一覧）で検査する（I4）
- [x] T051 C# の要約2つに、ドキュメントのサンプル専用の項目（構文説明の1文字名、名前空間の修飾、符号なし型、`/* */`）があった。外し、冒頭に注記（`**Scope note**`）を足した。日本語訳も合わせて直し、ハッシュを更新した（I5）
- [x] T052 ECC を名指しする記述の検出に、`Everything Claude Code` と `affaan` を足した（Minor）
- [ ] T053 判断待ち（レビューの Minor）: `.gitattributes` がなく、Windows の checkout で rules が CRLF になる。ハッシュは改行をそろえるので、安全。入れるかどうかは、利用者の判断
- [ ] T054 判断待ち（レビューの Minor）: 旧い導入先への再実行のテスト（`tests/upgrade.test.mjs`）が、偽の rules で、実際の 0.1.0 のファイルを使わない。実際のファイルでの確認は、手動（quickstart の手順 5）

