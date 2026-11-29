<!-- source: rules/go/hooks.md · source-sha256: 8ceff15dc687d98a9c09835bba73b9136ad240944c66affc03af7265641a0e3f -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.go`、`**/go.mod`、`**/go.sum`

# Go フック

## PostToolUse フック

`~/.claude/settings.json` に設定する。

- **gofmt/goimports**: 編集後に `.go` ファイルを自動整形する
- **go vet**: `.go` ファイルの編集後に静的解析を実行する
- **staticcheck**: 変更したパッケージに対して拡張静的チェックを実行する
