# Feature Specification: anvil-harness 0.6.0 に合わせた、止める対象の一覧の見直し

**Feature Branch**: `feature/deny-based-on-0-6-0`

**Created**: 2026-12-18

**Status**: Draft

**Input**: User description: "anvil-harness 0.6.0 に合わせて、止める対象の一覧（deny.json）を見直す（機能 015）。anvil-harness 0.6.0 は、spec-kit の更新で上流から無くなった `Skill(speckit-taskstoissues)` を、止める対象の一覧から外した。ludas-harness の一覧と基準の版（basedOn）を合わせる。"

## Clarifications

### Session 2026-12-18

- Q: すでに `Skill(speckit-taskstoissues)` を `permissions.deny` に持つ導入先で、setup を再実行したとき、その 1 件をどう扱うか？ → A: 外す。setup が、以前の一覧にあって新しい一覧にない項目（今回は `Skill(speckit-taskstoissues)` の 1 件）を、導入先の `permissions.deny` から外す。外すのは、その項目だけで、ユーザーが自分で足したほかの設定は、消さない
- Q: 導入先の人は、更新の確認（check-update）で、止める対象の一覧が変わったことを、どう知るか？ → A: CHANGELOG.md の要約だけで伝える。0.15.0 の項目に、一覧から 1 件が外れることと、setup の再実行で導入先から外れることを書く。check-update のスクリプトとスキルの文言は、変えない（check-update は、すでに版ごとの要約を示し、更新の手順の最後に setup の実行を案内する）

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 止める対象の一覧が、anvil-harness 0.6.0 と同じになる (Priority: P1)

ludas-harness の setup は、anvil-harness の setup が追加する「開発フローで使わないスキル」の一覧を、導入先の `permissions.deny` に足す。anvil-harness 0.6.0 では、この一覧から `Skill(speckit-taskstoissues)` が外れた（上流の spec-kit から無くなったため）。ludas-harness の一覧は、まだ 0.5.0 を基準にした 13 件で、この 1 件を含む。一覧を 0.6.0 に合わせて 12 件にし、基準の版も 0.6.0 にする。

**Why this priority**: 一覧は、ludas-harness が anvil-harness に追随している、という約束の中心である。ずれたままだと、存在しないスキルを止める設定が、導入先に増え続ける。

**Independent Test**: ludas-harness の一覧と、anvil-harness 0.6.0 の setup の一覧を比べる。同じ 12 件であり、基準の版が 0.6.0 である。

**Acceptance Scenarios**:

1. **Given** 直したあとの ludas-harness、**When** 止める対象の一覧を読む、**Then** anvil-harness 0.6.0 の一覧と同じ 12 件で、`Skill(speckit-taskstoissues)` を含まない。
2. **Given** 直したあとの ludas-harness、**When** 一覧の基準の版を読む、**Then** 0.6.0 である。
3. **Given** `permissions.deny` を持たない導入先、**When** setup が止めるスキルを足す、**Then** 12 件が書かれる。

---

### User Story 2 - このリポジトリ自身の設定も、同じ一覧になる (Priority: P1)

このリポジトリ（ludas-harness の開発用）の `.claude/settings.json` にも、`Skill(speckit-taskstoissues)` が入っている。一覧と同じ変更で、外す。

**Why this priority**: このリポジトリ自身の設定は、開発中の Claude Code が読む。一覧と食い違うと、存在しないスキルを止める設定が、開発用の設定に残る。いまは、この 2 つが同じであることを見張るテストがないので、同じ変更で、見張るテストも足す。

**Independent Test**: `.claude/settings.json` の `permissions.deny` と、ludas-harness の一覧を比べる。同じ内容である。

**Acceptance Scenarios**:

1. **Given** 直したあとのこのリポジトリ、**When** `.claude/settings.json` の `permissions.deny` を読む、**Then** ludas-harness の一覧と同じ内容で、`Skill(speckit-taskstoissues)` を含まない。
2. **Given** 同じ設定ファイル、**When** `permissions.deny` 以外の設定を比べる、**Then** 変わっていない。

---

### User Story 3 - 導入済みの設定と、更新の確認が、一覧の変更に対して決まった動きをする (Priority: P2)

すでに ludas-harness を導入したプロジェクトの `.claude/settings.json` には、`Skill(speckit-taskstoissues)` が入っている。setup は、足りない分を足し、ユーザーが自分で足した設定を消さない（機能 009 までの方針）。一覧から外れた 1 件は、clarify で決めたとおり、setup が導入先から外す。更新の確認（check-update）は、CHANGELOG.md の要約で、この変更を伝える（clarify で決めた）。

**Why this priority**: 導入先の設定は、ユーザーのものである。一覧を変えたときに、何が起き、何が起きないかを決めておかないと、導入先の人が、更新で何をすべきか分からない。

