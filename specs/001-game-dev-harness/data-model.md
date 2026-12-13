# Data Model: ゲーム開発用ハーネス

仕様の Key Entities を、スクリプトが扱うデータの形にする。用語は `GLOSSARY.md` に従う。

## Route（ルート）

対象プロジェクトの作り方の種別。`config/routes.json` に定義する。

| 項目 | 内容 |
|------|------|
| `id` | `unity`、`unreal`、`custom-cpp`、`custom-rust`、`server-go`、`server-csharp`、`server-cpp`、`server-rust` のいずれか（機能 002 で、8つに更新） |
| `label` | 利用者に見せる名前（例: 「Unity」「自作ゲーム（C++ と Vulkan）」） |
| `ruleSets` | 取り込む rules のセット名の一覧 |
| `notices` | 導入時に利用者へ知らせる文言の一覧 |
| `enginePlugin` | ルートに合わせて導入するエンジンのプラグイン。なければ `null`。`name`、`marketplace`、`marketplaceSource`（追加が要るときだけ）を持つ |

| `id` | `ruleSets` | `notices` |
|------|------------|-----------|
| `unity` | `common`、`csharp`、`unity` | なし |
| `unreal` | `common`、`cpp`、`unreal` | なし |
| `custom-cpp` | `common`、`cpp` | Vulkan 向けの指針は含まれない（FR-013） |
| `custom-rust` | `common`、`rust` | Vulkan 向けの指針は含まれない（FR-013） |
| `server-go` | `common`、`go` | なし |
| `server-csharp` | `common`、`csharp` | なし |
| `server-cpp` | `common`、`cpp` | なし |
| `server-rust` | `common`、`rust` | なし |

| `id` | `enginePlugin` |
|------|----------------|
| `unity` | `unity@unity-agent-plugin`（`marketplaceSource`: `Unity-Technologies/unity-agent-plugin`） |
| `unreal` | `unreal-engine-skills-for-claude-code@claude-plugins-official` |
| `custom-cpp`、`custom-rust`、`server-go`、`server-csharp`、`server-cpp`、`server-rust` | `null` |

**検証**: `id` は8つのどれか1つだけ（FR-006、機能 002 で更新）。`ruleSets` の名前は、`rules/` 直下のディレクトリ名と一致する。

## RuleSet（rules のセット）

`plugins/ludas-harness/rules/<セット名>/` 直下の `.md` ファイルの集まり。セット名は `common`、`cpp`、`csharp`、`rust`。

## RuleFile（rules のファイル）

| 項目 | 内容 |
|------|------|
| `path` | セット名からの相対パス（例: `cpp/coding-style.md`）。導入先でも同じ相対パスで置く |
| `sha256` | 改行を LF にそろえた内容のハッシュ |

## InstallManifest（導入記録）

導入先の `.claude/rules/ludas/.manifest.json`。最後に導入した状態を記録する。

| 項目 | 内容 |
|------|------|
| `schemaVersion` | 記録の形式の版（整数。1） |
| `harnessVersion` | 導入したハーネスの版（`plugin.json` の `version`） |
| `route` | 導入したルートの `id` |
| `files` | `path` をキー、導入時の `sha256` を値とするオブジェクト |

**検証**: `files` のキーは、`route` の `ruleSets` から作った `RuleFile` の `path` の部分集合。記録が壊れている、読めない、または `schemaVersion` が知らない新しい版の場合は、記録がないものとして扱う（すべて「判定不能 = 変更済み」になり、何も変更しない）。

## FileState（ファイルの状態）

導入先の1ファイルを、記録と現在の内容から判定した結果。

| 状態 | 条件 |
|------|------|
| `absent` | 導入先にファイルがない |
| `unchanged` | 現在のハッシュが記録と同じ |
| `modified` | 現在のハッシュが記録と違う |
| `unknown` | 記録がない／読めない・壊れている／そのファイルの記録がない／`schemaVersion` が未知の新しい版（`modified` と同じ扱い） |

## ActionPlan（実行計画）

`plan` の出力。`apply` が実行する内容と同じで、何も書き込まない。

| `action` | 意味 | 該当する状態 |
|----------|------|--------------|
| `add` | 新しく置く | 新ルートのファイルが `absent` |
| `update` | 最新版へ更新する | 新ルートのファイルが `unchanged` で、内容が違う |
| `noop` | 何もしない | 新ルートのファイルが `unchanged` で、内容が同じ |
| `keep-modified` | 残す。利用者に知らせる | `modified` または `unknown` |
| `remove` | 取り除く（確認が要る） | 前のルートのファイルで、新ルートにはなく、`unchanged` |

**制約**:
- `remove` が1件でもあれば、`apply` は `--approve-removal` なしでは何も変更しない（FR-016）。
- `keep-modified` のファイルは、どの `action` の対象にもならない（FR-017）。
- 同じ入力で `apply` を2回実行すると、2回目の `action` はすべて `noop` か `keep-modified` になる（FR-012）。

## DenyList（止めるスキルの一覧）

`config/deny.json`。`permissions.deny` に書く項目の配列。先頭に、元にした anvil-harness の版（`basedOn`）を持つ。

| 項目 | 内容 |
|------|------|
| `basedOn` | 元にした anvil-harness の版（`0.2.0`） |
| `deny` | 止めるスキルの一覧（`Skill(...)` の形の文字列11件） |

**状態遷移**: 導入先の `permissions.deny` は、`merge-deny` で「和集合」になる。項目は足されるだけで、消えることはない。

## 状態遷移（導入先の rules）

```text
(なし) ──setup──▶ 導入済み(route=A)
導入済み(A) ──setup(同じ A)──▶ 導入済み(A)       # 未変更のものだけ更新。変更済みは残す
導入済み(A) ──setup(B、承認)──▶ 導入済み(B)       # 未変更の A のみを取り除く。変更済みは残す
導入済み(A) ──setup(B、断る)──▶ 導入済み(A)       # 何も変更しない
```
