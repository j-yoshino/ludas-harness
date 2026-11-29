<!-- source: rules/csharp/testing.md · source-sha256: 797db2f53f2dd34c2fb2732d9498d63b818473c6599e9124c46c668ab70226a6 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cs`、`**/*.csx`、`**/*.csproj`

# C# テスト

> このファイルは [common/testing.md](../common/testing.md) を C# 固有の内容で拡張する。

## テストフレームワーク

- 単体テストと統合テストには **xUnit** を優先する
- 読みやすいアサーションには **FluentAssertions** を使う
- 依存のモック化には **Moq** または **NSubstitute** を使う
- 統合テストに実インフラが必要なときは **Testcontainers** を使う

## テストの構成

- `tests/` 配下は `src/` の構造をなぞる
- 単体、統合、エンドツーエンドのカバレッジを明確に分ける
- テスト名は実装の詳細ではなく、振る舞いで付ける

```csharp
public sealed class OrderServiceTests
{
    [Fact]
    public async Task FindByIdAsync_ReturnsOrder_WhenOrderExists()
    {
        // Arrange
        // Act
        // Assert
    }
}
```

## ASP.NET Core 統合テスト

- API の統合カバレッジには `WebApplicationFactory<TEntryPoint>` を使う
- 認証、検証、シリアライズは、ミドルウェアを迂回せず HTTP 経由でテストする

## カバレッジ

- 行カバレッジ 80% 以上を目標にする
- ドメインロジック、検証、認証、失敗パスにカバレッジを集中させる
- CI では、可能な場合カバレッジ収集を有効にして `dotnet test` を実行する
