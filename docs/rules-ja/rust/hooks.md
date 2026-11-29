<!-- source: rules/rust/hooks.md · source-sha256: 74c47b3b069498f3169b241bd362e824733f6dee0519b866d3234dcc0f3090b0 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.rs`、`**/Cargo.toml`

# Rust Hooks

## PostToolUse Hooks

`~/.claude/settings.json` で設定する。

- **cargo fmt**: 編集後に `.rs` ファイルを自動整形する
- **cargo clippy**: Rust ファイルの編集後に lint チェックを実行する
- **cargo check**: 変更後にコンパイルを検証する（`cargo build` より高速）
