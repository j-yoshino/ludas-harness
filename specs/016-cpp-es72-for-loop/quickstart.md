# Quickstart: 機能 016 の確認

1. `npm test` が、すべて成功する。
2. `node tools/rules-ja.mjs check` が「すべて最新です（15ファイル）」を出す。
3. `claude plugin validate --strict plugins/ludas-harness` が成功する。
4. `git diff -- plugins/ludas-harness/rules plugins/ludas-harness/rules-ja` が、`cpp/core-guidelines.md`、`cpp/coding-style.md`（どちらも英語と日本語）と `SOURCE.md` だけで、内容が[契約](contracts/rules-text.md)のとおりである。
5. `git diff --stat -- specs ':(exclude)specs/016*' plugins/ludas-harness/config` が空である。
6. `git grep -nE "\bECC\b|Everything Claude Code|affaan|ecc:|See skill" -- plugins README.md CHANGELOG.md` が 0 件である。
7. 版が 0.16.0 で、README と CHANGELOG.md に要約がある。
