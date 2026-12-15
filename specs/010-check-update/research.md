# Research: 010

## R1: 判定をどこに置くか

- Decision: 既存の `plugins/ludas-harness/scripts/ludas-rules.mjs` に、コマンド `check-update --project <dir>` を足す。スキルは、実行と案内だけを行う。
- Rationale: setup と同じ分け方（対話はスキル、判定はスクリプト）。判定がテストできる。導入記録の読み取り（`readManifest`、`readTranslationsManifest`）、指紋（`hashContent`）、変更済みの判定（`kindOf`）を、そのまま使える。
- Alternatives: スキルの文章だけで判定させる（テストできない、毎回結果がぶれる）。別のスクリプトを作る（読み取りの処理が重複する）。

## R2: 最新の版と、最新の内容の取得先

- Decision: 配布元の `main` から、HTTP（`fetch`）で読む。
  - 版: `plugins/ludas-harness/.claude-plugin/plugin.json`
  - ルートの定義: `plugins/ludas-harness/config/routes.json`
  - 要約: `CHANGELOG.md`
  - rules と訳: `plugins/ludas-harness/rules/<パス>`、`plugins/ludas-harness/rules-ja/<パス>`
  - ファイルの一覧: GitHub の tree API（`git/trees/main?recursive=1`）を 1 回呼び、`plugins/ludas-harness/rules/` と `rules-ja/` の `.md` を拾う。
- 取得先は、環境変数 `LUDAS_UPDATE_RAW_BASE`（既定: `https://raw.githubusercontent.com/j-yoshino/ludas-harness/main`）と `LUDAS_UPDATE_TREE_URL`（既定: GitHub の tree API の URL）で差し替えられる。`LUDAS_PLUGIN_ROOT` と同じ考え方で、テストが使う。
- Rationale: clarify で決めた（`main` の `plugin.json` を直接読む。マーケットプレースの状態は変えない）。raw にはディレクトリの一覧がないので、一覧だけ tree API で取る。内容の指紋は、取得した本文から自分で計算する（git の blob の指紋とは違うため）。
- Alternatives: `claude plugin marketplace update`（状態が変わる）。手元のマーケットプレースの複製を読む（古いことがあり、「最新です」と誤る）。`gh` コマンド（利用者の環境に前提がない）。
- 取得の失敗（接続できない、ステータスが 200 でない、10 秒で終わらない、JSON が読めない）は、すべて `status: "unavailable"` と理由にする。代わりの版は使わない（FR-012）。

## R3: 「変わったファイル」の判定

- Decision: 導入記録の `files`（導入時の指紋）と、最新のファイルの指紋を比べる。導入先のルートは、導入記録の `route` を、最新の `routes.json` に当てて決める。
  - 最新にあり、記録にない → `add`
  - 最新と記録の指紋が違う → `update`
  - 記録にあり、最新にない → `remove`
  - 同じ → 一覧に出さない
- 「利用者が変更した」: 導入先のファイルの指紋が、記録の指紋と違う（または、記録にない同名のファイルがある）。setup の `keep-modified` と同じ基準。一覧の各項目に `modified: true` を付け、「更新しても残る」と伝える（FR-009）。
- ルートが最新の `routes.json` にないとき（廃止された）: 判定できないと伝える。一覧は出さない。
- Rationale: clarify で決めた。版の履歴（過去の rules の本文）を持たなくてよい。判定が、setup が更新するときの判定と一致する。

## R4: 版の比較

- Decision: `x.y.z` の 3 つの数字として比べる（数として）。どちらかが、この形でないときは、`unknown`。
- Alternatives: 文字列として比べる（`0.10.0` が `0.9.0` より小さくなる）。

## R5: リリースの要約

- Decision: 最新の `CHANGELOG.md` の中の、`## x.y.z` の見出しから、次の `## ` の見出しの手前までを、版ごとの項目（本文）として取る。導入先の版より新しく、最新の版以下の版だけを、新しい順に並べる。最新の版の項目がなければ、本文を `null` にする。
- Rationale: 当初は README の段落から取る決定だった（新しい文書を足さない）が、ユーザーが `CHANGELOG.md` に変えた。版ごとに 1 項目で取り出せ、README の書き方に頼らない。README の版ごとの段落は、そのまま残す（既存のテストが検査している）。両方に書く手間は、テストで、現在の版の項目があることを確かめて抑える。

## R6: 日本語訳

- Decision: 訳の導入記録（`docs/ludas-rules-ja/.manifest.json`）があるときだけ、訳を、rules と同じ基準で判定し、`translations.changes` に入れる。ないときは、`translations.installed: false` と、案内の 1 行だけ。
- Rationale: clarify で決めた（FR-019、FR-020）。

## R7: 読むだけ

- Decision: このコマンドは、`writeFileSync`、`mkdirSync`、`unlinkSync` を呼ばない。テストで、実行の前後のファイル一覧と内容が同じことを確かめる。
- 導入先の rules と訳の本文は、変更済みの判定のためにだけ読む。

## R8: 更新の案内

- Decision: 更新の手順（`claude plugin marketplace update ludas-marketplace`、`claude plugin update ludas-harness@ludas-marketplace --scope project`、Claude Code の再起動、`/ludas-harness:setup`）は、スキルの手順書に書く。スクリプトは、手順を返さない。更新を実行するコマンドは、スキルの手順書に「実行しない」と書く。
- Rationale: 手順は、文章であり、判定ではない。README の「更新の手順」と食い違わないよう、テストで、両方に同じコマンドがあることを確かめる。

## R9: 版

- Decision: 0.9.0 → 0.10.0。`plugin.json`、README の段落、`tests/manifest.test.mjs` の検査を直す。
