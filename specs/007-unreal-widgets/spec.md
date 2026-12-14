# Feature Specification: Unreal のウィジェットの規則

**Feature Branch**: `007-unreal-widgets`（spec の番号のディレクトリ名。実際のブランチ名は、慣習どおり `feature/unreal-widgets` で、`origin/develop` から切った）

**Created**: 2026-12-14

**Status**: Draft

**Input**: User description: "rules に、Unreal のウィジェットの規則を足す（機能 007）。GitHub Issue 70 と 71 を 1 つの機能にまとめる。70: 画面によってあるウィジェットは BindWidgetOptional にする。71: BindWidget せずに取得するメンバーは Transient にする。Issue 67（cpp の virtual）は、利用者の判断で、この機能に含めない。版を 0.6.0 から 0.7.0 に上げる。"

## Clarifications

### Session 2026-12-14（clarify）

- Q: 公式要約の C.128（`virtual`、`override`、`final` のうち 1 つだけを付ける）と、Issue 67 の新しい規則（`override` にも `virtual` を書く）が食い違う。どちらを採るか？ → A: 【取り下げ】いったん、新しい規則を優先すると決めたが、下の判断で、Issue 67 自体をやめた
- Q: Issue 70（`BindWidgetOptional`）と Issue 71（`Transient`）は、`unreal/coding-style.md` の中で、どう並べるか？ → A: 1 つの節にまとめる。ウィジェットの結び付けの規則として、`BindWidget` の使い分けと `Transient` を、続けて書く
- Q: 公式要約が「1 つだけ」と書く点について、Issue 67 を、どうするか？ → A: Issue 67 自体をやめる（利用者の判断）。`cpp/coding-style.md` の「Overriding」（「`virtual` を繰り返さない」）は、変えない。公式要約も変えない。この機能は、Issue 70 と 71 だけを扱う。Issue 67 は、必要になったら、別の機能で扱う

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 画面によってあるウィジェットは、`BindWidgetOptional` にする (Priority: P1)

Unreal のウィジェットを書く開発者や AI が、使いまわす WBP の親クラスで、画面によってある、ないウィジェットを、`meta = (BindWidgetOptional)` にする。`BindWidget` は、子の WBP にその名前のウィジェットがないと、WBP のコンパイルが失敗する。画面によってないウィジェットを `BindWidget` にすると、そのウィジェットを持たない画面が、親クラスを使えなくなる。`BindWidgetOptional` にしたメンバーは、ない画面では `nullptr` になるので、使う前に `nullptr` を確認する（ないのは正常なので、`ensureAlways` や `check` を使わない）。どの画面にも必ずあるウィジェットは、これまでどおり `BindWidget` にしてよい。

**Why this priority**: 親クラスを使いまわす構成で、新しい画面を足すたびに、コンパイルエラーの原因が増える。

**Independent Test**: `unreal/coding-style.md` に、`BindWidget` と `BindWidgetOptional` の使い分け、理由、`nullptr` の確認が書かれていることを確認する。

**Acceptance Scenarios**:

1. **Given** `unreal/coding-style.md`、**When** ウィジェットの節を読む、**Then** 画面によってある、ないウィジェットは `BindWidgetOptional` にすると書かれている。
2. **Given** その規則、**When** 読む、**Then** 理由（`BindWidget` は、子の WBP にウィジェットがないと、コンパイルが失敗する）が書かれている。
3. **Given** その規則、**When** 読む、**Then** `BindWidgetOptional` のメンバーは、使う前に `nullptr` を確認し、`ensureAlways` や `check` を使わない（ないのは正常で、エラーではない）と書かれている。
4. **Given** その規則、**When** 読む、**Then** どの画面にも必ずあるウィジェットは、`BindWidget` のままでよいと書かれている。
5. **Given** その規則の例、**When** 読む、**Then** `BindWidget` の例と `BindWidgetOptional` の例の両方が、コードで書かれている。
6. **Given** Unreal 以外のルート（`unity`、`custom-cpp`、`server-cpp`、ほか）、**When** 導入計画を作る、**Then** この規則は、届かない（`unreal/coding-style.md` が入らないため）。

---

### User Story 2 - `BindWidget` せずに取得するメンバーは、`Transient` にする (Priority: P2)

Unreal のウィジェットを書く開発者や AI が、`GetWidgetFromName` などで取得して、メンバー変数に持つときは、`UPROPERTY` に `Transient` を付ける。実行時に取得して入れる値なので、シリアライズする必要がない。`Transient` を付けないと、取得したウィジェットへの参照が、シリアライズされる可能性がある（レビュー指摘 3: 実行時のウィジェットはアセットではないので、「アセットに保存」とは書かない）。`BindWidget` や `BindWidgetOptional` で結び付けたメンバーは、エンジンが実行時に入れるので、この規則の対象外。

