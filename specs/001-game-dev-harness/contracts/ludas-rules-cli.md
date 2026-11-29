# Contract: `ludas-rules.mjs`（コマンドライン）

`plugins/ludas-harness/scripts/ludas-rules.mjs` の入出力を定める。`setup` スキルと、`tests/` が、この契約に従う。

```text
node ludas-rules.mjs <command> --project <対象プロジェクトのパス> [options]
```

共通の規則:
- 出力は標準出力に JSON 1つ。人が読むメッセージは、`message` フィールドか標準エラーに出す。
- 終了コード: `0` 成功、`2` 利用者の承認が要るため何も変更していない、`1` それ以外の失敗。
- `--project` は必須。存在しなければ、終了コード `1`。
- 書き込むのは、`<project>/.claude/rules/ludas/` と `<project>/.claude/settings.json` のみ。
- 導入記録（`.manifest.json`）は、信頼できないデータとして扱う。記録のキーは、`rules/ludas` からの相対パスで、`..`、絶対パス、`\`、`:`、`.md` 以外を含むものは、無視する（計画にも載せず、削除もしない）。ファイルでないもの（ディレクトリ、シンボリックリンク）には触れない。
- 想定外のエラー（入出力の失敗など）も、標準出力に `{ "error": ... }` を1つ出して、終了コード `1` にする。スタックトレースは出さない。

## `check-anvil`

anvil-harness の導入手順が済んでいるかを調べる。何も書き込まない。

**出力**:

```json
{
  "ok": false,
  "missing": [
    "enabledPlugins に anvil-harness@anvil-marketplace がない",
    ".specify/ がない",
    "permissions.deny に Skill(superpowers:brainstorming) がない"
  ]
}
```

- `ok` は、`missing` が空のときだけ `true`。
- 終了コードは、どちらでも `0`。

## `plan`

実行計画を出す。何も書き込まない。

**引数**: `--route <unity|unreal|custom-cpp|custom-rust|server-go|server-csharp|server-cpp|server-rust>`（必須。機能 002 で、8つに更新）

**出力**:

```json
{
  "route": "unity",
  "previousRoute": null,
  "actions": [
    { "action": "add", "path": "common/coding-style.md" },
    { "action": "keep-modified", "path": "csharp/testing.md" },
    { "action": "remove", "path": "cpp/patterns.md" }
  ],
  "notices": [],
  "enginePlugin": { "name": "unity@unity-agent-plugin", "marketplaceSource": "Unity-Technologies/unity-agent-plugin" },
  "previousEnginePlugin": null,
  "requiresApproval": true
}
```

- `enginePlugin` は、`routes.json` の該当ルートの値。なければ `null`。スクリプトは導入せず、`setup` が利用者の確認を得て導入する（FR-003）。
- `previousEnginePlugin` は、ルートを選び直したときの、前のルートの `enginePlugin`。前のルートがない、今回と同じルート、前のルートがエンジンのプラグインを持たない、のいずれかなら `null`。`setup` が、残っていることを知らせるために使う（取り除かない: FR-003）。
- `requiresApproval` は、`remove` が1件以上あるとき `true`。
- `notices` は、`routes.json` の該当ルートの文言。
- 不明な `--route` は、終了コード `1`。

## `apply`

計画を実行する。

**引数**: `--route <...>`（必須）、`--approve-removal`（任意）

**動作**:
1. `plan` と同じ計画を作る。
2. `requiresApproval` が `true` で `--approve-removal` がなければ、何も書き込まず、終了コード `2`。
3. `add` と `update` のファイルを書く。`remove` のファイルを削除する。`keep-modified` と `noop` には触らない。
4. 導入記録 `.manifest.json` は、ファイルを1つ書く（取り除く）たびに更新する。最後に、新しいルートの記録にそろえる（新しいルートの対象ではないものは外し、`keep-modified` のファイルの記録は、元のハッシュのまま残す）。
5. 途中で失敗したときは、書けた分が導入記録に残る。原因を直して再実行すれば、書けた分は `noop` になり、続きから入る。

**出力**: `plan` の出力と同じ形に、実行結果を加える。

```json
{
  "route": "unity",
  "applied": true,
  "actions": [ { "action": "add", "path": "common/coding-style.md" } ],
  "notices": []
}
```

**失敗したとき**（終了コード `1`）: `error` に加えて、それまでに完了した分を `completed` で返す。

```json
{
  "error": "想定外のエラー: EEXIST: ...",
  "completed": [ { "action": "add", "path": "common/a.md" } ]
}
```

**保証**: 同じ状態で `apply` を2回実行すると、2回目は `add`、`update`、`remove` が0件で、ファイルは1つも書き換わらない（FR-012、SC-004）。

## `merge-deny`

`config/deny.json` の項目を、`<project>/.claude/settings.json` の `permissions.deny` に足す。

**出力**:

```json
{
  "added": ["Skill(superpowers:brainstorming)"],
  "alreadyPresent": 10
}
```

**保証**:
- 既存の設定（`enabledPlugins`、他の `permissions` など）は、変更も削除もしない。
- 足りない項目だけを足す。足す項目がなければ、ファイルを書き換えない。
- `settings.json` がなければ、新しく作る。JSON として読めなければ、何も書かず、終了コード `1`。
