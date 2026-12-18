# Contract: 止める対象の一覧と、setup の止める設定の追加

この契約は、直したあとの一覧と、`merge-deny` の動きを固定する。実装は、この契約のとおりに書く。直すときは、この契約を先に直す。

## 一覧（`config/deny.json`）

```json
{
  "basedOn": "0.6.0",
  "deny": [
    "Skill(superpowers:brainstorming)",
    "Skill(superpowers:writing-plans)",
    "Skill(superpowers:executing-plans)",
    "Skill(mattpocock-skills:tdd)",
    "Skill(mattpocock-skills:code-review)",
    "Skill(mattpocock-skills:diagnosing-bugs)",
    "Skill(mattpocock-skills:to-spec)",
    "Skill(mattpocock-skills:to-tickets)",
    "Skill(mattpocock-skills:implement)",
    "Skill(mattpocock-skills:implement-spec)",
    "Skill(mattpocock-skills:pr)",
    "Skill(mattpocock-skills:wayfinder)"
  ],
  "removed": [
    "Skill(speckit-taskstoissues)"
  ]
}
```

## `merge-deny` の動き

入力: 対象プロジェクトの `.claude/settings.json`（なくてもよい）。出力: JSON `{ added, alreadyPresent, removed }`。

| 導入先の状態 | 結果 | ファイル |
|--------------|------|----------|
| `settings.json` がない | `added` は 12 件、`alreadyPresent` は 0、`removed` は空 | 新しく作る（12 件） |
| `permissions.deny` がない | 同じ | `permissions.deny` を作る |
| 12 件がすべてあり、外れた項目がない | `added` は空、`alreadyPresent` は 12、`removed` は空 | 触れない |
| 外れた 1 件を持つ | `removed` は `["Skill(speckit-taskstoissues)"]`。足りない項目があれば `added` に入る | その 1 件を外し、足りない項目を足す。ほかの項目と順序は、そのまま |
| ユーザーが足したほかの設定（`Skill(mine)` など）を持つ | `removed` に入らない | そのまま残る |

- 外す項目は、`removed` に入っている文字列と、完全一致するものだけである。導入先に同じ項目が複数あっても、すべて外し、結果の `removed` には 1 回だけ入れる。
- `removed` が配列でない、または、`deny` と同じ項目を含むときは、何も書かず終了コード 1（一覧の誤りは、導入先に持ち込まない）。`removed` がなければ、空として扱う。
- 足す項目も外す項目もなければ、ファイルに触れない（書式も変えない）。
- `permissions.deny` が配列でない、`settings.json` が JSON として読めない、のときは、これまでどおり、何も書かず終了コード 1。

## setup のスキル（手順 7）

`merge-deny` の結果のうち、`removed` が空でないときは、「止める対象から外れた項目を、導入先から外しました」と、外した項目を示す。`added` と並べて報告する。`removed` が空なら、何も言わない。既存の「実際に止まるかは確認していない」という注意は、そのまま残す。

## CHANGELOG.md の 0.15.0 の項目（README の段落も同じ内容）

`0.15.0` では、止める対象の一覧（開発フローで使わないスキル）を、anvil-harness 0.6.0 に合わせました（機能 015）。spec-kit の更新で上流から無くなった `Skill(speckit-taskstoissues)` を、一覧から外し、基準の版を 0.6.0 にしました。setup は、導入先の `permissions.deny` に残っている、この 1 件を外します。ユーザーが自分で足したほかの設定は、消しません。この 1 件と同じ文字列を、ユーザーが自分で足していた場合も、外れます。導入先では、更新したあとに `/ludas-harness:setup` を再実行すると、外れます。