**Independent Test**: `Skill(speckit-taskstoissues)` を含む `permissions.deny` を持つ導入先に、setup を実行する。外れた 1 件だけが外れ、ほかの設定は残る。CHANGELOG.md の要約に、この変更と、setup の再実行で外れることが書かれている。

**Acceptance Scenarios**:

1. **Given** `Skill(speckit-taskstoissues)` を含む `permissions.deny` を持つ導入先、**When** setup の止める設定の追加を実行する、**Then** `Skill(speckit-taskstoissues)` が外れ、一覧の 12 件が揃う。ユーザーが自分で足した、ほかの設定は、そのまま残る。
2. **Given** 同じ導入先、**When** 導入先の確認（check-anvil）を実行する、**Then** 一覧から外れた 1 件が残っていることは、不足として報告されない。
3. **Given** 版 0.14.0 を導入した導入先、**When** 更新の確認（check-update）を実行する、**Then** 版ごとの要約として、0.15.0 の項目（一覧から 1 件が外れること、setup の再実行で導入先から外れること）が示される。更新の確認のスクリプトとスキルの文言は、変わらない。

---

### User Story 4 - 版と記録が、変更に合っている (Priority: P2)

一覧の変更は、導入先に届く変更である。プラグインの版を上げ、README と CHANGELOG.md に要約を足す。

**Why this priority**: 版を上げないと、導入済みのプロジェクトに更新が届かない。CHANGELOG.md は、更新の確認が読む。

**Independent Test**: 版、README、CHANGELOG.md が、新しい内容になっている。

**Acceptance Scenarios**:

1. **Given** 直したあとのプラグイン、**When** 版を読む、**Then** 0.15.0 である。
2. **Given** README と CHANGELOG.md、**When** 新しい版の項目を読む、**Then** 一覧から 1 件が外れたこと、基準の版が 0.6.0 になったこと、導入先への影響が書かれている。

---

### Edge Cases

- 導入先の `.claude/settings.json` に残っている `Skill(speckit-taskstoissues)` は、setup が外す（clarify で決めた）。外すのは、以前の一覧にあって新しい一覧にない項目だけである。ユーザーが自分で足した、一覧にない設定（たとえば別のスキルを止める設定）は、消さない。同じ文字列を、ユーザーが自分で足していた場合も、外れた項目として外す（区別できないため）。
- 外す処理は、一覧に入ったことのない項目を、外してはならない。外れた項目の一覧が、配列でない、または、いまの一覧と同じ項目を含むときは、何も書かずにエラーにする（一覧の誤りを、導入先に持ち込まない）。結果の外した項目は、重複なしで報告する。`permissions.deny` に項目がない導入先、`.claude/settings.json` がない導入先でも、エラーにならない。
- `.specify/memory/constitution.md` の「GitHub の Issue 化には `/speckit-github-taskstoissues` を使う。非推奨の `speckit-taskstoissues` は…」という記述は、変えない。`speckit-github-taskstoissues` は、止める対象に入れない（開発フローで使う）。
- 過去の仕様（`specs/001-game-dev-harness/tasks.md` など）に `speckit-taskstoissues` の言及があるが、変えない。
- ludas-harness の一覧の基準の版（basedOn）と、導入済みの anvil-harness の版の食い違いを見張る仕組みが、すでにあるか。ない場合に足すかは、plan で調べて決める。
- 一覧を読む箇所（setup の止める設定の追加、導入先の確認、更新の確認）と、その期待値を持つテストは、同じ変更で直す。直し忘れると、テストが失敗する。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: ludas-harness の止める対象の一覧は、anvil-harness 0.6.0 の setup が追加する一覧と同じ 12 件でなければならない。`Skill(speckit-taskstoissues)` を含んではならない。
- **FR-002**: 一覧の基準にする anvil-harness の版は、0.6.0 でなければならない。
- **FR-003**: このリポジトリの `.claude/settings.json` の `permissions.deny` から、`Skill(speckit-taskstoissues)` を外さなければならない。それ以外の設定は、変えてはならない。このリポジトリの `permissions.deny` が、ludas-harness の一覧と同じ内容であることを、テストで見張らなければならない。
- **FR-004**: 一覧を読む箇所（導入先への止める設定の追加、導入先の確認、更新の確認）と、一覧や基準の版の期待値を持つテストは、新しい一覧で動くように、同じ変更で直さなければならない。
- **FR-005**: setup は、導入先の `permissions.deny` から、以前の一覧にあって新しい一覧にない項目（`Skill(speckit-taskstoissues)`）を外さなければならない。外すのは、その項目だけで、ユーザーが自分で足したほかの設定は、消してはならない。外した項目は、setup の結果に報告しなければならない（足した項目の報告と並べる）。この動きは、テストで見張らなければならない。
- **FR-006**: 一覧が変わったことは、CHANGELOG.md の 0.15.0 の項目の要約で、導入先に伝えなければならない（一覧から 1 件が外れること、setup の再実行で導入先から外れること）。更新の確認（check-update）のスクリプトとスキルの文言は、変えてはならない。CHANGELOG.md の 0.15.0 の項目が、この 2 点を含むことを、テストで見張らなければならない（更新の確認が要約を示す動きは、既存のテストが見張っている）。
- **FR-007**: 憲法（`.specify/memory/constitution.md`）、過去の仕様（001〜014）、rules と日本語訳（`rules-ja`）、ルートの定義（`routes.json`）は、変えてはならない。`Skill(speckit-github-taskstoissues)` を、止める対象に足してはならない。
- **FR-008**: プラグインの版は、0.14.0 から 0.15.0 に上げなければならない（上げないと、導入済みのプロジェクトに更新が届かない）。
- **FR-009**: README と CHANGELOG.md に、新しい版の要約（一覧から 1 件が外れたこと、基準の版が 0.6.0 になったこと、setup の再実行で導入先から外れること。この 1 件と同じ文字列を、ユーザーが自分で足していた場合も外れること）を足さなければならない。README の版ごとの段落と、CHANGELOG.md の項目の書き方は、機能 014 までに合わせる。
- **FR-010**: `ECC` の言及は、`plugins/`、`README.md`、`CHANGELOG.md` で、0 件を保たなければならない。
- **FR-011**: 追加する文章は、日本語で書く文章の規則（`japanese-writing.md`）と、`GLOSSARY.md` の用語に従わなければならない。

