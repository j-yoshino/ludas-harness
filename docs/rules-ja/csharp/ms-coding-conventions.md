<!-- source: rules/csharp/ms-coding-conventions.md · source-sha256: 3b5cb0c40909ff13f9dc1b7825164c61ccf85cf970bccfb07facc1529e392301 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cs`、`**/*.csx`

# C# — Microsoft コード規約（要約）

> このファイルは [common/coding-style.md](../common/coding-style.md) を C# 固有の内容で拡張する。
> **Source**: https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/coding-conventions
> **License**: CC BY 4.0 (source: Microsoft, dotnet/docs)。このファイルは要約した言い換えであり、複製ではない。
> **Retrieved**: 2026-11-29
> **Citations**: `(String data)` は出典ページのセクション見出しである。
> **Precedence**: エンジン固有のルール > このファイル > このセットの `coding-style.md`。ルールが衝突する場合は上位が優先され、衝突しないルールはすべて適用される。
> **Scope note**: 出典は、Microsoft のドキュメントチームが、自分たちのサンプルのために定めた規約である。ここには、製品のコードに合う規則だけを残している。

## General language practices
- 現行の言語機能を採用し、廃止された構文は使わない (Language guidelines)
- 実際に処理できる例外だけを catch する。フィルターなしの素の `Exception` は避ける (Language guidelines)
- メッセージが意味を保つよう、具体的な例外型を throw し catch する (Language guidelines)
- 読みやすくなる場合は、コレクション操作に LINQ を使う (Language guidelines)
- I/O バウンドの処理には `async`/`await` を使い、デッドロックに注意し、適切な箇所で `ConfigureAwait` を使う (Language guidelines)
- ランタイム型名ではなく、`nint` と `nuint` を含め `string` や `int` と書く (Language guidelines)
- ロジックは単純で明快に保ち、込み入った制御フローは避ける (Language guidelines)

## Strings, initialization, collections
- 短い文字列は連結ではなく補間で組み立てる (String data)
- ループ内での追加や大きなテキストには `StringBuilder` を使う (String data)
- エスケープシーケンスや逐語的文字列より、生文字列リテラルを選ぶ (String data)
- 位置指定プレースホルダーではなく、補間の穴の中に式を置く (String data)
- レコードのプライマリコンストラクターのパラメーターは PascalCase で命名する (Constructors and initialization)
- クラスおよび構造体のプライマリコンストラクターのパラメーターは camelCase で命名する (Constructors and initialization)
- コンストラクターで値を強制するのではなく、プロパティに `required` を付ける (Constructors and initialization)
- すべてのコレクション型は `[1, 2]` のようなコレクション式で初期化する (Arrays and collections)

## Delegates and events
- 独自のデリゲート型を宣言するより `Func<>` と `Action<>` を優先する (Delegates)
- そのようなデリゲートは、ジェネリック型が定義するシグネチャで呼び出す (Delegates)
- デリゲート型を宣言しなければならない場合は、短い構文でインスタンス化する (Delegates)
- 購読解除されないイベントはラムダ式で処理する (Event handling)

## Exceptions, operators, object creation
- 通常の例外処理には `try-catch` を使う (`try-catch` and `using` statements in exception handling)
- finally が `Dispose` を呼ぶだけの `try-finally` は `using` に置き換える (`try-catch` and `using` statements in exception handling)
- 波括弧なしの `using var` 宣言形式を優先する (`try-catch` and `using` statements in exception handling)
- 条件には `&` や `|` ではなく、短絡評価する `&&` と `||` を使う (`&&` and `||` operators)
- 0 になりうる値での除算など、危険な第 2 オペランドの保護には短絡評価を利用する (`&&` and `||` operators)
- 変数の型と生成する型が等しい場合は、ターゲット型の `new()` を使う (`new` operator)
- 宣言型がインターフェイスまたは基底クラスの場合は `new()` を使わない (`new` operator)
- プロパティを個別に代入せず、オブジェクト初期化子を使う (`new` operator)

## Static members
- 静的メンバーは、それを宣言したクラス名で参照する (Static members)
- 継承された静的メンバーを派生クラス名で修飾しない (Static members)

## LINQ
- クエリ変数には `seattleCustomers` のように意味のある名前を付ける (LINQ queries)
- 匿名型のメンバーは、PascalCase になるようエイリアスを付ける (LINQ queries)
- 2 つの `Name` 値のように曖昧になる結果プロパティは名前を変える (LINQ queries)
- クエリ変数と範囲変数は、`var` の一般的な制限より優先して `var` で宣言する (LINQ queries)
- クエリ句は `from` 句の下にそろえる (LINQ queries)
- 後続の段階がフィルター済みデータを扱えるよう、`where` を他の句より前に置く (LINQ queries)
- 内部コレクションには `join` ではなく追加の `from` 句でアクセスする (LINQ queries)

## Implicit typing
- 右辺から型が明白な場合は `var` を使う (Implicitly typed local variables)
- `new`、明示的キャスト、リテラルは明白とみなす。メソッド名だけでは明白とはいえない (Implicitly typed local variables)
- 初期化子から型が明確でない場合は `var` を避ける (Implicitly typed local variables)
- 型を変数名に含めず、意味を名前にする (Implicitly typed local variables)
- `var` を `dynamic` の代用にしない。実行時推論には `dynamic` と書く (Implicitly typed local variables)
- `for` ループのカウンターには `var` を使う (Implicitly typed local variables)
- 要素型が明白なことは少ないため、`foreach` ループ変数は型を明示する (Implicitly typed local variables)
- `foreach` での `var` が `IQueryable` を暗黙に `IEnumerable` へ切り替えないよう注意する (Implicitly typed local variables)

## Namespaces and usings
- ほとんどのファイルは名前空間を 1 つしか持たないため、名前空間はファイルスコープ（`namespace X;`）で宣言する (File scoped namespace declarations)
- `using` ディレクティブは名前空間の外側に置く。そこでは名前が完全修飾される (Place the using directives outside the namespace declaration)
- 名前空間内側の using は相対的に解決され、依存関係が名前空間を追加すると壊れうる (Place the using directives outside the namespace declaration)
- using を名前空間の内側に置く必要がある場合は、`global::` を前置する (Place the using directives outside the namespace declaration)

## Layout and style
- インデントは空白 4 つとし、タブ文字は使わない (Style guidelines)
- コードを一貫してそろえ、長い文は複数行に分割する (Style guidelines)
- Allman 形式の波括弧を使う。各波括弧は現在のインデントで独立した行に置く (Style guidelines)
- 折り返しが必要な場合は、二項演算子の前で改行する (Style guidelines)
- 1 行につき 1 文、1 宣言にとどめる (Layout conventions)
- エディターが行わない場合は、継続行を 1 レベルインデントする (Layout conventions)
- メソッド間とプロパティ間には空行を 1 行入れる (Layout conventions)
- 優先順位を示す場合を除き、式のグループ化が明白になるよう括弧を加える (Layout conventions)

## Comments
- 型と public メンバーには XML ドキュメントコメントを付ける (Comment style)
- コメントはそれぞれ独立した行に置き、コードの末尾には付けない (Comment style)
- コメント文は大文字で始め、ピリオドで終える (Comment style)
- `//` とコメント文の間には空白をちょうど 1 つ置く (Comment style)
