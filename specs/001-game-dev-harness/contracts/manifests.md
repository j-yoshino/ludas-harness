# Contract: マーケットプレイスとプラグインのマニフェスト

利用者に見える入口。`claude plugin validate --strict` を通ることが条件。

## `.claude-plugin/marketplace.json`（リポジトリ直下）

```json
{
  "name": "ludas-marketplace",
  "owner": { "name": "<所有者>" },
  "metadata": { "description": "ludas-harness（ゲーム開発用ハーネス）を配布するマーケットプレイス" },
  "allowCrossMarketplaceDependenciesOn": [
    "anvil-marketplace",
    "claude-plugins-official",
    "i-have-adhd"
  ],
  "plugins": [
    {
      "name": "ludas-harness",
      "source": "./plugins/ludas-harness",
      "description": "ゲーム開発用の rules と導入手順を、anvil-harness の開発フローに加えるプラグイン"
    }
  ]
}
```

## `plugins/ludas-harness/.claude-plugin/plugin.json`

```json
{
  "name": "ludas-harness",
  "version": "0.1.0",
  "author": { "name": "<所有者>" },
  "description": "ゲーム開発用の rules と導入手順を、anvil-harness の開発フローに加えるプラグイン（Claude Code のみ検証）",
  "dependencies": [
    "anvil-harness@anvil-marketplace"
  ]
}
```

## `skills/setup/SKILL.md`（スキルの入口）

- `name`: `setup`（呼び出しは `/ludas-harness:setup`）
- `disable-model-invocation: true`（利用者が明示して呼ぶ。anvil-harness の `setup` と同じ）
- 手順（実行前に、各手順の内容を利用者へ伝える）:
  1. `check-anvil` を実行する。`ok: false` なら、不足を示し、「先に `/anvil-harness:setup` を実行してください」と案内して終わる。何も書かない（FR-010）。
  2. ルートを利用者に選ばせる（種別 → 言語の2段階。8つ。FR-004。機能 002 で更新。対話の詳細は `specs/002-official-style-rules/contracts/routes.md`）。
  3. `plan` を実行し、結果を示す。`keep-modified` があれば、残すファイルを知らせる（FR-017）。`notices` があれば、そのまま伝える（FR-013）。
  4. `requiresApproval` が `true` なら、取り除くファイルを示して確認する。断られたら、何も変更せずに終わる（FR-016）。
  5. `apply` を実行する（承認されたときだけ `--approve-removal` を付ける）。
  6. `merge-deny` を実行する（FR-009）。止める設定が実際に効くかは確認しないことを、利用者へ伝える。
  7. ルートに `enginePlugin` があれば、導入するプラグインと実行するコマンドを示して、利用者の確認を得る。承認されたら導入する。断られた、または失敗したときは、rules の導入はそのままにして、入っていないことを知らせる（FR-003）。ルートが選び直しで、前のルートのエンジンのプラグインが入っていれば、残っていることを知らせる（取り除かない）。
  8. 実行したこと、実行しなかったこと、確認できなかったことを報告する。

## 契約が満たすべき条件

| 条件 | 対応する要件 |
|------|--------------|
| Codex、Antigravity 用のマニフェストを持たない | FR-014 |
| 依存に ECC のプラグインを含まない | FR-007 |
| 依存に anvil-harness だけを含み、Unity と Unreal Engine のプラグインを含まない | FR-002、FR-003 |
| 自作ゲームのルートでは、エンジンのプラグインを導入しない | FR-003 |
