# Contract: ludas-rules.mjs の訳の導入（機能 009）

機能 001 の `ludas-rules-cli.md` に足す部分だけを書く。足さない部分は変わらない。

## 引数

- `plan` と `apply` に `--translations`（値なし）を足す。
- 新しいコマンド `check-translations --project <dir>`。

## `plan` / `apply` の出力

`--translations` を付けたとき、または訳の導入記録があるとき、出力に `translations` を足す。どちらでもないときは、今までと同じ出力（`translations` なし）。

```json
{
  "route": "unity",
  "actions": [ { "action": "add", "path": "common/coding-style.md" } ],
  "requiresApproval": false,
  "translations": {
    "requested": true,
    "dir": "docs/ludas-rules-ja",
    "actions": [ { "action": "add", "path": "common/coding-style.md" } ]
  }
}
```

- `actions` は rules の分で、今までと同じ。`translations.actions` は訳の分。
- `requiresApproval` は、rules と訳の、どちらかに `remove` があれば `true`。
- `--approve-removal` は、rules と訳の両方の取り除きを承認する。

## 規則

| 状況 | 結果 |
|------|------|
| `--translations` なし、訳の記録なし | 今までと同じ。訳は何も作らない（`docs/` も触らない） |
| `--translations` あり | ルートに入る訳を、`docs/ludas-rules-ja/` に、rules と同じ規則で導入・更新する |
| `--translations` なし、訳の記録あり | 変更していない訳を `remove` として計画する（承認が要る）。変更した訳は `keep-modified` |
| 承認なしで `remove` がある | 何も書かず、終了コード 2 |
| 導入先に利用者のファイルがある | 記録がなければ `keep-modified`（上書きしない） |
| 置き場所（`.claude/rules/ludas/`、`docs/ludas-rules-ja/`）が、リンクをたどってプロジェクトの外に出る | 何も書かず、終了コード 1 |
| 書いた直後に止まり、記録が遅れた（内容がプラグインの訳と同じ） | 変更済みにせず、`noop` として記録に載せる |
| 途中の失敗 | 終了コード 1。`completed` に、書けた分（rules と訳）を返す。訳の分には `translation: true` が付く |

訳が 0 件になる取り除きのあとは、導入記録と、空になった `docs/ludas-rules-ja/` を取り除く。

## `check-translations`

```json
{ "installed": true }
```

訳の導入記録が読めるときだけ `true`。何も書かない。終了コードは 0。

## 不変条件

- `.claude/rules/` の下に、訳は書かない。
- rules の導入記録（`.claude/rules/ludas/.manifest.json`）の形と、ファイルごとの指紋は、この機能で変わらない（`harnessVersion` は、プラグインの版が上がった再実行で、今までどおり更新される）。
- 訳の内容は、プラグインの訳と同じ（書き換えない）。
