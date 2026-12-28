# Feature Specification: C++ の要約に、ES.72 と ES.73（`for` と `while` の使い分け）を取り込む

**Feature Branch**: `feature/cpp-es72-for-loop`

**Created**: 2026-12-28

**Status**: Draft

**Input**: User description: "C++ Core Guidelines の ES.72（明らかなループ変数があるときは、while ではなく for を使う）を、cpp/core-guidelines.md の要約に足す（機能 016、Issue #100）。"

## Clarifications

### Session 2026-12-28

- Q: 逆向きの規則 ES.73（明らかなループ変数がないときは、`for` ではなく `while` を使う）も、要約に取り込むか？ → A: 取り込む。ES.72 と ES.73 の 2 行を、ES.71 の次に足す

## User Scenarios & Testing *(mandatory)*

### User Story 1 - `for` と `while` の使い分けが、C++ の rules で分かる (Priority: P1)

対象プロジェクトで C++ を書くエージェントと利用者は、ループ変数が明らかなループを `while` で書かず、`for` で書く。いまの C++ の公式規約の要約には、範囲 `for` を選ぶ規則（ES.71）だけがあり、`for` と `while` の使い分けがない。ES.72 と、逆向きの ES.73（ループ変数が明らかでないときは `while` を使う）を、ES.71 の隣に足す。

**Why this priority**: Issue #100 が求めている内容そのものである。

**Independent Test**: C++ のルートを導入し、`cpp/core-guidelines.md` を読むと、ES.72 と ES.73 の行が、ES.71 の次にある。

**Acceptance Scenarios**:

1. **Given** 直したあとの rules、**When** `cpp/core-guidelines.md` の "Expressions and statements" の節を読む、**Then** ES.71 の次に、ES.72 と ES.73 の規則が、この順で、番号を付けて 1 行ずつ書かれている。
2. **Given** C++ を使うルート（`unreal`、`custom-cpp`、`server-cpp`）、**When** rules を導入する、**Then** 導入先の要約にも、ES.72 と ES.73 の行が入る。
3. **Given** 既存の Loops の規則（無限ループは `while (1)`）、**When** ES.72 と ES.73 の行と並べて読む、**Then** 矛盾しない。カウンターを持ちながら `break` か `return` でしか抜けないループも、`while (1)` と書く。`cpp/coding-style.md` が、この規則は ES.72 より優先すると明記する。

---

### User Story 2 - 日本語訳も、同じ内容になる (Priority: P2)

日本語訳を導入した利用者は、英語の要約と同じ規則を、日本語で読める。

**Why this priority**: 英語が正で、訳は参考だが、ずれると利用者が誤解する。

**Independent Test**: `cpp/core-guidelines.md` の日本語訳に、同じ位置の 2 行があり、訳が最新と判定される。

**Acceptance Scenarios**:

1. **Given** 直したあとの日本語訳、**When** 英語の要約と比べる、**Then** ES.72 と ES.73 の行が同じ位置にあり、訳の最新の確認が通る。

---

### User Story 3 - 導入済みの利用者が、更新を知る (Priority: P2)

導入済みの利用者は、版が上がったことを知り、rules を更新できる。

**Why this priority**: 版が上がらないと、導入済みの環境に新しい rules が届かない。

**Independent Test**: プラグインの版が 0.16.0 で、README と CHANGELOG.md に要約がある。

**Acceptance Scenarios**:

1. **Given** 0.15.0 を導入した対象プロジェクト、**When** 更新の確認をする、**Then** 0.16.0 の要約が示され、`cpp/core-guidelines.md` が変わったことが分かる。

### Edge Cases

- 導入先で `cpp/core-guidelines.md` を書き換えている場合は、既存の更新の仕組みに従う（この機能では変えない）。
- 公式の ES.73 の例は `while (条件)` の形である。`while` を `while (1)` と `break` だけにする案（Issue #99）は未決で、この機能の範囲外である。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: C++ の公式規約の要約は、ES.72（明らかなループ変数があるときは、`while` ではなく `for` を使う）の行を、ES.71 の次に持たなければならない。行は、ほかの行と同じく、規則の番号を付けた英語の 1 行とする。コード例は付けない。
- **FR-002**: ES.72 と ES.73 の行の内容は、公式の本文の趣旨と合っていなければならない。取り込む前に、公式の本文を確かめる。
- **FR-003**: C++ の公式規約の要約は、ES.73（明らかなループ変数がないときは、`for` ではなく `while` を使う）の行を、ES.72 の次に持たなければならない。形は FR-001 と同じとする。
- **FR-004**: 日本語訳は、英語の要約と同じ内容にし、訳が最新と判定されなければならない。
- **FR-005**: プラグインの版を 0.15.0 から 0.16.0 に上げ、README と CHANGELOG.md に、版の要約を足す。
- **FR-006**: ほかの rules（`common/`、`unreal/` など）、ルートの設定、過去の仕様（001〜015）は変えない。`cpp/coding-style.md` と、その日本語訳は、FR-010 の 1 文だけを足す。
- **FR-007**: ECC の言及は、`plugins/`、README.md、CHANGELOG.md で 0 件を保つ。
- **FR-008**: 日本語の文章は、日本語の表記規則に従う。
- **FR-010**: `cpp/coding-style.md` の "Loops" の節に、`while (1)` の規則が ES.72 より優先する（無限ループは、カウンターがあっても `while (1)` と書く）ことを、1 文で足す。日本語訳にも、同じ 1 文を足す。
- **FR-009**: 公式規約を見直すときの手順（出どころの記録）に従い、C++ の要約の取得した日と、出どころの記録の C++ Core Guidelines の行の日付を、本文を確かめた日（2026-12-28）にする。日本語訳の取得した日も合わせる。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: C++ の要約の英語版と日本語版の両方に、ES.72 と ES.73 の行が 1 行ずつある。
- **SC-002**: rules と訳の差分は、要約 2 ファイル（英語と日本語）、`cpp/coding-style.md` の 2 ファイル（英語と日本語）、出どころの記録だけである。`cpp/coding-style.md` で変わるのは、足した 1 文（訳では、管理情報の更新も）だけである。要約で変わるのは、足した 2 行と取得した日（訳では、管理情報の更新も）だけで、出どころの記録で変わるのは C++ の行の日付だけである。
- **SC-003**: 版が 0.16.0 で、README と CHANGELOG.md に 0.16.0 の要約がある。
- **SC-004**: 既存のテストが、すべて通る。
- **SC-005**: ECC の言及が 0 件である。

## Assumptions

- 要約の行は、公式の本文を写さず、要旨だけを書く（要約のライセンスの扱いは、いまと同じ）。
- コード例は足さない。要約のほかの行と、同じ形にする。
- `while` の書き方を強める案（Issue #99）と、C# の rules は、この機能の範囲外である。
