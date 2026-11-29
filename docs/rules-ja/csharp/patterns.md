<!-- source: rules/csharp/patterns.md · source-sha256: 05ed05365fd93ac93245244878229106eefb88164db43555d14d8bbd4999023f -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cs`、`**/*.csx`

# C# パターン

> このファイルは [common/patterns.md](../common/patterns.md) を C# 固有の内容で拡張する。

## API レスポンスパターン

```csharp
public sealed record ApiResponse<T>(
    bool Success,
    T? Data = default,
    string? Error = null,
    object? Meta = null);
```

## リポジトリパターン

```csharp
public interface IRepository<T>
{
    Task<IReadOnlyList<T>> FindAllAsync(CancellationToken cancellationToken);
    Task<T?> FindByIdAsync(Guid id, CancellationToken cancellationToken);
    Task<T> CreateAsync(T entity, CancellationToken cancellationToken);
    Task<T> UpdateAsync(T entity, CancellationToken cancellationToken);
    Task DeleteAsync(Guid id, CancellationToken cancellationToken);
}
```

## オプションパターン

設定は、コードベース全体で生の文字列を読むのではなく、強く型付けされたオプションで扱う。

```csharp
public sealed class PaymentsOptions
{
    public const string SectionName = "Payments";
    public required string BaseUrl { get; init; }
    public required string ApiKeySecretName { get; init; }
}
```

## 依存性注入

- サービスの境界ではインターフェースに依存する
- コンストラクタは絞り込む。サービスが多すぎる依存を必要とするなら、責務を分割する
- ライフタイムは意図して登録する。ステートレス／共有サービスは singleton、リクエストデータは scoped、軽量で純粋なワーカーは transient
