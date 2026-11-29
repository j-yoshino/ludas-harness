<!-- source: rules/go/coding-style.md · source-sha256: 63674db31fa86940ec741b697689274427d78ce6063a0634012887494d516c70 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.go`、`**/go.mod`、`**/go.sum`

# Go コーディングスタイル

> このファイルは [common/coding-style.md](../common/coding-style.md) を Go 固有の内容で拡張する。

## フォーマット

- **gofmt** と **goimports** は必須とし、スタイルの議論は行わない

## 設計原則

- インターフェースを受け取り、構造体を返す
- インターフェースは小さく保つ（メソッド 1〜3 個）

## エラーハンドリング

エラーは常にコンテキストを付けてラップする。

```go
if err != nil {
    return fmt.Errorf("failed to create user: %w", err)
}
```

## ファイルのエンコーディング

- ソースファイルは、BOM **なし**の UTF-8 で保存する。ツールチェーンは BOM を必要とせず、BOM はファイルを読むツールを壊すことがある。
