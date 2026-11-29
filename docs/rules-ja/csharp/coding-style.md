<!-- source: rules/csharp/coding-style.md · source-sha256: d63784516a2967e61e892c69c2d6a60a0c1ec6f1f792617fb566f3d608fec2eb -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cs`、`**/*.csx`

# C# コーディングスタイル

> このファイルは [common/coding-style.md](../common/coding-style.md) を C# 固有の内容で拡張する。

## 標準

- 現行の .NET の慣習に従い、null 許容参照型を有効にする
- public および internal の API では明示的なアクセス修飾子を優先する
- ファイルは、そこで定義する主要な型と対応させる

## 型とモデル

- 不変の値的モデルには `record` または `record struct` を優先する
- エンティティや、同一性とライフサイクルを持つ型には `class` を使う
- サービスの境界と抽象には `interface` を使う
- アプリケーションコードでは `dynamic` を避け、ジェネリクスか明示的なモデルを優先する

```csharp
public sealed record UserDto(Guid Id, string Email);

public interface IUserRepository
{
    Task<UserDto?> FindByIdAsync(Guid id, CancellationToken cancellationToken);
}
```

## 不変性

- 共有状態には `init` セッター、コンストラクタ引数、不変コレクションを優先する
- 更新後の状態を作るとき、入力モデルをその場で変更しない

```csharp
public sealed record UserProfile(string Name, string Email);

public static UserProfile Rename(UserProfile profile, string name) =>
    profile with { Name = name };
```

## 非同期とエラー処理

- `.Result` や `.Wait()` のようなブロッキング呼び出しより `async`/`await` を優先する
- public な非同期 API には `CancellationToken` を渡す
- 具体的な例外を投げ、構造化プロパティ付きでログを出す

```csharp
public async Task<Order> LoadOrderAsync(
    Guid orderId,
    CancellationToken cancellationToken)
{
    try
    {
        return await repository.FindAsync(orderId, cancellationToken)
            ?? throw new InvalidOperationException($"Order {orderId} was not found.");
    }
    catch (Exception ex)
    {
        logger.LogError(ex, "Failed to load order {OrderId}", orderId);
        throw;
    }
}
```

## ファイルのエンコーディング

- ソースファイルは、**BOM つき**の UTF-8 で保存する。BOM がないと、Visual Studio など、システムのコードページに頼るツールが、非 ASCII の文字を誤って読み、文字化けすることがある。

## フォーマット

- フォーマットとアナライザーの修正には `dotnet format` を使う
- `using` ディレクティブを整理し、未使用のインポートを削除する
- 本体が1つの式で表せるメソッドは、`=>`（式形式メンバー）で実装する

```csharp
public int Area() => width * height;
```
