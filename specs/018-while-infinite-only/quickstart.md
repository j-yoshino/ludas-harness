# Quickstart: 機能 018 の確認

1. `npm test` が、すべて成功する。
2. `node tools/rules-ja.mjs check` が「すべて最新です（15ファイル）」を出す。
3. `claude plugin validate --strict plugins/ludas-harness` が成功する。
4. `git diff develop -- plugins/ludas-harness/rules plugins/ludas-harness/rules-ja` が、C++ と C# の Loops の節だけである。
5. `git diff --stat develop -- specs ':(exclude)specs/018*' plugins/ludas-harness/config` が空である。
6. `git grep -nE "\bECC\b|Everything Claude Code|affaan|ecc:|See skill" -- plugins README.md CHANGELOG.md` が 0 件である。
7. 版が 0.18.0 で、README と CHANGELOG.md の要約が一致している。
