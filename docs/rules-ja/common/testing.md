<!-- source: rules/common/testing.md · source-sha256: df0ae867c257e1332b6fba6a3fbaa4ccc338b23ea075cee4ea8793a63655d849 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

# テスト要件

## 最低テストカバレッジ: 80%

テストの種類（すべて必須）:
1. **単体テスト** - 個々の関数、ユーティリティ、コンポーネント
2. **結合テスト** - API エンドポイント、データベース操作
3. **E2E テスト** - 重要なユーザーフロー（フレームワークは言語ごとに選ぶ）

## テスト駆動開発

必須のワークフロー:
1. 先にテストを書く（RED）
2. テストを実行する - 失敗するはず
3. 最小限の実装を書く（GREEN）
4. テストを実行する - 成功するはず
5. リファクタリングする（IMPROVE）
6. カバレッジを検証する（80%以上）

## テスト失敗のトラブルシューティング

1. テストの分離を確認する
2. モックが正しいことを検証する
3. テストが間違っている場合を除き、テストではなく実装を直す

## テストの構造（AAA パターン）

テストには Arrange-Act-Assert の構造を優先する:

```typescript
test('calculates similarity correctly', () => {
  // Arrange
  const vector1 = [1, 0, 0]
  const vector2 = [0, 1, 0]

  // Act
  const similarity = calculateCosineSimilarity(vector1, vector2)

  // Assert
  expect(similarity).toBe(0)
})
```

### テストの命名

テスト対象の振る舞いを説明する、説明的な名前を使う:

```typescript
test('returns empty array when no markets match query', () => {})
test('throws error when API key is missing', () => {})
test('falls back to substring search when Redis is unavailable', () => {})
```