**Why this priority**: 保存される参照は、見つけにくい不具合の原因になる。ただし、`BindWidget` を使うのが基本で、この場面は少ないので、優先は下がる。

**Independent Test**: `unreal/coding-style.md` に、`Transient` の規則、理由、対象外（`BindWidget`、`BindWidgetOptional`）が書かれていることを確認する。

**Acceptance Scenarios**:

1. **Given** `unreal/coding-style.md`、**When** 読む、**Then** `GetWidgetFromName` などで取得して持つメンバー変数は、`UPROPERTY` に `Transient` を付けると書かれている。
2. **Given** その規則、**When** 読む、**Then** 理由（実行時に自分で入れる値なので、エンジンがこの参照をシリアライズしない）が書かれている。
3. **Given** その規則、**When** 読む、**Then** `BindWidget` と `BindWidgetOptional` で結び付けたメンバーは、対象外と書かれている。
4. **Given** その規則の例、**When** 読む、**Then** `UPROPERTY(Transient)` を使ったコードの例が書かれている。

---

### User Story 3 - 公式の要約と、新しい規則が、矛盾しない (Priority: P2)

規則の保守者が、新しい規則と、公式規約の要約（`unreal/epic-coding-standard.md`、`cpp/core-guidelines.md` など）の食い違いを、実装の前に知り、どちらを採るかを決められる。公式の要約は、変えない。

**Why this priority**: 機能 004、005、006 と同じ決まり。新しい規則の中に、`nullptr` の確認（ないのは正常なので、`ensureAlways` や `check` を使わない）があり、既存の Unreal の規則や公式の要約と、食い違うかどうかを確かめる必要がある。

**Independent Test**: 食い違いの洗い出しが、計画の段階で、一覧として利用者に報告されていること（食い違いがなければ、「なし」と記録されていること）を確認する。公式の要約 7 件のハッシュが、変わっていないことを確認する。

**Acceptance Scenarios**:

1. **Given** 新しい規則と公式の要約、**When** 洗い出す、**Then** 食い違いが一覧になり、利用者に報告される（なければ、「なし」と記録される）。
2. **Given** 食い違いがあったとき、**When** 利用者が決める、**Then** 優先する側の規則に、「公式規約より優先する」の 1 行が書かれる。
3. **Given** 公式の要約 7 件、**When** この機能の後に調べる、**Then** 1 バイトも変わっていない。

---

### User Story 4 - 日本語訳と、版と、README が追従する (Priority: P3)

規則を保守する人が、英語の規則を変えたら、日本語訳、プラグインの版、README が、一緒に更新されていると分かる。版が上がらないと、導入済みの環境に、新しい規則が届かない。

**Why this priority**: 機能 003 から続く決まり。内容の変更ではなく、配布のための追従。

**Independent Test**: `node tools/rules-ja.mjs check` が成功し、`plugin.json` の版が 0.7.0 で、README に 0.7.0 の説明があることを確認する。

**Acceptance Scenarios**:

1. **Given** 変えた英語の規則（`unreal/coding-style.md`）、**When** `rules-ja.mjs check` を実行する、**Then** 日本語訳が、最新と報告される。
2. **Given** `plugin.json`、**When** 版を読む、**Then** 0.7.0 になっている。
3. **Given** README、**When** 読む、**Then** 0.7.0 での変更（Unreal のウィジェットの規則）が伝えられている。

---

### Edge Cases

