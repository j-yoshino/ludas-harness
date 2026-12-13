# ハーネスは、プラグイン＋マーケットプレイスで配る

ハーネスを複数の対象プロジェクトに届けるため、anvil-harness と同じ形（Claude Code のマーケットプレイス＋プラグイン）で配る。依存には anvil-harness だけを宣言し、プラグインに同梱できない rules のコピーと `permissions.deny` の設定、ルートに合うエンジン（Unity／Unreal）のプラグインの導入は `setup` スキルが行う。Unity のプラグインのライセンスが Unity を使うプロジェクトに限るため、エンジンのプラグインは依存にしない。更新を配れること、`setup` の流れを再利用できることが理由。

## Considered Options

- **テンプレートのリポジトリ**: ファイルを丸ごとコピーする。単純だが、導入後の更新を配れず、対象プロジェクトごとにずれていく。

## Consequences

- 依存先が別のマーケットプレイスにあるため、`marketplace.json` に `allowCrossMarketplaceDependenciesOn` が要る。
- 現時点で検証したのは Claude Code のみ。Codex・Antigravity への対応は将来の目標で、検証していない。
