<!-- source: rules/csharp/ms-identifier-names.md · source-sha256: f0315a8a143d6a640d8373d0dee924abfdb28c89364f7a9a51540d8768f514c3 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.cs`、`**/*.csx`

# C# — Microsoft 識別子の命名規則（要約）

> このファイルは [common/coding-style.md](../common/coding-style.md) を C# 固有の内容で拡張する。
> **Source**: https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/identifier-names
> **License**: CC BY 4.0 (source: Microsoft, dotnet/docs)。このファイルは要約した言い換えであり、複製ではない。
> **Retrieved**: 2026-11-29
> **Citations**: `(Pascal case)` は出典ページのセクション見出しである。
> **Precedence**: エンジン固有のルール > このファイル > このセットの `coding-style.md`。ルールが衝突する場合は上位が優先され、衝突しないルールはすべて適用される。
> **Scope note**: 出典は、Microsoft のドキュメントチームが、自分たちのサンプルのために定めた規約である。ここには、製品のコードに合う規則だけを残している。

## Compiler-enforced identifier rules
- すべての識別子は文字またはアンダースコアで始める (Naming rules)
- 残りは Unicode の文字、数字、連結文字、結合文字、書式設定文字で構成する (Naming rules)
- これらの Unicode カテゴリ以外の文字は、暗黙にアンダースコアへ変換されるものと考える (Naming rules)
- キーワードを名前として再利用するには `@` を前置する。他言語との相互運用に限る (Naming rules)
  - `@` は名前の一部ではないため、`@if` は `if` という名前のメンバーを宣言する (Naming rules)

## General conventions
- 規約はコンパイラーが強制しない一貫性の補助とみなし、プロジェクトに別の定めがない限り従う (Naming conventions)
- 型、名前空間、すべての public メンバーには PascalCase を使う (Naming conventions)
- 変数、メソッド、クラスの名前は意味があり説明的にする (Naming conventions)
- 短い名前より明確さを優先する (Naming conventions)
- 広く理解されているものを除き、略語や頭字語は使わない (Naming conventions)
- 単純なループカウンターを除き、1 文字の名前は避ける (Naming conventions)
- 名前にアンダースコアを 2 つ連続させない。その形式はコンパイラーが予約している (Naming conventions)
- 名前空間は、逆ドメイン名表記を用いて説明的に命名する (Naming conventions)
- アセンブリ名は、そのアセンブリの主な目的を反映したものにする (Naming conventions)
- 大文字小文字、プレフィックス、サフィックス、区切り文字の規則は editorconfig の命名規則で強制する (Naming conventions)
- public メンバーの指針は protected および protected internal メンバーにも同様に適用する (Naming conventions)

## Type-level naming
- クラス、構造体、デリゲート、レコードには PascalCase の名前を付ける (Pascal case)
- インターフェイス名は大文字の `I` で始め、続けて PascalCase にする。例: `IJobQueue` (Pascal case)
- 属性型の名前は接尾辞 `Attribute` で終える (Naming conventions)
- 通常の enum には単数名詞、flags enum には複数名詞を使う (Naming conventions)

## Member-level naming
- public のフィールド、プロパティ、イベントには PascalCase を使う (Pascal case)
- すべてのメソッドとローカル関数には PascalCase を使う (Pascal case)
- private、internal、ローカルのものを含め、定数には PascalCase を使う (Naming conventions)
- 位置指定レコードのパラメーターは public プロパティになるため PascalCase を使う (Pascal case)

## Fields, locals and parameters
- private および internal の非定数フィールドには camelCase を使う (Camel case)
- private および internal のインスタンスフィールドは `_` で始める (Camel case)
- private および internal の静的フィールドは `s_` で始める (Camel case)
- スレッド静的フィールドは `t_` で始める (Camel case)
- `s_` の規則は Visual Studio の既定と異なるため、設定可能なものとして扱う (Naming conventions)
- デリゲート型のものを含め、ローカル変数には camelCase を使う (Camel case)
- メソッドのパラメーターには camelCase を使う (Camel case)
- メソッドの引数全般にも camelCase を使う (Naming conventions)

## Primary constructor parameters
- クラスおよび構造体のプライマリコンストラクターのパラメーターには、他のパラメーターと同様に camelCase を使う (Primary constructor parameters)
- レコードのプライマリコンストラクターのパラメーターは public プロパティになるため PascalCase を使う (Primary constructor parameters)

## Type parameters
- 1 文字で自明な場合を除き、ジェネリック型パラメーターには説明的な名前を付ける (Type parameter naming guidelines)
- 型が 1 文字の型パラメーターをちょうど 1 つ持つ場合は、単純な `T` を検討する (Type parameter naming guidelines)
- 説明的な型パラメーター名は `T` を前置する。例: `TResult` (Type parameter naming guidelines)
- 制約を名前に含めることを検討する。例: `ISession` 制約には `TSession` (Type parameter naming guidelines)
- 型パラメーター名はアナライザールール CA1715 で確認する (Type parameter naming guidelines)
