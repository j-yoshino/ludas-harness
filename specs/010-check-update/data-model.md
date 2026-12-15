# Data Model: 010

## 入力

| 入力 | 場所 | 使い方 |
|------|------|--------|
| 導入記録（rules） | `<project>/.claude/rules/ludas/.manifest.json` | `harnessVersion`（導入先の版）、`route`、`files`（導入時の指紋） |
| 導入記録（訳） | `<project>/docs/ludas-rules-ja/.manifest.json` | あるときだけ使う。形は rules と同じ |
| 導入先のファイル | `.claude/rules/ludas/**/*.md`、`docs/ludas-rules-ja/**/*.md` | 変更済みの判定のため、読むだけ |
| 配布元の `main` | R2 のとおり | 最新の版、ルートの定義、要約、最新の rules と訳 |

## 出力: UpdateCheck

| 項目 | 型 | 説明 |
|------|----|------|
| `status` | 文字列 | `outdated`（古い）、`current`（同じ）、`ahead`（新しい）、`unknown`（導入先の版を判定できない）、`unavailable`（最新の版を取得できない） |
| `reason` | 文字列 | `unknown` と `unavailable` のときの理由 |
| `installedVersion` | 文字列 または null | 導入記録の版。読めないときは null |
| `latestVersion` | 文字列 または null | 取得できないときは null |
| `route` | 文字列 または null | 導入記録のルート |
| `changes` | 配列 | rules の変更。`status` が `outdated` のときだけ |
| `translations` | 物体 | `installed`（真偽）。`installed` が真で `outdated` のとき、`changes` 配列も持つ。偽のとき、`note`（1 行の案内） |
| `summaries` | 配列 | `{ version, text }`（`text` は null もある）。新しい順 |

### 変更の項目

| 項目 | 型 | 説明 |
|------|----|------|
| `path` | 文字列 | `<セット>/<ファイル>.md` |
| `change` | `add` / `update` / `remove` | R3 |
| `modified` | 真偽 | 導入先で変更済み。真なら、更新しても残る |

## 状態の決まり方

```text
導入記録なし/壊れている/版が読めない ──▶ unknown（理由つき。最新の版は取得を試みない）
最新の版を取得できない               ──▶ unavailable（導入先の版は示す）
導入先 < 最新                       ──▶ outdated（changes、summaries、案内）
導入先 = 最新                       ──▶ current
導入先 > 最新                       ──▶ ahead
```
