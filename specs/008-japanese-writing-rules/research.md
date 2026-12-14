# Research: 日本語で書く文章の表記規則

## 1. 公式の要約との食い違い（FR-008、SC-006）

対象: 7 件の公式の要約（`cpp/core-guidelines.md`、`csharp/ms-coding-conventions.md`、`csharp/ms-identifier-names.md`、`go/google-style.md`、`rust/api-guidelines-naming.md`、`unity/unity-style.md`、`unreal/epic-coding-standard.md`）。

| 調べたこと | 結果 |
|------------|------|
| 日本語の表記（長音、半角スペース）に触れる記述 | なし。要約は英語で書かれている |
| 日本語の引用（`unity-style.md` の `(メソッド)`、`epic-coding-standard.md` の `(命名規則)`） | 出典の節の見出しを、原文のまま引用している。新しい規則の「引用は原文のまま」の例外に当たり、食い違わない |
| コメントの言語（Epic の US English） | 既存の優先順位の規則が、すでに扱っている（日本語のコメントを許し、公式規約より優先する）。この機能は、その規則を移すだけで、内容を変えない |

**決定**: 新しい食い違いは、なし。優先の 1 行は、既存の「公式規約より優先する」を、新しいファイルに、そのまま移す。

## 2. 今の項目を指す文（FR-006）

| 場所 | 内容 | 対応 |
|------|------|------|
| `unreal/coding-style.md` Comments | 「the project rule in `common/coding-style.md` (Comments) takes precedence over the US English…」 | 参照先を `common/japanese-writing.md` に直す |
| `csharp/coding-style.md` Comments | 「Japanese comments follow `common/coding-style.md` (Comments).」 | 同上（spec の FR-006 は、`unreal` だけを書いていたので、この plan で、`csharp` も含める） |
| `cpp/coding-style.md`、`go`、`rust` | 参照なし（`grep` で確認） | 変えない |
| 公式の要約の「extends `common/coding-style.md`」の注記 | コメントの項目とは別。`common/coding-style.md` 自体は、残る | 変えない |

## 3. 先頭 2970 文字の固定への影響

今の項目は、本文の 4778 文字目にある。先頭 2970 文字は、変わらない。`coding-style-trim.test.mjs` の `KEPT_BODY`（453 文字）も、先頭だけを比べるので、変わらない。

## 4. 影響するテスト

| テスト | 影響 |
|--------|------|
| `tests/okf-helpers.mjs` の `KEPT_FILES` | 新しいファイルを足す（`paths` は `undefined`）。15 件になる |
| `ROUTE_FILES`（`COMMON` 定数） | `common/japanese-writing.md` を足す。8 ルートすべてに入る |
| `CM6`（`okf-helpers.mjs` の項目と `imported-rules-common.test.mjs` のテスト） | 項目を、新しいファイルへ移す（`Comments` 節にはなくなる） |
| `imported-rules-unreal.test.mjs` の `UE` | 参照の文言（`Japanese comments[^.]*project rule`）は、そのまま通る。参照先の確認を足す |
| `okf-bundle`、`okf-index`、`source-record`、`translation` | 数を 15（計 17）に直す |
| `okf-bundle.test.mjs` の「common/coding-style.md は paths を持たない」 | 新しいファイルにも同じ確認を足す |
| `summaries-unchanged.test.mjs` | 変わらない（要約 7 件と、先頭の固定） |
| `manifest.test.mjs` | 版 0.8.0、README の確認 |

## 5. 規則の置き場所と、読み込み

`common/japanese-writing.md` は `paths` を持たないので、常に読み込まれる。コミットメッセージ、PR の本文、チャットを書くときにも、ファイルを開かなくても、規則が読み込まれている（この点が、`coding-style.md` ではなく、新しいファイルを選んだ理由と整合する）。

## 6. setup への影響

なし。`ludas-rules.mjs` は、`common` のディレクトリの `.md` を列挙する。導入済みの環境には、版が上がるので、更新が届く。

## 7. 仕様の穴

- spec の FR-006 は、参照を直す対象を `unreal/coding-style.md` だけにしていた。`csharp/coding-style.md` にも、同じ参照がある。tasks に含め、spec の FR-006 と FR-012 を、この plan に合わせて直す。
