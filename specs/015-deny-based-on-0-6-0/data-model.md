# Data Model: anvil-harness 0.6.0 に合わせた、止める対象の一覧の見直し

## 1. 一覧のファイル（`plugins/ludas-harness/config/deny.json`）

| キー | 型 | 直したあと | 備考 |
|------|-----|-----------|------|
| `basedOn` | 文字列 | `"0.6.0"` | 一覧が合わせた anvil-harness の版（FR-002） |
| `deny` | 文字列の配列 | 12 件（anvil-harness 0.6.0 の setup が追加する一覧と同じ） | `Skill(speckit-taskstoissues)` を含まない（FR-001） |
| `removed`（新規） | 文字列の配列 | `["Skill(speckit-taskstoissues)"]` | 以前の一覧にあって、いまの一覧にない項目。setup が導入先から外す（FR-005） |

制約: `deny` と `removed` に、同じ項目が入ってはならない（`merge-deny` は、重なりがあれば、何も書かずにエラーにする）。`removed` は配列で、なければ空として扱う。`removed` の項目は、完全一致で外す。

## 2. `merge-deny` の結果

| キー | 型 | 意味 |
|------|-----|------|
| `added` | 文字列の配列 | 足した項目（これまでと同じ） |
| `alreadyPresent` | 数 | 一覧のうち、すでにあった項目の数（これまでと同じ） |
| `removed`（新規） | 文字列の配列 | 導入先から外した項目。なければ空 |

## 3. 変えるファイルと、変え方

| ファイル | 変え方 |
|----------|--------|
| `plugins/ludas-harness/config/deny.json` | 1 件を `deny` から外し、`basedOn` を 0.6.0 に、`removed` を足す |
| `plugins/ludas-harness/scripts/ludas-rules.mjs` | `mergeDeny` が `removed` の項目を外し、結果に `removed` を足す。関数の上のコメントを直す（「和集合」から、「足りない分を足し、外れた項目だけを外す」へ） |
| `plugins/ludas-harness/skills/setup/SKILL.md` | 手順 7 に、外した項目（`removed`）の報告を足す |
| `.claude/settings.json` | `permissions.deny` から 1 件を外す。最後の項目の後ろのカンマに注意 |
| `plugins/ludas-harness/.claude-plugin/plugin.json` | 版 0.15.0（LF の JSON のまま） |
| `README.md`、`CHANGELOG.md` | 0.15.0 の要約 |
| `GLOSSARY.md` | 「外れた項目」 |
| `tests/merge-deny.test.mjs` | 期待値を 12 件、`basedOn` を 0.6.0 に。外す動きのテストを足す |
| `tests/deny-list-sync.test.mjs`（新規） | 一覧の形、このリポジトリの設定との一致、CHANGELOG の要約 |
| `tests/manifest.test.mjs` | 版 0.15.0、README の段落 |

変えないもの: `checkAnvil`、`checkUpdate`、check-update のスキル、rules、`rules-ja`、`routes.json`、`SOURCE.md`、憲法、過去の仕様（001〜014）。

## 4. 見張るもの（テストの対応）

| 見張るもの | 要件 |
|-----------|------|
| `deny.json` が 12 件で、anvil-harness 0.6.0 の一覧と一致し、`Skill(speckit-taskstoissues)` を含まず、`basedOn` が 0.6.0 | FR-001、FR-002、SC-001、SC-002 |
| `removed` が `["Skill(speckit-taskstoissues)"]` で、`deny` と重ならない | FR-005 |
| `permissions.deny` がない導入先に、12 件が書かれ、`removed` は空 | SC-003 |
| 外れた 1 件を持つ導入先で、その 1 件だけが外れ、ユーザーが足した設定と順序が残り、結果の `removed` に入る | FR-005、SC-004 |
| 外れた項目がなく、足す項目もなければ、ファイルに触れない | 機能 009 の FR-012 |
| このリポジトリの `permissions.deny` が、`deny.json` と同じ（並び順を除く） | FR-003、SC-005 |
| CHANGELOG.md の 0.15.0 の項目が、「一覧から 1 件が外れる」と「setup の再実行で外れる」を含む | FR-006、FR-009 |
| 版が 0.15.0、README に 0.15.0 の段落 | FR-008、FR-009、SC-006 |
