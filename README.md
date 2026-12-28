# ludas-harness

ゲーム開発用の rules・フロー・プラグインを、複数の対象プロジェクトへ届けるハーネスです。
[anvil-harness](https://github.com/j-yoshino/anvil-harness) の開発フロー（要件定義 → DDD → SDD → TDD → レビュー）に、ゲーム開発用の rules と導入手順を加えます。工程は増やしません。

用語は [GLOSSARY.md](GLOSSARY.md)、判断の経緯は [docs/adr/](docs/adr/) にあります。

> **対応しているエージェント**: Claude Code のみ動作を確認しています。Codex と Antigravity への対応は将来の目標で、検証していません。

## ルート

導入するときに、対象プロジェクトの作り方（ルート）を、種別と言語の2段階で選びます。ルートに合う rules だけが入ります。

| 種別 | 言語 | ルートの id | 導入される rules | エンジンのプラグイン |
|------|------|-------------|------------------|----------------------|
| Unity | C#（固定） | `unity` | 共通、C#、Unity | `unity@unity-agent-plugin` |
| Unreal Engine | C++（固定） | `unreal` | 共通、C++、Unreal | `unreal-engine-skills-for-claude-code@claude-plugins-official` |
| 自作ゲーム | C++ | `custom-cpp` | 共通、C++ | なし |
| 自作ゲーム | Rust | `custom-rust` | 共通、Rust | なし |
| ゲームサーバー | Go | `server-go` | 共通、Go | なし |
| ゲームサーバー | C# | `server-csharp` | 共通、C# | なし |
| ゲームサーバー | C++ | `server-cpp` | 共通、C++ | なし |
| ゲームサーバー | Rust | `server-rust` | 共通、Rust | なし |

- **ゲームサーバー**は、ゲームのクライアントとは別のリポジトリで開発する、サーバー側のプロジェクトです。言語は Go、C#、C++、Rust から選べます。**Unity や Unreal Engine の専用サーバー（Dedicated Server）は、新しいルートを作らず、それぞれのエンジンのルートで扱います。**
- エンジンのプラグインは、ルートに合うものだけを、確認のうえで導入します。Unity のプラグインのライセンスが、Unity を使うプロジェクトに限るためです。
- **自作ゲームの Vulkan 向けの指針は、含まれていません。** 必要になったら、別の機能として足します。ゲームサーバーのルートには、この告知は出ません。

### rules の中身

- **このプロジェクト独自の規則**: 各言語の `coding-style.md` に、ファイルのエンコーディング（C++ と C# は BOM つき、Go と Rust は BOM なし）、C++ の XML 形式のコメント、C# の `=>` の書き方などを、ユーザーの要望で持っています。テスト、セキュリティ、パターン、性能、git ワークフロー、言語別フックの rules は、まだありません（内容を見直す別の機能で、入れ直します）。
- **公式規約の要約**: 言語やエンジンの公式規約（C++ Core Guidelines、Microsoft の C# の規約、Unity、Epic、Rust API Guidelines、Google の Go スタイルガイド）を、**転記せず、自分の言葉で要約**しています。各ファイルの冒頭に、出典、ライセンス、取得した日、優先順位があります。優先順位は、エンジン固有の規約、言語の公式規約、そのセットの `coding-style.md` の順で、同じ事柄で食い違うときだけ働きます。要約の正確さは、出典と見比べて確かめてください。判断の経緯は [ADR-0003](docs/adr/0003-official-guidelines-as-summaries.md) です。
- **日本語訳**: `rules/` 以下のすべての rules の日本語訳が、プラグインの [rules-ja/](plugins/ludas-harness/rules-ja/) にあります。**英語の rules が正で、訳は参考**です。訳は、`/ludas-harness:setup` で希望したときだけ（「日本語訳も導入しますか」に「はい」と答えたとき）、導入先の `docs/ludas-rules-ja/` に入ります。入るのは、選んだルートに合う訳だけで、`.claude/rules/` の外なので、Claude Code には読み込まれません。訳の `rules/<パス>` は、導入先の `.claude/rules/ludas/<パス>` に対応します。英語の rules を変えて、訳を直していないと、テストが失敗します（`node tools/rules-ja.mjs check` でも確かめられます）。

## 導入（Claude Code）

先に、anvil-harness を導入し、その導入手順を実行しておきます。

```bash
claude plugin marketplace add j-yoshino/anvil-harness
claude plugin install anvil-harness@anvil-marketplace --scope project
```

プロジェクトで `/anvil-harness:setup` を実行したあと、ludas-harness を導入します。

```bash
claude plugin marketplace add j-yoshino/ludas-harness
claude plugin install ludas-harness@ludas-marketplace --scope project
```

導入後、プロジェクトで `/ludas-harness:setup` を実行します。

1. anvil-harness の導入手順が済んでいるかを確認します。未実行なら、先に実行するよう案内して止まります（代わりには実行しません）。確認するのは、プロジェクトの `.claude/settings.json` だけです（`settings.local.json` やユーザー設定は見ません）。
2. 種別と言語を選びます（Unity と Unreal Engine は、言語を聞きません）。
3. 選んだルートの rules を、`.claude/rules/ludas/` に導入します。
4. 開発フローで使わないスキルを止める設定を、`.claude/settings.json` に足します（実際に止まるかは確認していません）。
5. ルートに合うエンジンのプラグインを、確認のうえで導入します。

### 更新があるかを確認する

`/ludas-harness:check-update` で、導入先の版と、配布元の最新の版（`main` の `plugin.json`）を比べて、更新があるか、更新で何が変わるかを確認できます。**読むだけ**で、導入先のファイルは変わらず、更新そのものも実行しません。

- 更新があれば、変わる rules（増える、内容が変わる、なくなる）と、版ごとの要約（リポジトリ直下の [CHANGELOG.md](CHANGELOG.md)）を示します。リリースのたびに、`CHANGELOG.md` に、版ごとの項目を足します。導入先で変更した rules は、「更新しても残る」と示します。日本語訳を入れてあれば、訳も別の節で示します。
- 更新がなければ「最新です」、導入先の版が新しければその旨を伝えます。導入記録がないときや、最新の版を取得できないときは、理由を伝えて終わります（更新の有無は推測しません）。
- 更新があるときは、次の更新の手順を案内します。

### 新しい版に更新するとき

旧い版で導入した対象プロジェクトが、新しい rules を受け取るには、プラグインを更新して、導入手順を再実行します。

```bash
claude plugin marketplace update ludas-marketplace
claude plugin update ludas-harness@ludas-marketplace --scope project
```

更新したあと、Claude Code を再起動し、プロジェクトで `/ludas-harness:setup` を、前と同じルートで実行します。新しい rules は追加され、変更していない rules は新しい版に更新されます。**変更した rules は、そのまま残ります。**

プラグインの版（`plugin.json` の `version`）が変わらないと、更新は届きません。機能 002 で版は `0.1.0` から `0.2.0` に上がり、rules の書式の追加（ファイルの形式、区切りコメント、BOM、コメント形式、式形式メンバー）で `0.2.1` に上がりました。

`0.3.0` では、外部から取り込んでいた rules（テスト、セキュリティ、パターン、性能、git ワークフロー、言語別フック）を**廃止**しました。残るのは、公式規約の要約と、このプロジェクト独自の規則だけです。rules のディレクトリは、OKF（Open Knowledge Format）v0.3 のバンドルになり、各ファイルに種別（`type`）と説明（`description`）が付きました。旧い版から更新すると、廃止した rules のうち、**変更していないファイルは、確認のうえで削除**されます。変更したファイルは、残ります（残したことが知らされます）。

`0.4.0` では、このプロジェクト独自のコーディング規則を追加しました。共通の `common/coding-style.md` に、1 ファイル 1 責務、エラーの報告、命名、空行の規則を足しました。C++ と C# には、引数、`override`、アルゴリズム、`float` のリテラル、制御構文の規則を、それぞれの言語の書き方で足し、C# と Rust には、条件式の改行の規則を足しました。Unreal Engine には、新しい `unreal/coding-style.md` で、Unity ビルドを無効にしたチェックと、`-stompmalloc` と、`Algo::` の規則を足しました。公式規約の要約は、変えていません。版を上げたので、導入済みの環境にも、更新で届きます。

`0.5.0` では、旧 rules（過去に使っていたコーディング規約）のうち、現行の rules に無かった規則を取り込みました。共通の `common/coding-style.md` に、コメント（概要コメント、`TODO` と `NOTE`、`bool` の両方の意味、変更の経緯を残さないこと、日本語のコメントの書式）、インポートの順序、宣言の順序、ローカル変数の規則を足しました。C++ には、初期化、`enum class` の `MAX`、引数の渡し方、インクルード、クラスの並び、機能グループの区切りを足しました。C++ と C# では、`protected` を原則使いません。C# には、`using` の順序を足しました。Unreal Engine には、メモリ管理、コンテナーと文字列、ヘッダー、オブジェクトの生成、引数、整数型、ローカル変数の例外を足しました。公式規約の要約は、変えていません。公式規約と食い違う規則は、決めた内容を、規則のファイルに 1 行で書いています。版を上げたので、導入済みの環境にも、更新で届きます。

`0.5.1` では、規則どうしの矛盾を直しました。引数の渡し方（変更する引数は `T&`、ムーブして保存する引数は値渡し）、Unreal の引数と整数型、公式規約が定める名前の例外、C++ の名前、Go のフラグ名、`bool` のコメントを整理し、規則ファイルの例を、自分の規則に合わせました。

`0.5.2` では、止めるスキルの基準にする anvil-harness の版を 0.5.0 に更新し、`mattpocock-skills:pr` と `mattpocock-skills:wayfinder` を、止める一覧に足しました。

`0.6.0` では、Unity のルートに、プロジェクトのフォルダー構成の規則（`unity/folder-layout.md`、機能 006）を追加しました。制作物は `Assets/@プロジェクト名/` の下だけに置き、取り込んだものは `Assets/` の直下に残して手を入れません。`@プロジェクト名` の中は、種類別の 14 種のフォルダーに分けます。`Scripts` は `Core`（Unity に依存しない）と `Presentation` に分け、その下は、何に変化を与えるかで決めた機能名のフォルダーにします。Scene は `Scenes/<buildIndex>_<名前>/` の形にし、`Scripts` と `Scenes` 以外の種類別フォルダーも、同じ番号で画面ごとに分けます。名前空間は、プロジェクト名で始め、`Scripts` の下のフォルダーに従います（`csharp/ms-identifier-names.md` の逆ドメイン名表記より優先します）。`Resources`、`Plugins`、`Editor` など、Unity が特別扱いするフォルダーは、この版では扱いません。

`0.7.0` では、Unreal Engine のルートに、UMG ウィジェットの規則（`unreal/coding-style.md` の「Widgets」節、機能 007）を追加しました。画面によってあるウィジェットは `BindWidgetOptional` にして、使う前に `nullptr` を確認すること、`BindWidget` せずに取得して持つメンバーには `UPROPERTY(Transient)` を付けることを定めます。

`0.8.0` では、日本語で書く文章の表記規則（`common/japanese-writing.md`、機能 008）を追加しました。語尾が `-er`、`-or`、`-ar` の語に長音符を付けることと、日本語の文字と半角の英数字の間に半角スペースを入れることを、コメントだけでなく、ドキュメント、コミットメッセージ、PR の本文、issue、チャットにも適用します。「日本語のコメントも全ルートで許す」という規則も、このファイルに移しました。全ルートに届きます。

`0.9.0` では、rules の日本語訳を、希望したときだけ導入先に入れられるようにしました（機能 009）。訳は、プラグインの `rules-ja/` に移し（以前は、プラグインの外にありました）、`/ludas-harness:setup` で確認します。入れた訳は、`docs/ludas-rules-ja/` に置き、rules とは別の導入記録で管理します。

`0.10.0` では、導入先の更新を確認するスキル `/ludas-harness:check-update` を追加しました（機能 010）。導入先の版と、配布元の最新の版を比べて、更新があるか、更新で変わる rules（導入先で変更したものは、残ること）と、版ごとの要約を、読むだけで知らせます。更新そのものは実行しません。

`0.11.0` では、ループの書き方の規則を、C++ と C# の `coding-style.md` に追加しました（機能 011）。無限ループは、C++ は `while (1)`、C# は `while (true)` と書き、抜ける条件は、ループの本体に `if` で書いて `break` で抜けます。C++ の rules には、公式規約（C++ Core Guidelines の ES.87、ES.77）との関係も書きました。日本語訳も、同じ内容に直しました。

`0.12.0` では、既存のファイルの改行コード（CRLF）と BOM を、変更の前後で変えない規則を、`common` の `coding-style.md` に追加しました（機能 012）。`common` は、すべてのルートに入るので、どのルートの導入先にも届きます。Perforce のように、行単位の差分でファイルを管理するところでは、改行コードが変わると、ファイル全体が変更になるためです。スクリプトでしか書き換えられないときは、始める前に利用者に確認し、書き換えの前と後で、CR の数と BOM を比べて、LF に変わった行や、落ちた BOM がないかを確かめます。日本語訳も、同じ内容に直しました。

`0.13.0` では、`.cpp` の中だけで使う補助に、無名名前空間（`namespace { ... }`）とファイルスコープの `static` を使わず、ファイル名から付けた名前の名前空間に入れる規則を、C++ の `coding-style.md` に追加しました（機能 013）。`cpp` は、Unreal Engine、自作ゲーム（C++）、ゲームサーバー（C++）のどのルートにも入るので、どの C++ の導入先にも届きます。ユニティビルドは、複数の `.cpp` を 1 つの翻訳単位にまとめるので、別のファイルの同名の補助が、同じ範囲に入って、再定義のエラーになります。ファイル名から付けた名前は、ビルドの `.cpp` の中で一意なら、衝突しません。同じ名前のファイルが別のフォルダーにあるときは、フォルダー名かモジュール名を足します。公式規約（C++ Core Guidelines の SF.22）とは食い違うので、この規則が優先することも、規則に書きました。日本語訳も、同じ内容に直しました。

`0.14.0` では、区切りコメントの形式を、`//--- <名前> ---` から `//---< Screen >---` に置き換えました（機能 014）。`<` と `>` は、コメントに書く文字です。`common` の `coding-style.md`（区切りの形式）と、C++ の `coding-style.md`（機能グループ）の、両方を直しました。`common` は、すべてのルートに入るので、どの言語の導入先にも届きます。理由は、見分けやすさです。`<` と `>` で名前の始まりと終わりが分かり、`//------` のような罫線のコメントと見分けが付きます。既存の古い形のコードは、この規則のためだけには書き直さず、新しく書くときと、変更するときに、新しい形にします。日本語訳も、同じ内容に直しました。

`0.15.0` では、止める対象の一覧（開発フローで使わないスキル）を、anvil-harness 0.6.0 に合わせました（機能 015）。spec-kit の更新で上流から無くなった `Skill(speckit-taskstoissues)` を、一覧から外し、基準の版を 0.6.0 にしました。setup は、導入先の `permissions.deny` に残っている、この 1 件を外します。ユーザーが自分で足したほかの設定は、消しません。この 1 件と同じ文字列を、ユーザーが自分で足していた場合も、外れます。導入先では、更新したあとに `/ludas-harness:setup` を再実行すると、外れます。

`0.16.0` では、C++ の公式規約の要約に、`for` と `while` の使い分けの 2 行（ES.72、ES.73）を足しました（機能 016）。明らかなループ変数があるときは `for` を、ないときは `while` を使います。無限ループを `while (1)` と書く規則は、変わりません。カウンターがあるループでも、この規則が ES.72 より優先します。導入先では、更新したあとに `/ludas-harness:setup` を再実行すると、反映されます。

`0.17.0` では、Unreal の rules に、`UObject` の有効性の判定の規則を足しました（機能 017）。`UObject` 派生の参照が使えるかは、`!= nullptr` ではなく `IsValid()` で判定します。`check` と `ensure` の条件式も同じです。インターフェイスは、中身の `UObject` を判定します。`BindWidgetOptional` のメンバーの判定も `IsValid()` にそろえ、メモリ管理の節の `TObjectPtr` の説明も直しました。導入先では、更新したあとに `/ludas-harness:setup` を再実行すると、反映されます。

`0.18.0` では、C++ と C# の rules のループの書き方を強めました（機能 018）。`while` は、`while (1)`（C# は `while (true)`）と、本体の中の `break` か `return` だけで書きます。条件つきの `while` と `do` ループは書きません。範囲の要素を順にたどるときは範囲 `for`（C# は `foreach`）を、1 つのループ変数の初期化、条件、更新を書けるときは `for` を使います。導入先では、更新したあとに `/ludas-harness:setup` を再実行すると、反映されます。

### 再実行したとき

- 導入先で変更した rules は、変更も削除もされません（残したことが知らされます）。変更していない rules だけが、最新版へ更新されます。
- 「変更した」とは、改行コード（CRLF と LF）を除いて、導入時の内容と違うことです。変更の有無を判定できないとき（導入記録がない、壊れている、そのファイルの記録がない、知らない新しい形式）は、変更したものとして扱います。
- 日本語訳も、同じ規則で扱います。変更していない訳だけが更新され、変更した訳は残ります。setup は毎回、訳を入れるかを聞き、前の答えが初期値です。「いいえ」にすると、変更していない訳が、確認のうえで取り除かれます（変更した訳は残ります）。
- ルートを選び直すと、前のルートの未変更の rules が取り除かれます。取り除く前に、一覧が示され、確認を求められます。断ると、何も変わりません。前のルートのエンジンのプラグインは、取り除きません。

## 開発フロー

anvil-harness の開発フローに従います。各工程と使うスキルは、[anvil-harness の README](https://github.com/j-yoshino/anvil-harness#readme) と、[憲法](.specify/memory/constitution.md)の「開発フローの制約」にあります。

実装の不備を直すときは、anvil-harness の[不具合修正のフロー](https://github.com/j-yoshino/anvil-harness#%E4%B8%8D%E5%85%B7%E5%90%88%E4%BF%AE%E6%AD%A3%E3%81%AE%E3%83%95%E3%83%AD%E3%83%BC)（`systematic-debugging` → `test-driven-development` → `requesting-code-review`）に従います。

## 必要なもの

- Node.js 18 以上（導入手順のスクリプトとテストに使います）
- Windows では、Unreal Engine のプラグインのセッション開始フックに bash（Git Bash か WSL）が要る場合があります。bash がなくても、ハーネスの導入手順は完了します（フックだけが動きません）。

## 開発（このリポジトリ）

```bash
npm test
node tools/rules-ja.mjs check
claude plugin validate .claude-plugin/marketplace.json --strict
claude plugin validate plugins/ludas-harness --strict
```

テストは Node.js の標準のテストランナー（`node --test`）で、外部パッケージは使いません。仕様と計画は [specs/](specs/) にあります（001: ゲーム開発用ハーネス、002: 公式規約の取り込みと、ゲームサーバーのルート、003: 外部から取り込んだ rules の廃止と、OKF 化、004: 独自のコーディング規則の追加、005: 旧 rules の取り込み）。
