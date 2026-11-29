# Contract: ルートと、`setup` の対話

機能 001 の契約（`specs/001-game-dev-harness/contracts/`）のうち、ルートに関わる部分の変更。スクリプトのコマンドライン（`ludas-rules.mjs` の `check-anvil`、`plan`、`apply`、`merge-deny`）の入出力は、**変わらない**。

## `--route` の値

`plan` と `apply` の `--route` に渡せる値は、次の8つ。

```text
unity | unreal | custom-cpp | custom-rust | server-go | server-csharp | server-cpp | server-rust
```

それ以外は、機能 001 のとおり、何も書かず、終了コード `1`。

## `plan` の出力（変わらない形）

サーバーのルートでは、次のようになる。

```json
{
  "route": "server-go",
  "previousRoute": null,
  "actions": [ { "action": "add", "path": "common/coding-style.md" }, { "action": "add", "path": "go/google-style.md" } ],
  "notices": [],
  "enginePlugin": null,
  "previousEnginePlugin": null,
  "requiresApproval": false
}
```

- `enginePlugin` は `null`、`notices` は空（FR-004）。
- 種別をまたぐ選び直し（例: `server-csharp` → `unity`）では、前後に共通するセット（`common`、`csharp`）は `noop`、新しいセット（`unity`）は `add`、前のルートだけのセットは `remove`（承認が要る）になる。

## `setup` スキルの対話（`SKILL.md` の手順 2）

利用者に、次の順で聞く。

1. **種別**: Unity／Unreal Engine／自作ゲーム／ゲームサーバー。
2. **言語**（種別が自作ゲームまたはゲームサーバーのときだけ）:
   - 自作ゲーム: C++／Rust
   - ゲームサーバー: Go／C#／C++／Rust

   Unity と Unreal Engine は、言語を聞かない。

組み立てる `--route`:

| 種別 | 言語 | `--route` |
|------|------|-----------|
| Unity | （固定） | `unity` |
| Unreal Engine | （固定） | `unreal` |
| 自作ゲーム | C++ | `custom-cpp` |
| 自作ゲーム | Rust | `custom-rust` |
| ゲームサーバー | Go | `server-go` |
| ゲームサーバー | C# | `server-csharp` |
| ゲームサーバー | C++ | `server-cpp` |
| ゲームサーバー | Rust | `server-rust` |

利用者へ伝えること:
- Unity や Unreal Engine の専用サーバー（Dedicated Server）は、それぞれのエンジンのルートで扱う。ゲームサーバーの種別は、エンジンを使わないサーバー用である。
- 自作ゲームのルートでは、Vulkan 向けの指針が含まれない（`notices`）。サーバーのルートでは、この告知は出ない。

## 変わらないもの

- 導入先の `.claude/rules/ludas/`、導入記録 `.manifest.json` の形（`schemaVersion` は 1 のまま）。
- 承認（`--approve-removal`）、変更済みの rules の保護、終了コード。
- `merge-deny`、`check-anvil`。
