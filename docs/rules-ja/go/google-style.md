<!-- source: rules/go/google-style.md · source-sha256: f170c705e0988092817083d94329c16ed7d5d387e5ebcac41cdba0ca2d9db3a6 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.go`、`**/go.mod`

# Go — Google Style Guide (condensed)

> このファイルは [common/coding-style.md](../common/coding-style.md) を Go 固有の内容で拡張する。
> **Source**: https://google.github.io/styleguide/go/
> **License**: CC BY 3.0 (source: Google). このファイルは要約した言い換えであり、複製ではない。
> **Retrieved**: 2026-11-29
> **Citations**: `(Decisions: Naming > Initialisms)` は出典の章と節（Guide または Decisions）を指す。
> **Precedence**: エンジン固有のルール > このファイル > このセットの `coding-style.md`。ルールが衝突する場合は上位が優先され、衝突しないルールはすべて適用される。

## Style principles
- 読み手が目的をすばやく把握できるコードを書き、理由（why）はコメントで説明する (Guide: Style principles > Clarity)
- 動く最も単純な構成を選び、仕組みは必要性が認められる場合にのみ加える (Guide: Style principles > Simplicity)
- 冗長なコード、繰り返される名前、不要な間接化などのノイズを取り除く (Guide: Style principles > Concision)
- 将来の保守者のために書く。変更しやすく、誤用しにくいコードにする (Guide: Style principles > Maintainability)
- ガイドに記載がない場合は、周囲のパッケージやコードベースに合わせる (Guide: Style principles > Consistency)
- 原則が衝突する場合は、clarity、simplicity、concision、maintainability、consistency の順に優先する (Guide: Style principles)

## Core guidelines
- すべてのコードを gofmt で整形し、それに反して空白を手作業で調整しない (Guide: Core guidelines > Formatting)
- 複数語の名前は MixedCaps で書き、アンダースコアや snake_case は使わない (Guide: Core guidelines > MixedCaps)
- 先頭を大文字にするのはエクスポートされる識別子だけにする (Guide: Core guidelines > MixedCaps)
- 厳密な行長の上限は設けず、幅に収めるためではなく意味の区切りで行を分ける (Guide: Core guidelines > Line length)
- 長いというだけで行を分割せず、まずヘルパーやローカル変数にリファクタリングする (Guide: Core guidelines > Line length)
- 外部の好みよりも、ファイルやパッケージ内の局所的な一貫性を優先する (Guide: Core guidelines > Local consistency)

## Naming
- テスト関数名と生成コードを除き、名前にアンダースコアを使わない (Decisions: Naming > Underscores)
- パッケージ名は、短く、小文字で、区切りなし、アンダースコアなしにする (Decisions: Naming > Package names)
- `util`、`common`、`helper` のような曖昧なパッケージ名を避ける (Decisions: Naming > Package names)
- 通常のローカル変数に隠されにくいパッケージ名を選ぶ (Decisions: Naming > Package names)
- レシーバー名は、型を略した 1 文字か 2 文字にする (Decisions: Naming > Receiver names)
- 型のすべてのメソッドで同じレシーバー名を使う (Decisions: Naming > Receiver names)
- 定数は値ではなく役割で名付け、MixedCaps を使う。ALL_CAPS や `k` 接頭辞は使わない (Decisions: Naming > Constant names)
- 頭字語は大文字小文字を統一する。例: `URL`、`ID`、`xmlAPI`、`userID` (Decisions: Naming > Initialisms)
- ゲッターには `Get` 接頭辞を付けず、フィールド名にちなんで名付ける (Decisions: Naming > Getters)
- フィールドの読み取り以上の処理には `Compute` または `Fetch` を使う (Decisions: Naming > Getters)
- 変数名の長さはスコープに合わせる。小さなスコープには短い名前が適する (Decisions: Naming > Variable names)
- 1 文字の名前は、ループ添字やレシーバーのような慣習的な場合か、ごく小さなスコープに限って使う (Decisions: Naming > Variable names)
- エクスポートされるシンボルでパッケージ名を繰り返さない。例: `widget.NewWidget` (Decisions: Naming > Repetition)
- 型が明らかな場合は、変数名に型を埋め込まない (Decisions: Naming > Repetition)
- 周囲の関数や型がすでに示している文脈は、ローカルな名前から省く (Decisions: Naming > Repetition)

## Commentary
- エクスポートされるすべての名前に、その名前で始まるコメントを付ける (Decisions: Commentary > Doc comments)
- doc コメントは先頭を大文字にした完全な文で書く。行末の短いコメントは断片でもよい (Decisions: Commentary > Comment sentences)
- パッケージコメントは `package` 句の直前に置き、`Package name` で始める (Decisions: Commentary > Package comments)
- 結果に名前を付けるのは、同じ型が複数ある場合、呼び出し側がいずれかに基づいて動作する必要がある場合、または defer された呼び出しがそれを変更する場合 (Decisions: Commentary > Named result parameters)
- 実際の使い方が文章よりよく伝わる場合は、実行可能なサンプルを用意する (Decisions: Commentary > Examples)

## Imports
- import の別名は、衝突を避ける場合か、生成された貧弱な名前を直す場合にのみ付ける (Decisions: Imports > Import renaming)
- 同じ proto パッケージには、ファイルをまたいで一貫した別名を 1 つ使う (Decisions: Imports > Import renaming)
- import は、標準ライブラリ、その他のパッケージ、proto パッケージ、ブランク import の順に並べ、グループ間に空行を入れる (Decisions: Imports > Import grouping)
- `import _` は `main` パッケージかテストでのみ使い、ライブラリコードでは使わない (Decisions: Imports > Import "blank")
- dot import は識別子の出所を隠すため使わない (Decisions: Imports > Import "dot")

## Errors
- `error` は最後の結果として返し、成功時は nil にする (Decisions: Errors > Returning errors)
- エクスポートされる関数は、具象のエラー型ではなく `error` インターフェースを返す (Decisions: Errors > Returning errors)
- エラー文字列は小文字で始め、末尾に句読点を付けない (Decisions: Errors > Error strings)
- エラーを黙って捨てない。処理するか、返すか、コメント付きで意図的に無視する (Decisions: Errors > Handle errors)
- 値がないことは、-1 のようなマジックバリューではなく、追加の `ok` bool かエラーで示す (Decisions: Errors > In-band errors)
- エラー分岐を先に処理して早期に return し、成功パスはインデントしない (Decisions: Errors > Indent error flow)
- return する分岐の後に `else` を置かない (Decisions: Errors > Indent error flow)

## Language
- 他パッケージの型の構造体リテラルでは、フィールド名を指定する (Decisions: Language > Literal formatting)
- 対応する波括弧は同じインデントに置く。リテラルが収まるなら同じ行に置く (Decisions: Language > Literal formatting)
- スライスやマップのリテラルでは、コンパイラーが推論できるなら繰り返される要素型を省く (Decisions: Language > Literal formatting)
- 名前を書くことで明確になる場合を除き、ゼロ値のフィールドは省く (Decisions: Language > Literal formatting)
- 空には nil スライスを使い、`var s []T` で宣言する (Decisions: Language > Nil slices)
- nil スライスと空スライスが同じ意味になるよう API を設計する。通常は `len` を検査する (Decisions: Language > Nil slices)
- mutex などコピー不可の状態を持つ構造体はコピーせず、ポインターで渡す (Decisions: Language > Copying)
- 通常のエラー処理に `panic` を使わず、`error` を返す (Decisions: Language > Don't panic)
- `Must` 系のヘルパーはパッケージの初期化とテストに限定する (Decisions: Language > Must functions)
- goroutine の終了条件を明白にするか、いつ、なぜ終了するかを文書化する (Decisions: Language > Goroutine lifetimes)
- 同期的な関数を優先し、並行性は呼び出し側に追加させる (Decisions: Language > Synchronous functions)
- 通常はインターフェースを利用側に定義させる。提供側がエクスポートするのは、インターフェース自体が成果物である場合のみ (Decisions: Language > Interfaces)
- 新しいコードでは `interface{}` より `any` を使う (Decisions: Language > Use any)
- 具象型を返してインターフェースを受け取る。実際の必要が生じる前にインターフェースを追加しない (Decisions: Language > Interfaces)
- ジェネリクスは、具象型やインターフェースより明確に優れる場合にのみ使う (Decisions: Language > Generics)
- 小さな値は直接渡し、数バイトを節約するためだけにポインターを使わない (Decisions: Language > Pass values)
- メソッドが変更を行う場合、または型が大きいかコピー不可の場合は、ポインターレシーバーを選ぶ (Decisions: Language > Receiver type)
- 小さな単純データ、マップ、関数、変更しないスライスには値レシーバーを使う (Decisions: Language > Receiver type)
- 型のすべてのメソッドをポインターレシーバーにするか、すべて値レシーバーにすることを優先する (Decisions: Language > Receiver type)
- 型エイリアスは、型をパッケージ間で移行・移動する場合にのみ使う (Decisions: Language > Type aliases)
- 値が空になりうる場合や変わった文字を含みうる場合は、`%q` で文字列を整形する (Decisions: Language > Use %q)

## Common libraries
- `context.Context` は最初のパラメーターにする。ただしリクエスト、ストリーム、`testing.TB` から得られる場合は除く (Decisions: Common libraries > Contexts)
- 独自の context 型を作らず、追加データはパラメーターや値で運ぶ (Decisions: Common libraries > Contexts)
- `log.Exit` は、`main` または初期化コードでの終了すべきエラーにのみ使う (Decisions: Language > Don't panic)
- フラグ名には snake_case を使い、`main` パッケージでのみ定義する (Decisions: Common libraries > Flags)
- 鍵やその他の秘密には `math/rand` ではなく `crypto/rand` を使う (Decisions: Common libraries > crypto/rand)

## Useful test failures
- 失敗の出力には、どの関数が、どの入力で失敗したか、got の値、want の値を含める (Decisions: Useful test failures > Identify the function)
- 実際の値を期待値より先に、`got`、`want` の順で出力する (Decisions: Useful test failures > Got before want)
- フィールドごとではなく構造体全体を比較し、diff を出力する (Decisions: Useful test failures > Full structure comparisons)
- 失敗後も続行するには `t.Error` を使い、以降の検査が無意味な場合にのみ `t.Fatal` を使う (Decisions: Useful test failures > Keep going)
- 規定されていない順序に依存する出力ではなく、安定した結果を比較する (Decisions: Useful test failures > Compare stable results)
- エラーの意味は、メッセージ文ではなく、`errors.Is` や cmp オプション、または non-nil かどうかで検査する (Decisions: Useful test failures > Test error semantics)
- アサーションは、アサーションライブラリではなく素の `if` で書く (Decisions: Useful test failures > Assertion libraries)