- `BindWidgetOptional` のメンバーを、`nullptr` の確認なしに使う既存のコードは、規則に反する。既存のコードの修正は、この機能の範囲外とする。規則は、新しく書くコードを定める。
- 画面によってあるかないかが、プロジェクトの都合で変わるウィジェットは、子の WBP の構成に従う。規則は、「画面によってある、ない」ものを `BindWidgetOptional` にする、と定める。
- `meta = (BindWidget)` と `Transient` を、同じメンバーに付けても害はないが、規則は、`BindWidget` と `BindWidgetOptional` を対象外とする（エンジンが値を入れるため）。
- `GetWidgetFromName` で取得して持つメンバーも、`UObject` 型なので、`UPROPERTY` に入れる（既存の Memory Management の規則）。`Transient` は、その `UPROPERTY` に足す。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `unreal/coding-style.md` に、Unreal のウィジェットの規則を、新しい 1 つの節として足す（FR-003 も、同じ節に書く）。画面によってある、ないウィジェットは `meta = (BindWidgetOptional)` にすること、理由（`BindWidget` は、子の WBP にウィジェットがないと、WBP のコンパイルが失敗する）、`BindWidgetOptional` のメンバーは使う前に `nullptr` を確認すること（ないのは正常なので、`ensureAlways` や `check` を使わない）、どの画面にも必ずあるウィジェットは `BindWidget` のままでよいことを、書く。
- **FR-002**: FR-001 の規則に、`BindWidget` の例と `BindWidgetOptional` の例を、コードで書く。
- **FR-003**: FR-001 の節に、`BindWidget` せずに `GetWidgetFromName` などで取得して持つメンバー変数は、`UPROPERTY` に `Transient` を付けることを、続けて書く。理由（実行時に自分で入れる値なので、エンジンがこの参照をシリアライズしない）と、対象外（`BindWidget` と `BindWidgetOptional` で結び付けたメンバー）と、コードの例を、書く。
- **FR-004**: FR-001 の規則は、`unreal/coding-style.md` を受け取る `unreal` のルートにだけ届き、ほかのルートには届かない。ルートの定義（`routes.json`）は、変えない。
- **FR-005**: 新しい規則が、公式の要約（`unreal/epic-coding-standard.md`、`cpp/core-guidelines.md`、ほか）と食い違うときは、実装の前に洗い出して利用者に報告し、利用者が採用を決める。優先する側に、「公式規約より優先する」の 1 行を書く。食い違いがなければ、なしと記録する。公式の要約 7 件は、変えない。
- **FR-006**: 規則に、名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使った例を、書かない（機能 005 から続く決まり）。例のメンバー名は、規則を示すためのもので、各プロジェクトの命名規則に従う、と書く。
- **FR-007**: `unreal/coding-style.md` の `paths` は、変えない（対象は、Unreal のソースファイル）。
- **FR-008**: 規則は、英語で書く（OKF v0.3 のバンドル）。日本語訳を `docs/rules-ja` で更新し、`rules-ja.mjs` でスタンプする。`rules/index.md` の `description` に、新しい内容を載せる必要があれば、直す。
- **FR-009**: プラグインの版を 0.6.0 から 0.7.0 に上げ、README に追記する。
- **FR-010**: 過去の仕様書（001〜006）は、変更しない。公式の要約 7 件と、`cpp/coding-style.md` を含む、ほかの `coding-style.md`（`unreal/coding-style.md` の、ウィジェットの節を足す以外）は、変えない。

### Key Entities

- **ウィジェットの規則**: `unreal/coding-style.md` の新しい節。`BindWidget`、`BindWidgetOptional`、`Transient` の使い分けを定める。
- **食い違いの一覧**: 新しい規則と公式の要約が食い違う点。実装の前に洗い出し、利用者が採用を決める。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `unreal/coding-style.md` に、`BindWidgetOptional`、`nullptr` の確認、`Transient`、対象外、コードの例が、すべて書かれている。
- **SC-002**: `unreal` のルートの導入計画に、変更した `unreal/coding-style.md` が含まれる。ほかの 7 ルートの導入計画の内容は、変わらない。
- **SC-003**: 公式の要約 7 件の内容が、この機能の前後で変わっていない（7 / 7）。`routes.json`、`cpp/coding-style.md`、過去の仕様書（001〜006）も、変わっていない。
- **SC-004**: 公式の要約との食い違いが、実装の前に、一覧として利用者に報告され、すべてに決定がついている（未決定 0 件。食い違いなしも、決定として数える）。
- **SC-005**: 日本語訳が、新しい規則を含めて、すべて最新である（`rules-ja.mjs check` が、14 ファイルで成功する）。
- **SC-006**: 既存のテストが、すべて通る。新しい規則の確認を足したテストも通る。

## Assumptions

- 規則は、OKF v0.3 のバンドル（機能 003）の形に従う。新しいファイルは足さない。`unreal/coding-style.md` の、既存の `Rule` のファイルに、節を足す。
- `unreal/coding-style.md` は、`unreal` のルートにだけ届く。
- Issue 67（cpp の `virtual`）は、利用者の判断で、この機能に含めない。`cpp/coding-style.md` は変えない。必要になったら、別の機能で扱う。
- Issue 70 と 71 は、`unreal/coding-style.md` の 1 つの節にまとめる（Clarifications）。節の見出しは、計画の段階で決める。
- プラグインの版は 0.6.0 から 0.7.0 に上げる（規則の内容の変更は、機能 004、005、006 と同じく、マイナーを上げる）。
- 日本語訳、`index.md`、README、テストの直し方は、機能 004、005、006 と同じ流れにする。
- 既存のコードを、新しい規則に合わせて直す作業は、この機能の範囲外とする。規則は、新しく書くコードを定める。
