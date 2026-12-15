# Contract: ludas-rules.mjs の check-update（機能 010）

機能 001 の `ludas-rules-cli.md` と機能 009 の契約に足す部分だけを書く。

## コマンド

```text
node ludas-rules.mjs check-update --project <dir>
```

- 何も書かない。導入先のファイルは、実行の前後で同じ。
- 終了コードは、判定できたとき（`unknown` と `unavailable` を含む）は 0。引数の誤り（`--project` がないなど）は 1（今までの `{ "error": ... }`）。

## 出力の例

```json
{
  "status": "outdated",
  "installedVersion": "0.8.0",
  "latestVersion": "0.10.0",
  "route": "unity",
  "changes": [
    { "path": "common/japanese-writing.md", "change": "update", "modified": false },
    { "path": "unity/folder-layout.md", "change": "update", "modified": true }
  ],
  "translations": { "installed": false, "note": "日本語訳は、setup で希望すれば導入できます" },
  "summaries": [
    { "version": "0.10.0", "text": "`0.10.0` では、…" },
    { "version": "0.9.0", "text": "`0.9.0` では、…" }
  ]
}
```

## 取得先の差し替え（テスト用）

| 環境変数 | 既定 | 用途 |
|----------|------|------|
| `LUDAS_UPDATE_RAW_BASE` | `https://raw.githubusercontent.com/j-yoshino/ludas-harness/main` | `plugins/...` と `CHANGELOG.md` の取得 |
| `LUDAS_UPDATE_TREE_URL` | GitHub の tree API（`main`、`recursive=1`） | ファイルの一覧 |

## 規則

| 状況 | 結果 |
|------|------|
| 導入記録がない、壊れている、知らない形式 | `status: "unknown"`、理由。取得は行わない |
| 導入記録の版が `x.y.z` でない | `status: "unknown"`、理由 |
| 取得に失敗（接続、ステータス、10 秒、JSON） | `status: "unavailable"`、理由、`installedVersion` |
| 導入先 < 最新 | `outdated`。`changes`、`summaries`、`translations` |
| 導入先 = 最新 | `current`。`changes` と `summaries` は空 |
| 導入先 > 最新 | `ahead` |
| 導入記録のルートが、最新の `routes.json` にない | `outdated` のまま、`changes` を出さず、`reason` で伝える |
| `CHANGELOG.md` に、最新の版の項目がない | その版の `text` は null（要約は、項目がある版だけ返す） |
| 変更の一覧を取得できない（版は取得できた） | `outdated` のまま、`changes` は null、`reason` で伝える |

## 不変条件

- 導入先にファイルを作らない、変えない、消さない。
- 取得できなかったとき、手元の別の版を、最新の版として使わない。
- 導入先のルートに入らない rules は、`changes` に出さない。
