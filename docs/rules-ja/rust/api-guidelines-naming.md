<!-- source: rules/rust/api-guidelines-naming.md · source-sha256: 725eb6b76723455e728d1c20e4d3373ec893954023de294553c16c79639073f4 -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `**/*.rs`

# Rust — API Guidelines: naming (condensed)

> このファイルは [common/coding-style.md](../common/coding-style.md) を Rust 固有の内容で拡張する。
> **Source**: https://rust-lang.github.io/api-guidelines/naming.html
> **License**: Apache-2.0 OR MIT (source: Rust API Guidelines). このファイルは要約した言い換えであり、複製ではない。
> **Retrieved**: 2026-11-29
> **Citations**: `(C-CASE)` は Rust API Guidelines のチェックリスト ID。
> **Precedence**: エンジン固有のルール > このファイル > このセットの `coding-style.md`。ルールが衝突する場合は上位が優先され、衝突しないルールはすべて適用される。

## Casing (C-CASE)
- RFC 430 に従い、型レベルの項目は UpperCamelCase、値レベルの項目は snake_case にする (C-CASE)
- 型、トレイト、enum のバリアントは UpperCamelCase で書く (C-CASE)
- モジュール、関数、メソッド、ローカル変数は snake_case で書く (C-CASE)
- マクロ名は snake_case で書き、末尾に `!` を付けて呼び出す (C-CASE)
- 定数と static は SCREAMING_SNAKE_CASE で書く (C-CASE)
- 型パラメーターは短い UpperCamelCase にし、通常は `T` のような大文字 1 文字にする (C-CASE)
- ライフタイム名は短い小文字にする。例: `'a`、`'src` (C-CASE)
- UpperCamelCase では頭字語を 1 語として扱う。`UUID` ではなく `Uuid` (C-CASE)
- UpperCamelCase では短縮語を 1 語として扱う。`StdIn` ではなく `Stdin` (C-CASE)
- snake_case の名前の中では頭字語をすべて小文字にする (C-CASE)
- snake_case では、末尾以外の語を 1 文字にしない。`b_tree_map` ではなく `btree_map` (C-CASE)
- 末尾の語が 1 文字なのは許容される。`PI2` ではなく `PI_2` のようにする (C-CASE)
- 汎用コンストラクターは `new` または `with_<detail>`、変換コンストラクターは `from_<other_type>` と名付ける (C-CASE)
- すべてのクレートは Rust なので、クレート名に `-rs` や `-rust` を含めない (C-CASE)

## Conversions (C-CONV)
- アドホックな変換は、接頭辞 `as_`、`to_`、`into_` のメソッドとして公開する (C-CONV)
- 借用から別の借用へのコストのかからない変換には `as_` を使う (C-CONV)
- 借用から借用、または借用から所有への高コストな変換には `to_` を使う (C-CONV)
- Copy 型の所有から所有への変換にも `to_` を使う。何も消費しないため (C-CONV)
- Copy でない所有値を消費して所有値を返す変換には `into_` を使う (C-CONV)
- 実行時に実際の処理を行うメソッドには `as_` を付けず、`to_` を選ぶ (C-CONV)
- `self` を値で受け取らないメソッドには `into_` を付けない (C-CONV)
- `as_` と `into_` は抽象度を下げるもの、つまりビューを公開するか値を分解するものと想定する (C-CONV)
- `to_` は表現を変えつつ同じ抽象度にとどまるものと想定する (C-CONV)
- 単一の値を包むラッパー（バッファリング、コーデック、アトミック）には `into_inner()` メソッドを持たせる (C-CONV)
- 変換名の `mut` は戻り値の型での位置に合わせる。`as_slice_mut` ではなく `as_mut_slice` (C-CONV)

## Getters (C-GETTER)
- ゲッターは `get_` 接頭辞なしでフィールド名にちなんで名付ける。`get_size()` ではなく `size()` (C-GETTER)
- 可変ゲッターは `<field>_mut` と名付け、`get_<field>_mut`、`mut_<field>`、`get_mut_<field>` を避ける (C-GETTER)
- 素の `get` は、`Cell::get` のように取得対象が明白に 1 つだけの場合に限って使う (C-GETTER)
- `Option` を返す検査付きの参照には `get` と `get_mut` を用意する (C-GETTER)
- 範囲検査が重要な場合、検証付きゲッターに対して unsafe の `get_unchecked` と `get_unchecked_mut` を用意する (C-GETTER)
- ゲッターか変換かは意図で判断する。パスのアクセサーはゲッターなので、`as_path` ではなく `path` にする (C-GETTER)

## Iterators (C-ITER, C-ITER-TY)
- 同種要素のコレクションには `iter`、`iter_mut`、`into_iter` メソッドを用意する (C-ITER)
- `iter` は共有参照、`iter_mut` は可変参照、`into_iter` は所有された要素を返すようにする (C-ITER)
- `str` のように単純なコレクションでない型には `iter` の 3 つ組を用意せず、説明的な名前を使う (C-ITER)
- `iter` の命名規則はメソッドにのみ適用し、フリー関数には適用しない (C-ITER)
- イテレーター型は、それを返すメソッドにちなんで名付ける。`into_iter` は `IntoIter` を返す (C-ITER-TY)
- `iter` の型は `Iter`、`iter_mut` の型は `IterMut` とする (C-ITER-TY)
- `keys()` のイテレーター型は `Keys`、`values()` のイテレーター型は `Values` と名付ける (C-ITER-TY)
- フリー関数でも、自然に読めるならイテレーター型名を揃えることを推奨する (C-ITER-TY)
- イテレーター名の曖昧さはモジュールパスで解消する。例: `vec::IntoIter` (C-ITER-TY)

## Feature names (C-FEATURE)
- Cargo の feature 名に `use-` や `with-` のような埋め草の語を入れない (C-FEATURE)
- 標準ライブラリを任意とする feature は、`use-std` や `with-std` ではなく、ちょうど `std` と名付ける (C-FEATURE)
- feature 名は Cargo の暗黙の任意依存 feature に合わせる。`with-serde` ではなく `serde` (C-FEATURE)
- feature は加算的でなければならないため、`no-abc` のような否定的な feature を定義しない (C-FEATURE)

## Word order (C-WORD-ORDER)
- 関連する名前では語順を統一する。例えばエラー型は動詞-目的語-エラーの順にする (C-WORD-ORDER)
- `ParseIntError` とその兄弟に合わせ、`AddrParseError` ではなく `ParseAddrError` と書く (C-WORD-ORDER)
- どの語順を選ぶかよりも、クレート内で一貫させることのほうが重要である (C-WORD-ORDER)
- 比較対象となる標準ライブラリの名前で使われている語順に合わせる (C-WORD-ORDER)
