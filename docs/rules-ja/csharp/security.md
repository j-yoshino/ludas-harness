<!-- source: rules/csharp/security.md · source-sha256: 79fac96275fbbd2e369b9a5ec979ed00b797b6c450129fbaf792859d3a59b61d -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cs`、`**/*.csx`、`**/*.csproj`、`**/appsettings*.json`

# C# セキュリティ

> このファイルは [common/security.md](../common/security.md) を C# 固有の内容で拡張する。

## シークレット管理

- API キー、トークン、接続文字列をソースコードにハードコードしない
- 環境変数、ローカル開発では user secrets、本番ではシークレットマネージャーを使う
- `appsettings.*.json` に本物の認証情報を置かない

```csharp
// BAD
const string ApiKey = "sk-live-123";

// GOOD
var apiKey = builder.Configuration["OpenAI:ApiKey"]
    ?? throw new InvalidOperationException("OpenAI:ApiKey is not configured.");
```

## SQL インジェクション対策

- ADO.NET、Dapper、EF Core では常にパラメータ化クエリを使う
- ユーザー入力を SQL 文字列に連結しない
- 動的にクエリを組み立てる前に、ソートフィールドとフィルター演算子を検証する

```csharp
const string sql = "SELECT * FROM Orders WHERE CustomerId = @customerId";
await connection.QueryAsync<Order>(sql, new { customerId });
```

## 入力検証

- DTO はアプリケーションの境界で検証する
- データ注釈、FluentValidation、または明示的なガード節を使う
- ビジネスロジックを実行する前に、不正なモデル状態を拒否する

## 認証と認可

- 独自のトークン解析ではなく、フレームワークの認証ハンドラーを優先する
- 認可ポリシーは、エンドポイントまたはハンドラーの境界で強制する
- 生のトークン、パスワード、PII をログに出さない

## エラー処理

- クライアント向けには安全なメッセージを返す
- 詳細な例外は、構造化コンテキスト付きでサーバー側にログ出力する
- API レスポンスでスタックトレース、SQL テキスト、ファイルシステムのパスを公開しない
