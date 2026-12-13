<!-- source: rules/unreal/coding-style.md · source-sha256: 9867da7a591cfa9996a818ee0f44f921245caab8af199f38973b604007ea3fe6 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cpp`、`**/*.h`、`**/*.hpp`、`**/*.Build.cs`、`**/*.Target.cs`

# Unreal Engine Coding Style

## ビルドのチェック

- ゲームをチェックするときは、Unity ビルドを無効にする。各ソースファイルが単独でコンパイルされ、足りないインクルードが、別のファイルに隠されなくなる。
- チェックは、`-stompmalloc` をつけて行う。解放済みのメモリへのアクセスが、古いデータを読まずに、すぐに失敗する。

## アルゴリズム

- 手書きのループの代わりに、合うものがあれば、`Algo::`（たとえば `Algo::Find`）を使う。`TArray` などのエンジンのコンテナで使える。Unreal Engine のコードでは、`<algorithm>` より、これを優先する。

## コメント

- ドキュメントコメントは、`unreal/epic-coding-standard.md` が求める JavaDoc 形式で書く。Unreal Engine のコードでは、`cpp/coding-style.md` の XML 形式より、これが優先する。
