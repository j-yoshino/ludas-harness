# Feature Specification: `while` は無限ループと `break` だけで書く

**Feature Branch**: `feature/while-infinite-only`

**Created**: 2026-12-28

**Status**: Draft

**Input**: User description: "while は while (1)（C# は while (true)）と break だけで書き、条件つきの while と do-while を書かない規則にする（機能 018、Issue #99）"

## Clarifications

### Session 2026-12-28

- Q: 条件の中で値を取り出すループ（`while (std::getline(stream, line))` など）を例外にするか → A: 例外にしない。無限ループの形にし、本体で取り出して、失敗したら `break` する。
- Q: `do` と `while` の組も、書かない対象にするか → A: 書かない。無限ループの形にし、本体の最後に `if` と `break` を置く。
- Q: この規則は、C++ と C# の両方に当てるか → A: 両方に当てる。
- Q: C++ の要約の ES.73 の行は、どう扱うか → A: 要約の行は変えない。C++ の Loops の節に、ES.73 の `while` は `while (1)` と `break` で書く、という 1 文を足す。

## User Scenarios & Testing *(mandatory)*

### User Story 1 - `while` の出口は本体にあると、常に言える (Priority: P1)

rules を読むコーディングエージェントと開発者が、`while` を書くときは常に無限ループの形にし、終了の条件を本体の `if` と `break`（または `return`）で書く。回数や範囲が決まっているループは、`for` か範囲 `for`（C# は `foreach`）で書く。

**Why this priority**: この規則が、機能のねらいそのものである。

**Independent Test**: rules の Loops の節を読むだけで、終了条件のあるループをどう書くかが一意に決まる。

**Acceptance Scenarios**:

1. **Given** 終了の条件があり、回数も範囲も決まっていないループ、**When** rules に従って書く、**Then** C++ は `while (1)`、C# は `while (true)` で書き、条件は本体の `if` と `break` で書く。
2. **Given** 回数や範囲が決まっているループ、**When** rules に従って書く、**Then** `while` ではなく、`for` か範囲 `for`（C# は `foreach`）で書く。
3. **Given** rules の Loops の節、**When** 読む、**Then** 条件つきの `while` を書かないことと、その理由、良い例と悪い例が分かる。`do` と `while` の組の書き方（本体の最後に `if` と `break`）が書かれ、条件の中で値を取り出すループも例外でないことが分かる。

---

### User Story 2 - ほかの規則と矛盾しない (Priority: P1)

Loops の節のほかの文と、C++ の要約（ES.72、ES.73）を一緒に読んでも、指示が食い違わない。

**Why this priority**: 食い違う指示があると、どちらに従うかが決まらない。

**Independent Test**: Loops の節と要約の該当の行を並べて読み、矛盾がないことを確かめる。

**Acceptance Scenarios**:

1. **Given** 要約の「明らかなループ変数がないときは `for` ではなく `while`」（ES.73）、**When** 新しい規則と一緒に読む、**Then** 要約の行は変わらず、C++ の Loops の節の 1 文から、その `while` は `while (1)` と `break` で書くことが分かる。
2. **Given** Loops の節の「無限ループ」についての既存の文、**When** 読む、**Then** 「出口が `break` か `return` だけのループ」と「終了条件のあるループ」の扱いが、重ならず、漏れない。

---

### User Story 3 - 日本語訳と版が追いつく (Priority: P2)

導入先の利用者が、日本語訳と版の番号、変更の要約で、何が変わったかを知り、再実行で反映できる。

**Independent Test**: 訳が最新と判定され、版が 0.18.0 で、README と CHANGELOG.md に要約がある。

**Acceptance Scenarios**:

1. **Given** 更新したプラグイン、**When** 版と要約を見る、**Then** 版は 0.18.0 で、要約に、この規則と、反映の方法が書かれている。

### Edge Cases

