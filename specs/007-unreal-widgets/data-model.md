# Data Model: Unreal のウィジェットの規則

## 1. 追加する項目

すべて、`unreal/coding-style.md` の新しい節 `## Widgets` に置く。「marker」は、自動の検査が探す語（大文字小文字を区別する）。

| # | 項目 | marker |
|---|------|--------|
| W1 | 画面によってある、ないウィジェットは `BindWidgetOptional` にする | `BindWidgetOptional`、`some screens` |
| W2 | 理由: `BindWidget` は、子の WBP にウィジェットがないと、WBP のコンパイルが失敗する | `fails to compile` |
| W3 | `BindWidgetOptional` のメンバーは、使う前に `nullptr` を確認する。ないのは正常なので、`ensureAlways` や `check` を使わない（エラーにしない） | `nullptr`、`Do not use \`ensureAlways\` or \`check\``（レビュー指摘 2） |
| W4 | どの画面にも必ずあるウィジェットは `BindWidget` のままでよい | `every screen` |
| W5 | コードの例（`BindWidget` と `BindWidgetOptional`） | `meta = (BindWidget)`、`meta = (BindWidgetOptional)` |
| W6 | `GetWidgetFromName` などで取得して持つメンバーは `UPROPERTY(Transient)` | `GetWidgetFromName`、`Transient` |
| W7 | 理由: 実行時に自分で入れる値なので、エンジンがこの参照をシリアライズしない（アセットに保存する、とは書かない。レビュー指摘 3） | `serialize` |
| W8 | 対象外: `BindWidget` と `BindWidgetOptional` で結び付けたメンバー | `does not apply` |
| W9 | コードの例（`UPROPERTY(Transient)`）と、例のメンバー名は各プロジェクトの命名規則に従う、という注意 | `UPROPERTY(Transient)`、`naming rules` |
| W10 | `BindWidget` と `BindWidgetOptional` では、WBP の中のウィジェットの名前を、メンバーの名前と一致させる（レビュー指摘 6） | `must match the name of the member` |

例のコードに、接頭辞（`arg`、`r_`、`p_`、`m_`）を使わない（FR-006）。

## 2. 変えるファイル

| ファイル | 変更 |
|----------|------|
| `plugins/ludas-harness/rules/unreal/coding-style.md` | 節 `Widgets` を足す。`description` に `widgets` を足す |
| `plugins/ludas-harness/rules/index.md` | 同じ `description` に直す |
| `docs/rules-ja/unreal/coding-style.md` | 節の訳を足し、スタンプし直す |
| `plugins/ludas-harness/.claude-plugin/plugin.json` | 版 0.7.0 |
| `README.md` | 0.7.0 の段落 |
| `tests/`（`okf-helpers.mjs`、`added-rules-unreal.test.mjs`、`manifest.test.mjs`、`description` の期待値を持つテスト） | research.md §4 のとおり |

## 3. 変えないもの

公式の要約 7 件、`routes.json`、`cpp/coding-style.md` を含むほかの `coding-style.md`、`scripts/`、`skills/`、`tools/`、`specs/001`〜`specs/006`。
