# Feature Specification: `UObject` の有効性は `IsValid()` で判定する

**Feature Branch**: `feature/unreal-isvalid-rule`

**Created**: 2026-12-28

**Status**: Draft

**Input**: User description: "Issue #101。`UObject` 派生の参照が使えるかを判定するときは、`!= nullptr`（や `if (Object)`）ではなく `IsValid()` を使う規則を、`unreal/coding-style.md` に足す。`check` や `ensureAlways` の条件式も対象にする（機能 017）。"

## Clarifications

### Session 2026-12-28

- Q: `BindWidgetOptional` のメンバーを使う前の判定も、`IsValid()` にそろえるか？ → A: そろえる。Widgets の節の判定の文を `IsValid()` に直す（コード例のコメントの事実の説明は残す）。`ensureAlways` と `check` を使わない規則は残す
- Q: `NewObject` の直後のように、破棄予定になり得ない場面も、例外なく `IsValid()` で判定するか？ → A: 例外なし。`UObject` 派生の有効性の判定は、すべて `IsValid()`

## User Scenarios & Testing *(mandatory)*

### User Story 1 - 破棄予定の `UObject` を通さない判定が、rules で分かる (Priority: P1)

Unreal で C++ を書くエージェントと利用者は、`UObject` 派生の参照が使えるかを、`IsValid()` で判定する。`nullptr` との比較は、ポインターが空かどうかしか見ないため、破棄を指示されたあと GC に回収されるまでの `UObject` が通ってしまう。

**Why this priority**: Issue #101 が求めている内容そのものである。

**Independent Test**: Unreal のルートを導入し、`unreal/coding-style.md` を読むと、判定の規則、理由、良い例と悪い例がある。

**Acceptance Scenarios**:

1. **Given** 直したあとの rules、**When** `unreal/coding-style.md` を読む、**Then** `UObject` 派生の有効性は `IsValid()` で判定し、`!= nullptr`、`== nullptr`、`bool` への暗黙の変換で代用しないことと、その理由が書かれている。
2. **Given** その規則、**When** 読む、**Then** `check` と `ensure` 系の条件式も同じであることと、インターフェイスの参照は中身の `UObject` を判定することが書かれている。
3. **Given** その規則、**When** 読む、**Then** `UObject` 派生でない型（`F` で始まる型など）には使わないことと、`IsValid()` が参照の持ち方の代わりにならないこと（メモリ管理の節への参照）と、ポインター型のメンバー関数の `IsValid()` は規則の対象外であることが分かる。

---

### User Story 2 - 既存の規則と食い違わない (Priority: P1)

Widgets の節は、`BindWidgetOptional` のメンバーを使う前に `nullptr` を判定すると定めている。新しい規則を足したあとで、読む人がどちらに従うか迷わないようにする。

**Why this priority**: 同じファイルに矛盾する指示があると、エージェントの判断が割れる。

**Independent Test**: `unreal/coding-style.md` の全体を読み、`UObject` の判定について、矛盾する指示がないことを確かめる。

**Acceptance Scenarios**:

1. **Given** 直したあとの rules、**When** Widgets の節と新しい規則を並べて読む、**Then** `BindWidgetOptional` のメンバーは `IsValid()` で判定すると書かれていて、`nullptr` との比較を指示する文がない。`ensureAlways` と `check` を使わないという規則は残っている。

---

### User Story 3 - 日本語訳と版の更新が、そろう (Priority: P2)

日本語訳の利用者は同じ内容を日本語で読め、導入済みの利用者は版が上がったことを知る。

**Why this priority**: 版が上がらないと、導入済みの環境に新しい rules が届かない。

**Independent Test**: 訳が最新と判定され、版が 0.17.0 で、README と CHANGELOG.md に要約がある。

**Acceptance Scenarios**:

1. **Given** 直したあと、**When** 訳の最新の確認と版の確認をする、**Then** 訳は最新で、版は 0.17.0 である。

### Edge Cases

- `NewObject` の直後のように、破棄予定になり得ない場面も、例外にせず `IsValid()` で判定する。
- `UPROPERTY` のない生ポインターは、GC がメモリを回収したあと、`IsValid()` でも安全に判定できない。規則は、この場合の救済を約束しない。
- 既存のコードの書き換えは求めない。規則は、新しく書くコードと、直すコードを定める。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: `unreal/coding-style.md` は、`UObject` 派生の参照の有効性を `IsValid()` で判定し、`nullptr` との比較や、`bool` への暗黙の変換（`if (Object)`、`!Object`、`Object &&`、`Object ?`、`if (UFoo* Foo = Cast<UFoo>(X))`）で代用しないことを、理由（破棄予定の `UObject` は `nullptr` でない）とともに定めなければならない。
- **FR-002**: 規則は、`check`、`ensure`、`ensureAlways` の条件式にも及ぶことを書かなければならない。
- **FR-003**: 規則は、良い例と悪い例を 1 組持たなければならない。
- **FR-004**: 規則は、`UObject` 派生でない型が対象外であることと、参照の持ち方の代わりにならないことを書かなければならない。あわせて、規則が指すのはグローバル関数の `IsValid()` で、`TWeakObjectPtr` や `TSharedPtr` などのポインター型のメンバー関数 `IsValid()` は対象外であることを書かなければならない。
- **FR-005**: Widgets の節は、`BindWidgetOptional` のメンバーを `IsValid()` で判定する書き方に直し（コード例のコメントの事実の説明は残す）、ないのは正常なので `ensureAlways` と `check` を使わない規則は残さなければならない。`UObject` 派生の有効性の判定に、例外は設けない。
- **FR-006**: `IsValid()` の挙動についての記述は、公式の資料で確かめてから書かなければならない。
- **FR-007**: 日本語訳は英語と同じ内容にし、訳が最新と判定されなければならない。
- **FR-008**: プラグインの版を 0.16.0 から 0.17.0 に上げ、README と CHANGELOG.md に版の要約を足す。
- **FR-011**: 規則は、インターフェイスの参照は中身の `UObject` を判定することを書かなければならない（`TScriptInterface` は `GetObject()`、インターフェイスの生ポインターは `Cast<UObject>` の結果を `IsValid()` に渡す）。
- **FR-012**: 同じファイルの Memory Management の節の、`UObject` の持ち方の文を直さなければならない。`UPROPERTY` のないメンバーは、生ポインターでも `TObjectPtr` でも GC に対して安全でない（公式の Object Pointers のページ）。
- **FR-009**: `unreal/coding-style.md` と訳のほかの rules（FR-012 の文を除く）、公式規約の要約、ルートの設定、過去の仕様（001〜016）は変えない。
- **FR-010**: ECC の言及は `plugins/`、README.md、CHANGELOG.md で 0 件を保ち、日本語の文章は表記規則に従う。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: `unreal/coding-style.md` に、判定の規則、理由、良い例と悪い例、対象外が、すべて書かれている。
- **SC-002**: rules と訳の差分は、`unreal/coding-style.md` の 2 ファイル（英語と日本語）だけである。
- **SC-003**: 版が 0.17.0 で、README と CHANGELOG.md に 0.17.0 の要約がある。
- **SC-004**: 既存のテストがすべて通る。
- **SC-005**: ECC の言及が 0 件である。

## Assumptions

- 対象は Unreal のルートだけである。純粋な C++ の rules には、`UObject` がないので足さない。
- 公式のコーディング規約の要約（`epic-coding-standard.md`）は変えない。この規則は、プロジェクト独自の規則として `coding-style.md` に置く。
- コード例の「ない画面では `nullptr`」という事実の説明は残してよい。判定の書き方の指示だけを `IsValid()` にする。
