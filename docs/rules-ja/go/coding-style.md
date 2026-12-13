<!-- source: rules/go/coding-style.md · source-sha256: db4e335dde8bd084729140cf0f13c35ddfacd023e94db51297c8348f8ca5541c -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.go`、`**/go.mod`、`**/go.sum`

# Go コーディングスタイル

## ファイルのエンコーディング

- ソースファイルは、BOM **なし**の UTF-8 で保存する。ツールチェーンは BOM を必要とせず、BOM はファイルを読むツールを壊すことがある。
