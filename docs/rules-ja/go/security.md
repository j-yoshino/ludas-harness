<!-- source: rules/go/security.md · source-sha256: 72ff9516083e017b718f76e7a6f6838611fa3c02b810b3572fef7d605b38d033 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.go`、`**/go.mod`、`**/go.sum`

# Go セキュリティ

> このファイルは [common/security.md](../common/security.md) を Go 固有の内容で拡張する。

## シークレット管理

```go
apiKey := os.Getenv("OPENAI_API_KEY")
if apiKey == "" {
    log.Fatal("OPENAI_API_KEY not configured")
}
```

## セキュリティスキャン

- 静的セキュリティ解析には **gosec** を使う:
  ```bash
  gosec ./...
  ```

## コンテキストとタイムアウト

タイムアウト制御には常に `context.Context` を使う。

```go
ctx, cancel := context.WithTimeout(ctx, 5*time.Second)
defer cancel()
```
