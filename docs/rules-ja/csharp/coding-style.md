<!-- source: rules/csharp/coding-style.md · source-sha256: 2681e420091ee62ca9bdd79774f622c141cf82bf4fa8ad803b0cebe4df127227 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cs`、`**/*.csx`

# C# コーディングスタイル

## ファイルのエンコーディング

- ソースファイルは、**BOM つき**の UTF-8 で保存する。BOM がないと、Visual Studio など、システムのコードページに頼るツールが、非 ASCII の文字を誤って読み、文字化けすることがある。

## フォーマット

- 本体が1つの式で表せるメソッドは、`=>`（式形式メンバー）で実装する

```csharp
public int Area() => width * height;
```
