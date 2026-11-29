<!-- source: rules/go/testing.md · source-sha256: 615e2bd9dffd2e1adb164b536f6f1bf24a3aff864fcc72a4bc95d666ad342451 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.go`、`**/go.mod`、`**/go.sum`

# Go テスト

> このファイルは [common/testing.md](../common/testing.md) を Go 固有の内容で拡張する。

## フレームワーク

標準の `go test` を **テーブル駆動テスト** で使う。

## レース検出

常に `-race` フラグを付けて実行する。

```bash
go test -race ./...
```

## カバレッジ

```bash
go test -cover ./...
```