### Key Entities *(include if feature involves data)*

- **止める対象の一覧**: 開発フローで使わないと定めたスキルの一覧（現在 13 件、直したあとは 12 件）。導入先の `permissions.deny` に足される。anvil-harness の setup が追加する一覧と、同じ内容にする。
- **外れた項目の一覧**: 以前の止める対象の一覧にあって、いまの一覧にない項目（今回は `Skill(speckit-taskstoissues)` の 1 件）。setup が導入先から外す対象である。
- **基準の版**: 止める対象の一覧が、anvil-harness のどの版に合わせたものかを示す版（現在 0.5.0、直したあとは 0.6.0）。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: ludas-harness の止める対象の一覧は、anvil-harness 0.6.0 の一覧と同じ 12 件で、`Skill(speckit-taskstoissues)` は、一覧の `deny` と、このリポジトリの設定に含まれない。この文字列が残るのは、外れた項目の一覧（`removed`）、外す動きと版と要約のテストの入力、CHANGELOG.md と README の 0.15.0 の要約、過去の仕様、憲法だけである。
- **SC-002**: 一覧の基準の版が、0.6.0 である。
- **SC-003**: `permissions.deny` を持たない導入先に、setup が止める設定を足すと、12 件が書かれる。
- **SC-004**: 導入先に残る `Skill(speckit-taskstoissues)` は、setup のあと 0 件になり、ユーザーが足したほかの設定は 0 件も消えない。CHANGELOG.md の要約が、この変更と setup の再実行の要否を伝える。どちらも、テストで見張られている。
- **SC-005**: このリポジトリの `.claude/settings.json` の `permissions.deny` が、ludas-harness の一覧と同じ内容である。
- **SC-006**: プラグインの版が 0.15.0 になり、README と CHANGELOG.md に、要約がある。
- **SC-007**: 既存のテストは、すべて通る（期待値を直したものを除き、見張る内容は変わらない）。日本語訳の確認（`node tools/rules-ja.mjs check`）は、すべて最新と示す。
- **SC-008**: `ECC` の言及は、`plugins/`、`README.md`、`CHANGELOG.md` で、0 件である。憲法、過去の仕様、rules、`routes.json` は、差分が 0 件である。

## Assumptions

- anvil-harness 0.6.0 の setup が追加する一覧は、`skills/setup/deny.json` の 12 件である（0.5.0 の 13 件から `Skill(speckit-taskstoissues)` だけが外れた）。その他の 12 件は、0.5.0 と同じである。
- 外れた `speckit-taskstoissues` は、spec-kit の更新で上流から無くなった。いま使えるのは `speckit-github-taskstoissues` で、開発フローの規則と憲法が、これを使うと定めている。
- setup の止める設定の追加は、足りない分を足し、ユーザーが自分で足した設定を消さない（機能 009 までの方針）。今回は、一覧から外れた項目に限って、外す（clarify で決めた）。外れた項目の一覧を、どこに持つか、次に一覧が変わったときにどう足すかは、plan で決める。
- Issue はない（anvil-harness 0.6.0 への追随）。ブランチは `feature/deny-based-on-0-6-0` である。
- 日本語訳（`rules-ja`）は、rules を変えないので、影響しない。
- 実装方法（テストの書き方、変更の手順）は、plan と tasks で決める。この仕様には書かない。
