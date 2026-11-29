<!-- source: rules/csharp/hooks.md · source-sha256: df309d96bbc8e65a54fbdf4a6dd54cb6291f3ef91f0cb1cb8c8ee46002f46716 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cs`、`**/*.csx`、`**/*.csproj`、`**/*.sln`、`**/Directory.Build.props`、`**/Directory.Build.targets`

# C# フック

## PostToolUse フック

`~/.claude/settings.json` に設定する。

- **dotnet format**: 編集した C# ファイルを自動整形し、アナライザーの修正を適用する
- **dotnet build**: 編集後もソリューションまたはプロジェクトがコンパイルできることを確認する
- **dotnet test --no-build**: 挙動を変えた後、最も近い関連テストプロジェクトを再実行する

## Stop フック

- C# に広範な変更を加えたセッションを終える前に、最後の `dotnet build` を実行する
- 変更された `appsettings*.json` を警告し、シークレットがコミットされないようにする
