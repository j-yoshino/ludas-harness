# Research: anvil-harness 0.6.0 に合わせた、止める対象の一覧の見直し

## R1. 現状（調べたこと）

- 一覧は `config/deny.json`（`basedOn` と `deny`）にある。読むのは、`ludas-rules.mjs` の `loadDeny` だけで、`mergeDeny`（setup の止める設定の追加）と `checkAnvil`（導入先の確認）が使う。
- `mergeDeny` は、導入先の `permissions.deny` に、足りない項目を足すだけで、何も消さない（機能 009 の FR-009）。足すものがなければ、ファイルに触れない（FR-012）。結果は `{ added, alreadyPresent }`。
- `checkAnvil` は、一覧の項目が導入先にないときだけ、不足として報告する。一覧にない項目が導入先に残っていても、何も言わない。
- 更新の確認（`checkUpdate`）は、rules の増減と、CHANGELOG.md の版ごとの要約だけを示す。一覧は見ない。更新の手順の最後で、setup の再実行を案内する。
- `basedOn` を読むのは、`tests/merge-deny.test.mjs` の 1 件（`'0.5.0'` と固定）だけ。
- このリポジトリの `.claude/settings.json`（git で追跡されている）の `permissions.deny` と、一覧が同じであることを見張るテストは、ない（spec の US2 の誤りは、直した）。
- `Skill(speckit-taskstoissues)` の言及は、一覧、このリポジトリの設定、`tests/merge-deny.test.mjs` の期待値、憲法（変えない）、過去の仕様（変えない）にある。

## R2. 外れた項目の一覧の持ち方

- **Decision**: `config/deny.json` に、キー `removed`（文字列の配列）を足す。今回の値は `["Skill(speckit-taskstoissues)"]`。`deny` と `removed` に、同じ項目が入ってはならない。
- **Rationale**: 一覧と外れた項目は、同じ「止める対象の一覧」の履歴で、同じファイルで見るのが分かりやすい。次に anvil の一覧が変わったとき、`removed` に足すだけで済む。`loadDeny` と同じ場所で読める。
- **Alternatives considered**: (a) スクリプトに、外す項目を固定で書く: 一覧とスクリプトの 2 か所を、毎回直すことになる。(b) 別のファイル `config/deny-removed.json`: ファイルが増えるだけで、利点がない。

## R3. 外し方

- **Decision**: `mergeDeny` が、導入先の `permissions.deny` から、`removed` に入っている項目を、文字列の完全一致で外す。ほかの項目の順序は保つ。足す項目と外す項目の、どちらもなければ、ファイルに触れない。結果に `removed`（外した項目の配列）を足す。`permissions.deny` がない、`settings.json` がない導入先では、外すものがなく、エラーにならない。
- **Rationale**: 完全一致なら、ユーザーが足したほかの設定（`Skill(mine)` など）を、誤って外さない。ユーザーが自分で同じ文字列を足していた場合は、区別できないので、外す（spec の Edge Cases に書いた）。
- **Alternatives considered**: 前方一致や、パターンで外す: 誤って外すおそれがある。

## R4. 更新の確認（check-update）

- **Decision**: 変えない（spec の FR-006）。CHANGELOG.md の 0.15.0 の項目に、「一覧から 1 件が外れる」と「setup の再実行で導入先から外れる」を書く。更新の確認は、すでに版ごとの要約を、新しい順に示す。
- **Rationale**: 導入先で、更新のあとに setup を実行するのは、すでに案内されている手順（手順 4）である。要約を読めば、何が起きるかが分かる。
- **確かめること**: CHANGELOG.md の 0.15.0 の項目が、2 つの文を含むことを、テストで見張る。更新の確認の動きは、既存のテストが見張っている。

## R5. 基準の版（basedOn）の見張り

- **Decision**: 見張る仕組みは、足さない。`basedOn` は、一覧がどの版の anvil に合わせたかの記録で、`tests/merge-deny.test.mjs` の 1 件が、現在の値（0.6.0）を固定する。
- **Rationale**: anvil-harness は別のリポジトリで、ludas-harness のテストは、そのリポジトリの版を知らない。ネットワークに依存するテストは、足さない（憲法 V）。anvil の更新に気づく手段は、`/anvil-harness:check-update`（すでにある）である。
- **Alternatives considered**: テストで anvil の最新の版を取りに行く: 外部に依存し、テストが不安定になる。

## R6. このリポジトリの設定と一覧が同じであることの見張り

- **Decision**: 新しいテスト 1 件で、`.claude/settings.json` の `permissions.deny` と、`config/deny.json` の `deny` が、並び順を除いて同じであることを見る。
- **Rationale**: SC-005 を、手作業ではなく、テストで確かめられる。次に一覧が変わったときも、同じ漏れを防げる。

## R7. 影響を受ける既存のテスト

- `tests/merge-deny.test.mjs`: 期待値の 13 件を 12 件に、`basedOn` を `0.6.0` に、テスト名の「13件」を「12件」に、コメントの「0.5.0」を「0.6.0」に直す。
- `tests/safety.test.mjs`、`tests/check-anvil.test.mjs`: 一覧を読んで比べているので、直さなくてよい（件数に依存しない）。
- `tests/manifest.test.mjs`: 版 0.15.0、README の 0.15.0 の段落のテスト。

## R8. 版・README・CHANGELOG

- 版は 0.14.0 から 0.15.0。README の版ごとの段落は、0.14.0 の段落の後ろに足す。CHANGELOG.md は、`## 0.14.0` の上に `## 0.15.0` を足す。機能 014 までと同じ書き方（`0.15.0` では、…）。
- 日本語訳（`rules-ja`）は、rules を変えないので、直さない。