- 条件を評価しながら値を取り出すループ（`while (std::getline(stream, line))`、C# の `while ((line = reader.ReadLine()) != null)`、`while (reader.Read())`）: 例外にしない。無限ループの形にし、本体で取り出して、失敗したら `break` する。
- 本体を必ず 1 回実行するループ（`do` と `while` の組）: 書かない。無限ループの形にし、本体の最後に `if` と `break` を置く。
- マクロの本体を包む `do { } while (0)`: ループではないので、対象外。
- 回数を数える無限ループ: 既存の規則のとおり、無限ループの形で書く。
- 導入先の既存のコード: 規則は、これから書くコードと直すコードに当てる。既存のループを一括で書き換えることは求めない。

## Requirements *(mandatory)*

### Functional Requirements

- **FR-001**: 規則は、`while` を書くときは無限ループの形（C++ は `while (1)`、C# は `while (true)`）にし、終了の条件を本体の `if` と `break`（または `return`）で書くことを定めなければならない。
- **FR-002**: 規則は、回数や範囲が決まっているループには `for` か範囲 `for`（C# は `foreach`）を使うことを定めなければならない。条件つきのループを `for (; condition;)` に置き換えないことも定めなければならない。
- **FR-003**: 規則は、理由と、良い例と悪い例を 1 つずつ持たなければならない。
- **FR-004**: 規則は、C++ と C# の両方の Loops の節に定めなければならない。`do` と `while` の組は書かないことを定めなければならない。条件の中で値を取り出すループは、例外にしないことを定めなければならない。`do` ループの代わりの書き方（本体の最後に `if` と `break`）と、値を取り出すループの書き方（本体で取り出して、失敗したら `break`）も定めなければならない。
- **FR-005**: Loops の節のほかの文と、C++ の要約の ES.72、ES.73 の行は、新しい規則と矛盾してはならない。要約の行は変えず、C++ の Loops の節に、ES.73 の `while` は `while (1)` と `break` で書くことを足さなければならない。
- **FR-006**: C++ の Loops の節に、公式の規約に無限ループの書き方の規則がないことと、この節の規則（すべての `while` を `while (1)` と書き、条件つきの `while` と `do` ループを書かない）がプロジェクトの規則で、公式規約と食い違うところでは優先することを、書かなければならない。C# の節には書かない（機能 011 と同じ）。
- **FR-007**: 変えた rules の日本語訳を、最新にしなければならない。
- **FR-008**: プラグインの版を 0.17.0 から 0.18.0 に上げ、README と CHANGELOG.md に要約を足さなければならない。
- **FR-011**: 規則は、条件の確認を本体の最後に置くループでは、`continue` を使わないことを定めなければならない（確認が飛ばされるため）。
- **FR-012**: C++ のマクロの本体を包む `do { } while (0)` は、ループではないので、対象外であることを書かなければならない。
- **FR-009**: 変える rules は、C++ と C# の Loops の節だけとする。過去の仕様（001〜017）は変えない。
- **FR-010**: ECC の言及は 0 件を保ち、日本語の文章は表記の規則に従わなければならない。

## Success Criteria *(mandatory)*

### Measurable Outcomes

- **SC-001**: 終了条件のある任意のループについて、rules を読んだ人が、書き方を 1 つに決められる。
- **SC-002**: rules の差分が、C++ と C# の Loops の節と、その日本語訳だけである。
- **SC-003**: 既存の確認がすべて成功する。
- **SC-004**: 日本語訳がすべて最新と判定される。
- **SC-005**: 版が 0.18.0 で、README と CHANGELOG.md の要約が一致している。

## Assumptions

- Issue #99 の案を、採用する前提で進める。
- 対象の言語は、C++ と C# である。`cpp/` の rules は Unreal のプロジェクトにも当たる。
- 規則を機械で検査する仕組みは、作らない。
- `common/coding-style.md` などの、書式の規則にある `do` への言及は、直さない。ほかの言語にも当たり、`do` ループを勧める文ではないためである。
