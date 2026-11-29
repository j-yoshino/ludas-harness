# rules の出どころ

このディレクトリの rules は、ECC（Everything Claude Code）の rules を元にしている。rules の正は、このハーネス側にあり、手を入れていく。ECC の更新には、自動では追従しない（ADR-0001）。

## コピー元

| 項目 | 内容 |
|------|------|
| リポジトリ | https://github.com/affaan-m/ECC |
| リリースタグ | `v2.2.3` |
| コミット | `c05b2d6614f62f6db0047669aa4eefb223d478f9` |
| 取り込んだ日 | 2026-11-29 |
| コピー元のディレクトリ | `rules/common`、`rules/cpp`、`rules/csharp`、`rules/rust` |

## 取り込んだファイル（21）

- `common/coding-style.md`
- `common/git-workflow.md`
- `common/patterns.md`
- `common/performance.md`
- `common/security.md`
- `common/testing.md`
- `cpp/coding-style.md`
- `cpp/patterns.md`
- `cpp/security.md`
- `cpp/testing.md`
- `cpp/hooks.md`
- `csharp/coding-style.md`
- `csharp/patterns.md`
- `csharp/security.md`
- `csharp/testing.md`
- `csharp/hooks.md`
- `rust/coding-style.md`
- `rust/patterns.md`
- `rust/security.md`
- `rust/testing.md`
- `rust/hooks.md`

## 除外したファイル

次の4つは、anvil-harness の開発フローと衝突するか、入れない ECC の機能を前提にしているので、取り込まない。

- `common/agents.md`: ECC のエージェント（`ecc:planner` など）を前提にしている。ECC のプラグインは入れない（FR-007）。
- `common/code-review.md`: `security-reviewer` エージェントを前提にしている。レビューは、anvil-harness の `superpowers:requesting-code-review` が担当する。
- `common/development-workflow.md`: ECC のエージェントを使う、別の開発フロー（調査、計画、TDD、レビュー）を定めている。anvil-harness のフローに工程を足してはならない（FR-008）。
- `common/hooks.md`: ECC の hook と TodoWrite の一般的な助言で、ゲーム開発や言語とは関係がない。

## 取り込み時の手直し

取り込むときに、次の手直しをした。ECC のエージェント、スキル、コマンド、フックへの言及を残さないため（FR-007）と、リンクを切らさないため（FR-018）。

- `common/git-workflow.md`: 「ECC-managed installs set `includeCoAuthoredBy`...」の注記を削除した。末尾の `development-workflow.md` へのリンクを、「anvil-harness の開発フローに従う」という文に置き換えた。
- `common/performance.md`: 「Use **build-error-resolver** agent」の項目を削除し、番号を振り直した。
- `common/security.md`: 「Use **security-reviewer** agent」の項目を削除し、番号を振り直した。
- `common/testing.md`: 「Use **tdd-guide** agent」の項目と、「Agent Support」の節を削除した。
- `cpp/hooks.md`、`csharp/hooks.md`、`rust/hooks.md`: 「This file extends `common/hooks.md`」の行を削除した（`common/hooks.md` を取り込まないため）。

## ECC の新しい版を取り込むとき

1. 取り込みたいタグとコミットを決め、上の「取り込んだファイル」の21ファイルを、同じ場所から取得する。
2. ハーネス側で手を入れた箇所を、Git の履歴（`git log -p plugins/ludas-harness/rules`）で確認し、新しい版との差分を見て、残すものを決める。
3. 「取り込み時の手直し」の各項目を、新しい版にも当てる。新しい ECC の言及が増えていれば、同じ方針で取り除く。
4. この `SOURCE.md` の「コピー元」（タグ、コミット、取り込んだ日）と、一覧を更新する。
5. `npm test` を実行する。`tests/source-record.test.mjs` が、一覧の漏れ、リンクの切れ、ECC への言及の残りを検出する。

取り込み後に rules へ加えた手直しは、Git の履歴から追える。この `SOURCE.md` には、取り込み時の除外と手直しだけを書く。

## ライセンス

ECC は MIT License で配布されている。次は、コピー元のライセンス表記である。

```text
MIT License

Copyright (c) 2026 Affaan Mustafa

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```
