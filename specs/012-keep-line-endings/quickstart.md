# Quickstart: 動作の確かめ方

実装が終わったあとに、次を順に実行して確かめる。

1. **規則が入っている**: `git grep -n "Existing Files" plugins/ludas-harness/rules/common/coding-style.md` が、1 件を示す。節は、「Separator Format」の次で、最後にある。
2. **理由と手段**: 同じ節に、`Perforce`、`p4 diff -ds`、`Edit`、`sed -i`、`Write` がある。
3. **検出**: 同じ節に、`wc -c` と `tr -d '\r'` の bash のコードブロックがある。
4. **届く範囲**: `plugins/ludas-harness/config/routes.json` の全ルートの `ruleSets` に `common` がある（変えない）。
5. **日本語訳**: `node tools/rules-ja.mjs check` が、「すべて最新です（15ファイル）」を示す。
6. **テスト**: `npm test` が、すべて成功する（680 件に、新しいテストを足した数）。
7. **プラグイン**: `claude plugin validate --strict plugins/ludas-harness` が成功する。
8. **版**: `plugins/ludas-harness/.claude-plugin/plugin.json` が `0.12.0`。README と `CHANGELOG.md` に 0.12.0 がある。
9. **変えていないもの**: `git diff --stat develop -- plugins/ludas-harness/rules/SOURCE.md plugins/ludas-harness/config plugins/ludas-harness/scripts plugins/ludas-harness/skills specs/001-* specs/011-*` が、空である。公式規約の要約 7 件も、変わらない。
10. **ECC**: `git grep -nE "\bECC\b|Everything Claude Code|affaan|ecc:|See skill" -- plugins README.md CHANGELOG.md` が、0 件である。
