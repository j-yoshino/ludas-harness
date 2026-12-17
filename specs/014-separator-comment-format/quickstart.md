# Quickstart: 動作の確かめ方

実装が終わったあとに、次を順に実行して確かめる。

1. **新しい形**: `git grep -n "//---< Screen >---" plugins/ludas-harness/rules` が、`common/coding-style.md` と `cpp/coding-style.md` を示す。
2. **古い形が残っていない**: `git grep -n "//--- " plugins/ludas-harness/rules` が、`common/coding-style.md` の「書き直さない」の行の 1 件だけを示す（`<name>` の形は、0 件）。
3. **理由**: 「Separator Format」に、`ruled line comment`、`//------` の行がある（検索のしやすさは、書かない）。
4. **コード例**: 「Feature Groups」の例が、`//---< Screen >---` と `//---< Inventory >---` である。
5. **届く範囲**: `common` は、すべてのルートに入る（`routes.json` は変えない）。`csharp`、`go`、`rust` は、`common` に従う。
6. **日本語訳**: `node tools/rules-ja.mjs check` が、「すべて最新です（15 ファイル）」を示す。
7. **テスト**: `npm test` が、すべて成功する（716 件に、新しいテストを足した数）。
8. **プラグイン**: `claude plugin validate --strict plugins/ludas-harness` が成功する。
9. **版**: `plugin.json` が `0.14.0`。README と `CHANGELOG.md` に 0.14.0 がある。
10. **変えていないもの**: `git diff --stat develop -- plugins/ludas-harness/rules/SOURCE.md plugins/ludas-harness/config plugins/ludas-harness/scripts plugins/ludas-harness/skills plugins/ludas-harness/rules/unreal specs/001* specs/012* specs/013*` が、空である。公式規約の要約 7 件も、変わらない。
11. **ECC**: `git grep -nE "\bECC\b|Everything Claude Code|affaan|ecc:|See skill" -- plugins README.md CHANGELOG.md` が、0 件である。
