# Quickstart: 動作の確かめ方

実装が終わったあとに、次を順に実行して確かめる。

1. **規則が入っている**: `git grep -n "File-Local Helpers" plugins/ludas-harness/rules/cpp/coding-style.md` が、1 件を示す。節は、「Includes」の次で、「Class Layout」の前にある。
2. **規則と名前**: 同じ節に、無名名前空間、ファイルスコープの `static`、`VisualLobbySceneInfo` がある。
3. **理由**: 同じ節に、unity build、redefinition、`unique among the \`.cpp\` files`、`external linkage` がある。
4. **コード例**: 同じ節に、`cpp` のコードブロックが 1 つあり、悪い例（無名名前空間）と、良い例（`namespace VisualLobbySceneInfo`）がある。`rules/` のほかのコードブロックに、無名名前空間はない。
5. **公式規約との関係**: 同じ節に、SF.22 と `takes precedence`、`Private` がある。`SOURCE.md` と公式規約の要約は、変わっていない。
6. **届く範囲**: `config/routes.json` の、`cpp` を持つ 3 つのルート（`unreal`、`custom-cpp`、`server-cpp`）で、`ruleSets` に `cpp` がある（変えない）。
7. **日本語訳**: `node tools/rules-ja.mjs check` が、「すべて最新です（15 ファイル）」を示す。
8. **テスト**: `npm test` が、すべて成功する（697 件に、新しいテストを足した数）。
9. **プラグイン**: `claude plugin validate --strict plugins/ludas-harness` が成功する。
10. **版**: `plugin.json` が `0.13.0`。README と `CHANGELOG.md` に 0.13.0 がある。
11. **変えていないもの**: `git diff --stat develop -- plugins/ludas-harness/rules/SOURCE.md plugins/ludas-harness/config plugins/ludas-harness/scripts plugins/ludas-harness/skills plugins/ludas-harness/rules/unreal specs/00* specs/010* specs/011* specs/012*` が、空である。公式規約の要約 7 件も、変わらない。
12. **ECC**: `git grep -nE "\bECC\b|Everything Claude Code|affaan|ecc:|See skill" -- plugins README.md CHANGELOG.md` が、0 件である。
