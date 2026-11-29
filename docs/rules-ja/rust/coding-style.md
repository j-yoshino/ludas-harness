<!-- source: rules/rust/coding-style.md · source-sha256: 429dc240239a0c18c438e87282422cd898841c553e1639bc8ddb3f7fe3a9f887 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.rs`

# Rust Coding Style

> このファイルは [common/coding-style.md](../common/coding-style.md) を Rust 固有の内容で拡張する。

## Formatting

- 強制には **rustfmt** を使う。コミット前に必ず `cargo fmt` を実行する
- lint には **clippy** を使う。`cargo clippy -- -D warnings`（警告をエラーとして扱う）
- インデントは 4 スペース（rustfmt のデフォルト）
- 最大行幅は 100 文字（rustfmt のデフォルト）

## Immutability

Rust の変数はデフォルトで不変である。これを活用する。

- デフォルトは `let` を使う。変更が必要なときだけ `let mut` を使う
- その場で変更するより、新しい値を返す方を選ぶ
- 関数がアロケートするかどうか分からない場合は `Cow<'_, T>` を使う

```rust
use std::borrow::Cow;

// GOOD — immutable by default, new value returned
fn normalize(input: &str) -> Cow<'_, str> {
    if input.contains(' ') {
        Cow::Owned(input.replace(' ', "_"))
    } else {
        Cow::Borrowed(input)
    }
}

// BAD — unnecessary mutation
fn normalize_bad(input: &mut String) {
    *input = input.replace(' ', "_");
}
```

## Naming

Rust の標準的な規約に従う。
- 関数、メソッド、変数、モジュール、クレートには `snake_case`
- 型、トレイト、列挙型、型パラメータには `PascalCase`（UpperCamelCase）
- 定数と static には `SCREAMING_SNAKE_CASE`
- ライフタイムは短い小文字（`'a`、`'de`）。複雑な場合は説明的な名前（`'input`）

## Ownership and Borrowing

- デフォルトは借用（`&T`）。保存または消費が必要なときだけ所有権を取る
- 根本原因を理解しないまま、借用チェッカーを満たすためにクローンしない
- 関数パラメータでは `String` より `&str`、`Vec<T>` より `&[T]` を受け取る
- `String` を所有する必要があるコンストラクタには `impl Into<String>` を使う

```rust
// GOOD — borrows when ownership isn't needed
fn word_count(text: &str) -> usize {
    text.split_whitespace().count()
}

// GOOD — takes ownership in constructor via Into
fn new(name: impl Into<String>) -> Self {
    Self { name: name.into() }
}

// BAD — takes String when &str suffices
fn word_count_bad(text: String) -> usize {
    text.split_whitespace().count()
}
```

## Error Handling

- 伝播には `Result<T, E>` と `?` を使う。本番コードで `unwrap()` を使わない
- **ライブラリ**: `thiserror` で型付きエラーを定義する
- **アプリケーション**: 柔軟なエラーコンテキストには `anyhow` を使う
- `.with_context(|| format!("failed to ..."))?` でコンテキストを付与する
- `unwrap()` / `expect()` はテストと、到達不可能であることが確実な状態に限る

```rust
// GOOD — library error with thiserror
#[derive(Debug, thiserror::Error)]
pub enum ConfigError {
    #[error("failed to read config: {0}")]
    Io(#[from] std::io::Error),
    #[error("invalid config format: {0}")]
    Parse(String),
}

// GOOD — application error with anyhow
use anyhow::Context;

fn load_config(path: &str) -> anyhow::Result<Config> {
    let content = std::fs::read_to_string(path)
        .with_context(|| format!("failed to read {path}"))?;
    toml::from_str(&content)
        .with_context(|| format!("failed to parse {path}"))
}
```

## Iterators Over Loops

変換にはイテレータチェーンを選ぶ。複雑な制御フローにはループを使う。

```rust
// GOOD — declarative and composable
let active_emails: Vec<&str> = users.iter()
    .filter(|u| u.is_active)
    .map(|u| u.email.as_str())
    .collect();

// GOOD — loop for complex logic with early returns
for user in &users {
    if let Some(verified) = verify_email(&user.email)? {
        send_welcome(&verified)?;
    }
}
```

## Module Organization

型ではなくドメインで整理する。

```text
src/
├── main.rs
├── lib.rs
├── auth/           # Domain module
│   ├── mod.rs
│   ├── token.rs
│   └── middleware.rs
├── orders/         # Domain module
│   ├── mod.rs
│   ├── model.rs
│   └── service.rs
└── db/             # Infrastructure
    ├── mod.rs
    └── pool.rs
```

## Visibility

- デフォルトは private。内部での共有には `pub(crate)` を使う
- クレートの公開 API に含まれるものだけを `pub` にする
- 公開 API は `lib.rs` から再エクスポートする

## ファイルのエンコーディング

- ソースファイルは、BOM **なし**の UTF-8 で保存する。ツールチェーンは BOM を必要とせず、BOM はファイルを読むツールを壊すことがある。
