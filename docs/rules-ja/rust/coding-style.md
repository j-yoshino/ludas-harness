<!-- source: rules/rust/coding-style.md · source-sha256: c26cae5942425c3e6b6e10ae100827c46c277f5ff6db3c4f046f5cfc3b17ab22 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.rs`

# Rust Coding Style

## ファイルのエンコーディング

- ソースファイルは、BOM **なし**の UTF-8 で保存する。ツールチェーンは BOM を必要とせず、BOM はファイルを読むツールを壊すことがある。
