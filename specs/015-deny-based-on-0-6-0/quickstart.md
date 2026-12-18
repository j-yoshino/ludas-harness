# Quickstart: 確かめ方

実装のあと、次の順に確かめる。

1. **一覧**: `plugins/ludas-harness/config/deny.json` が、`deny` 12 件、`basedOn` が `0.6.0`、`removed` が `["Skill(speckit-taskstoissues)"]` である。anvil-harness 0.6.0 の `skills/setup/deny.json`（`~/.claude/plugins/cache/anvil-marketplace/anvil-harness/0.6.0/`）と、`deny` が同じ 12 件である。
2. **このリポジトリの設定**: `.claude/settings.json` の `permissions.deny` に、`speckit-taskstoissues` がなく、`deny.json` の `deny` と同じ内容である。JSON として読める。
3. **外す動き**: 一時のプロジェクトに、`Skill(speckit-taskstoissues)` と `Skill(mine)` を持つ `.claude/settings.json` を置き、`node plugins/ludas-harness/scripts/ludas-rules.mjs merge-deny --project <一時のプロジェクト>` を実行する。`removed` が 1 件で、`Skill(mine)` は残り、12 件が揃う。
4. **触れない動き**: 12 件がすべてある `settings.json`（整形されていない形）に実行する。ファイルが変わらない。
5. **古い言及**: `git grep -n "speckit-taskstoissues" -- plugins .claude tests` が、`deny.json` の `removed`、外す動きのテストと、一覧のテスト（`merge-deny.test.mjs`、`deny-list-sync.test.mjs`）の入力と説明だけを示す。憲法と過去の仕様は、差分がない。
6. **版と記録**: `plugin.json` が 0.15.0。README に `0.15.0` の段落、CHANGELOG.md に `## 0.15.0` がある。
7. **全体**: `npm test` がすべて成功する。`node tools/rules-ja.mjs check` が、すべて最新（15 ファイル）を示す。`claude plugin validate --strict plugins/ludas-harness` が成功する。
8. **ECC**: `git grep -nE "\bECC\b|Everything Claude Code|affaan|ecc:|See skill" -- plugins README.md CHANGELOG.md` が 0 件。
9. **変えていないもの**: `git diff --stat` が、憲法、過去の仕様（001〜014）、`rules/`、`rules-ja/`、`routes.json`、`checkAnvil`、`checkUpdate`、check-update のスキルで、空である。
10. **改行**: 変えたファイルが CRLF のままである（`plugin.json` は LF）。`file` で確かめる。
