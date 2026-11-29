<!-- source: rules/common/performance.md · source-sha256: be0e6d1f22ba30b5b574fa1413a48aa69106fbdc5bba46f776b2532cc3ead3ff -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

# パフォーマンス最適化

## モデル選択戦略

**Haiku**（Sonnet の能力の 90%、コストは 3 分の 1）:
- 頻繁に呼び出される軽量なエージェント
- ペアプログラミングとコード生成
- マルチエージェントシステムのワーカーエージェント

**Sonnet**（最良のコーディングモデル）:
- 主要な開発作業
- マルチエージェントワークフローのオーケストレーション
- 複雑なコーディングタスク

**Opus**（最も深い推論）:
- 複雑なアーキテクチャ上の判断
- 最大限の推論が必要な場合
- 調査・分析タスク

## コンテキストウィンドウの管理

次の作業ではコンテキストウィンドウの最後の 20% を避ける:
- 大規模なリファクタリング
- 複数ファイルにまたがる機能実装
- 複雑な相互作用のデバッグ

コンテキストへの感度が低いタスク:
- 単一ファイルの編集
- 独立したユーティリティの作成
- ドキュメントの更新
- 単純なバグ修正

## Extended Thinking と Plan Mode

Extended thinking は既定で有効で、内部推論のために最大 31,999 トークンを確保する。

Extended thinking の制御方法:
- **Toggle**: Option+T (macOS) / Alt+T (Windows/Linux)
- **Config**: `~/.claude/settings.json` に `alwaysThinkingEnabled` を設定する
- **Budget cap**: `export MAX_THINKING_TOKENS=10000` (bash) または `$env:MAX_THINKING_TOKENS = "10000"` (PowerShell)
- **Verbose mode**: Ctrl+O で思考の出力を表示する

深い推論を要する複雑なタスクでは:
1. Extended thinking が有効であることを確認する（既定で有効）
2. 構造化されたアプローチのために **Plan Mode** を有効にする
3. 徹底した分析のために複数回の批評ラウンドを行う
4. 多様な視点のために役割分担したサブエージェントを使う

## ビルドのトラブルシューティング

ビルドが失敗した場合:
1. エラーメッセージを分析する
2. 少しずつ修正する
3. 修正のたびに検証する
