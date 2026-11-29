<!-- source: rules/rust/security.md · source-sha256: a9b28175f0053748242b9382ee20da276e1ca2bb672499342dc58cef0eb8177b -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.rs`

# Rust Security

> このファイルは [common/security.md](../common/security.md) を Rust 固有の内容で拡張する。

## Secrets Management

- API キー、トークン、認証情報をソースコードにハードコードしない
- 環境変数を使う: `std::env::var("API_KEY")`
- 必須のシークレットが起動時に欠けている場合は即座に失敗させる
- `.env` ファイルは `.gitignore` に入れる

```rust
// BAD
const API_KEY: &str = "sk-abc123...";

// GOOD — environment variable with early validation
fn load_api_key() -> anyhow::Result<String> {
    std::env::var("PAYMENT_API_KEY")
        .context("PAYMENT_API_KEY must be set")
}
```

## SQL Injection Prevention

- 常にパラメータ化クエリを使う。ユーザー入力を SQL 文字列に整形して埋め込まない
- バインドパラメータ付きのクエリビルダまたは ORM（sqlx、diesel、sea-orm）を使う

```rust
// BAD — SQL injection via format string
let query = format!("SELECT * FROM users WHERE name = '{name}'");
sqlx::query(&query).fetch_one(&pool).await?;

// GOOD — parameterized query with sqlx
// Placeholder syntax varies by backend: Postgres: $1  |  MySQL: ?  |  SQLite: $1
sqlx::query("SELECT * FROM users WHERE name = $1")
    .bind(&name)
    .fetch_one(&pool)
    .await?;
```

## Input Validation

- すべてのユーザー入力は、処理の前にシステム境界で検証する
- 型システムで不変条件を強制する（newtype パターン）
- 検証するのではなくパースする。非構造化データは境界で型付き構造体に変換する
- 不正な入力は明確なエラーメッセージで拒否する

```rust
// Parse, don't validate — invalid states are unrepresentable
pub struct Email(String);

impl Email {
    pub fn parse(input: &str) -> Result<Self, ValidationError> {
        let trimmed = input.trim();
        let at_pos = trimmed.find('@')
            .filter(|&p| p > 0 && p < trimmed.len() - 1)
            .ok_or_else(|| ValidationError::InvalidEmail(input.to_string()))?;
        let domain = &trimmed[at_pos + 1..];
        if trimmed.len() > 254 || !domain.contains('.') {
            return Err(ValidationError::InvalidEmail(input.to_string()));
        }
        // For production use, prefer a validated email crate (e.g., `email_address`)
        Ok(Self(trimmed.to_string()))
    }

    pub fn as_str(&self) -> &str {
        &self.0
    }
}
```

## Unsafe Code

- `unsafe` ブロックは最小限にする。安全な抽象化を選ぶ
- すべての `unsafe` ブロックに、不変条件を説明する `// SAFETY:` コメントを付ける
- 借用チェッカーを手軽に回避するために `unsafe` を使わない
- レビューではすべての `unsafe` コードを監査する。正当化がなければ危険信号である
- C ライブラリには `safe` な FFI ラッパーを選ぶ

```rust
// GOOD — safety comment documents ALL required invariants
let widget: &Widget = {
    // SAFETY: `ptr` is non-null, aligned, points to an initialized Widget,
    // and no mutable references or mutations exist for its lifetime.
    unsafe { &*ptr }
};

// BAD — no safety justification
unsafe { &*ptr }
```

## Dependency Security

- `cargo audit` を実行し、依存関係の既知の CVE をスキャンする
- `cargo deny check` を実行し、ライセンスとアドバイザリへの準拠を確認する
- `cargo tree` で推移的依存関係を監査する
- 依存関係を最新に保つ。Dependabot または Renovate を設定する
- 依存関係の数を最小限にする。新しいクレートは追加前に評価する

```bash
# Security audit
cargo audit

# Deny advisories, duplicate versions, and restricted licenses
cargo deny check

# Inspect dependency tree
cargo tree
cargo tree -d  # Show duplicates only
```

## Error Messages

- 内部パス、スタックトレース、データベースエラーを API レスポンスで公開しない
- 詳細なエラーはサーバー側でログに記録し、クライアントには汎用的なメッセージを返す
- 構造化されたサーバー側ログには `tracing` または `log` を使う

```rust
// Map errors to appropriate status codes and generic messages
// (Example uses axum; adapt the response type to your framework)
match order_service.find_by_id(id) {
    Ok(order) => Ok((StatusCode::OK, Json(order))),
    Err(ServiceError::NotFound(_)) => {
        tracing::info!(order_id = id, "order not found");
        Err((StatusCode::NOT_FOUND, "Resource not found"))
    }
    Err(e) => {
        tracing::error!(order_id = id, error = %e, "unexpected error");
        Err((StatusCode::INTERNAL_SERVER_ERROR, "Internal server error"))
    }
}
```
