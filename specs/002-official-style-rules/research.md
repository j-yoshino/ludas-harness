# Research: 公式規約の取り込みと、ゲームサーバーのルート

Technical Context の未確定事項と、調査結果をまとめる。各項目は「決定」「理由」「検討した代替案」の順に書く。

## R1. ルートの追加は、データだけで済む

**決定**: `plugins/ludas-harness/config/routes.json` のルートを、4件から8件にする。スクリプト `ludas-rules.mjs` は変えない。

| id | label | ruleSets | enginePlugin | notices |
|----|-------|----------|--------------|---------|
| `unity` | Unity | common, csharp, **unity** | `unity@unity-agent-plugin` | なし |
| `unreal` | Unreal Engine | common, cpp, **unreal** | `unreal-engine-skills-for-claude-code@claude-plugins-official` | なし |
| `custom-cpp` | 自作ゲーム（C++ と Vulkan） | common, cpp | なし | Vulkan |
| `custom-rust` | 自作ゲーム（Rust と Vulkan） | common, rust | なし | Vulkan |
| `server-go` | ゲームサーバー（Go） | common, **go** | なし | なし |
| `server-csharp` | ゲームサーバー（C#） | common, csharp | なし | なし |
| `server-cpp` | ゲームサーバー（C++） | common, cpp | なし | なし |
| `server-rust` | ゲームサーバー（Rust） | common, rust | なし | なし |

**理由**: `ludas-rules.mjs` を調べたところ、ルートの id も、言語（`csharp`、`cpp`、`rust`）も、べた書きされていない（`grep` で確認）。ルートは `routes.json` から読み、rules のセットは `rules/<セット>/` のディレクトリから読む。そのため、データと rules を足せば、コードは変えずに動く。ルートを選び直したときの取り除き（種別をまたぐものも）も、既存の計画の仕組みで扱える。

**代替案**: 「種別」と「言語」を、スクリプトの引数に分ける（`--kind server --language go`）。却下: 既存の `--route` の契約と、導入記録の `route` を壊す。種別 → 言語の2段階は、`setup` スキルの対話の中だけで行い、スクリプトには、組み立てた1つの id を渡す。

## R2. rules のセットと、33ファイルの構成

**決定**:

| セット | ECC 由来 | 公式規約の要約（新規） | 合計 |
|--------|----------|------------------------|------|
| common | coding-style, git-workflow, patterns, performance, security, testing（6） | なし | 6 |
| cpp | coding-style, hooks, patterns, security, testing（5） | `core-guidelines.md` | 6 |
| csharp | 同上（5） | `ms-identifier-names.md`、`ms-coding-conventions.md` | 7 |
| rust | 同上（5） | `api-guidelines-naming.md` | 6 |
| go | 同上（5。**新規取り込み**） | `google-style.md` | 6 |
| unity | なし | `unity-style.md` | 1 |
| unreal | なし | `epic-coding-standard.md` | 1 |
| **合計** | **26** | **7** | **33** |

**理由**: 出典ごとに1ファイル（ADR-0003、計画の Q5）。`unity` と `unreal` を別のセットにするのは、Epic の規約が C++ Core Guidelines と食い違う箇所（命名の接頭辞など）を、Unreal のルートだけに閉じ込めるため。

**読み込み条件（`paths:`）**:

| ファイル | paths |
|----------|-------|
| `cpp/core-guidelines.md` | 既存の `cpp/*.md` と同じ（`**/*.cpp`、`**/*.hpp`、`**/*.cc`、`**/*.hh`、`**/*.cxx`、`**/*.h`、`**/CMakeLists.txt`） |
| `csharp/ms-*.md` | `**/*.cs`、`**/*.csx` |
| `unity/unity-style.md` | `**/*.cs` |
| `unreal/epic-coding-standard.md` | `**/*.cpp`、`**/*.h`、`**/*.hpp`、`**/*.Build.cs`、`**/*.Target.cs` |
| `rust/api-guidelines-naming.md` | `**/*.rs` |
| `go/google-style.md` | `**/*.go`、`**/go.mod` |

## R3. 要約ファイルのテンプレート

**決定**: 要約のファイルは、次の形にする（機械で検査できる印を、冒頭の引用ブロックに置く）。

```markdown
---
paths:
  - "**/*.go"
---
# Go — Google Style Guide (condensed)

> This file extends [common/coding-style.md](../common/coding-style.md) with Go specific content.
> **Source**: https://google.github.io/styleguide/go/
> **License**: CC BY 3.0 (source). This file is a condensed paraphrase, not a copy.
> **Retrieved**: 2026-11-29
> **Citations**: `(Decisions: Naming > Initialisms)` points to the section of the source.
> **Precedence**: engine-specific rules > this file > the `coding-style.md` of this set.

## Naming
- <own-words rule> (Decisions: Naming > Package names)
```

- 5つの印（`extends` の行、`**Source**`、`**License**`、`**Precedence**`、`paths:`）を、テストが検査する（FR-018）。
- 各項目の末尾に、出典の節を示す短い引用を付ける（FR-014）。引用の形は、出典ごとに R4 で決める。
- 優先順位の行は、`unity`／`unreal` のファイルでは、「this file > the language's official rules > the `coding-style.md`」と書く（エンジン固有が先頭）。言語の公式規約のファイルでは、「engine-specific rules > this file > the `coding-style.md` of this set」と書く。ECC という語は使わない（FR-024）。
- 行数: 150行を目安に、検査の上限は160行。

**理由**: ECC の言語別 rules と同じ形（先頭の `paths:` と、`extends` の行）に揃える（計画の Q5）。出典・ライセンス・優先順位は、人が見る情報であり、機械で拾える位置と形にしておけば、テストにできる。

## R4. 出典ごとの範囲と引用の形

| 出典 | ライセンス | 範囲 | 引用の形 |
|------|-----------|------|----------|
| C++ Core Guidelines | Standard C++ Foundation の独自ライセンス（個人・社内利用に限る） | I、F、C、R、ES、E、NL、CP | ルール ID（例: `F.15`、`R.1`、`CP.2`） |
| Microsoft: C# identifier naming | CC BY 4.0 | ページ全体（ドキュメントのサンプル専用の項目を除く。コードレビューでの指摘） | 見出し（例: `Pascal case`） |
| Microsoft: Common C# code conventions | CC BY 4.0 | 言語の指針、スタイル（コメント、レイアウト）。セキュリティの節は除く | 見出し（例: `Layout conventions`） |
| Unity: naming and code style tips | 転記を許す表示を確認できていない | 命名、書式、コメント、イベント、名前空間 | 見出し（日本語の原文のまま。例: `メソッド`） |
| Epic: UE C++ coding standard | 同上 | 命名、移植性、標準ライブラリ、コメント、`const`、モダン C++、書式 | 見出し（日本語。例: `命名規則`） |
| Rust API Guidelines: Naming | Apache-2.0／MIT | 命名の章のみ | チェックリスト ID（例: `C-CASE`、`C-GETTER`） |
| Google Go style guide | CC BY 3.0 | Guide と Decisions。Best Practices は除く | `Guide: ...` または `Decisions: <章> > <節>` |

**調査で確認したこと**:
- Go の Guide は、原則（Clarity、Simplicity、Concision、Maintainability、Consistency）と、核となる指針（Formatting、MixedCaps、Line length、Naming など）。Decisions は、Naming、Commentary、Imports、Errors、Language、Common libraries、Useful test failures の7章。
- Unity の記事は、識別子名、ケーシング、フィールド、列挙、クラスとインターフェース、メソッド、イベント、名前空間、プレフィックス、などの15の見出し。
- Epic の規約は、37の見出し（クラスの構成、命名規則、移植可能な C++、標準ライブラリ、コメント、`const`、C++11 以降の記法、コードのフォーマットなど）。「インクルーシブな言葉の選択」は、コーディング規約というより用語の方針なので、範囲に入れない。

## R5. 日本語訳の置き場と形

**決定**: `docs/rules-ja/<セット>/<同じファイル名>.md` に置く。各訳は、次の2行で始める。

```markdown
<!-- source: rules/go/coding-style.md · source-sha256: <64桁の16進数> -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。
```

- `source-sha256` は、英語版のファイルの内容を、改行を LF にそろえてから計算した SHA-256（既存の `hashContent`）。
- 地の文だけを訳し、コードブロック、識別子、ツール名、出典のタイトルは、原文のままにする。
- `SOURCE.md` は、すでに日本語なので、訳の対象ではない。

**理由**: 英語版が変わると、ハッシュが変わり、訳のハッシュと食い違って、テストが失敗する（FR-017）。改行をそろえるので、`core.autocrlf` で CRLF に変わっても、誤って失敗しない。

**代替案**: 更新日時での比較。却下: Git の操作で変わる。訳の中に、英語版の全文を持たせる。却下: 量が倍になる。

## R6. 開発用ツール `tools/rules-ja.mjs`

**決定**: プラグインの外（`tools/`）に、小さな Node.js のスクリプトを置く。

- `check`: 33ファイルの訳の有無と鮮度を表示する（テストと同じ判定を、人が見るための出力）。
- `stamp <セット>/<ファイル>`: 訳の1行目のハッシュを、現在の英語版のハッシュに書き換える（訳を直したあとに使う）。

**理由**: rules は今後も手を入れていく前提なので、訳の鮮度の検査は、頻繁に失敗する。64桁のハッシュを手で書き換えるのは、間違えやすい。`hashContent` を再利用するので、小さい（約50行）。憲法 V（シンプルさ）には、この理由を計画に書くことで従う。プラグインには同梱しない。

**代替案**: テストの失敗メッセージに、期待するハッシュを表示して、手で貼る。却下: 33ファイルの更新が、負担になる。ただし、失敗メッセージにも、期待するハッシュを出す（ツールがなくても直せる）。

## R7. ECC の Go の rules の取り込みと、手直し

**決定**: `affaan-m/ECC` のコミット `c05b2d6614f62f6db0047669aa4eefb223d478f9` の `rules/golang/` の5ファイル（`coding-style`、`hooks`、`patterns`、`security`、`testing`）を、`rules/go/` に取り込む。次の手直しをする。

- `coding-style.md`、`patterns.md`、`testing.md` の、末尾の `## Reference`（「See skill: `golang-patterns`...」）を削除する。ECC のスキルは入れないため。
- `hooks.md` の、「This file extends `common/hooks.md`」の行を削除する（`common/hooks.md` は取り込まないため）。
- それ以外は、そのまま取り込む。

**理由**: 機能 001 の FR-007（ECC のスキル等への言及を含めない）と FR-018（相対リンクが実在する）に従う。手直しは、`SOURCE.md` の「取り込み時の手直し」に記録する。

## R8. テストの変更

**決定**:

| テスト | 内容 |
|--------|------|
| `foundation.test.mjs`（更新） | ルートが8件、id は決められたとおり。`ruleSets` の対応（FR-003）。`ruleSets` が指すセットが `rules/` 直下に実在（7セット）。サーバーのルートは、`enginePlugin` が `null` で、`notices` が空。 |
| `plan-apply.test.mjs`（更新） | 偽のプラグイン置き場に、`go`、`unity`、`unreal` のファイルを足し、8ルートそれぞれで、対応するセットだけが `add` される。 |
| `route-change.test.mjs`（更新） | 種別をまたぐ選び直し（`server-csharp` から `unity`、`server-go` から `server-csharp` など）で、共通のセットは残り、固有のセットだけが入れ替わる。 |
| `source-record.test.mjs`（更新） | 取り込むファイルが33（ECC 由来26 ＋ 要約7）。**ECC を名指しする記述の検出**（`ECC` という語、`ecc:`、エージェント名、`See skill`）を、導入先に入る33ファイルすべてに適用する（FR-024、SC-009）。`SOURCE.md` に、公式規約の節（7つの URL、ライセンス、取得した日）と、ECC の26ファイルがある。 |
| `official-rules.test.mjs`（新規） | 要約の7ファイルが、R3 の5つの印と、150行を目安とする上限（160行）を満たす。出典の URL が、R4 の表と一致する。 |
| `translation.test.mjs`（新規） | `rules/` 以下の33ファイルすべてに訳があり、1行目のハッシュが現在の英語版と一致する。訳に対応する英語版がない（余分な訳）ものがない。冒頭の注記がある。導入先には、`docs/` が入らない。 |
| `upgrade.test.mjs`（新規） | 旧い版（4ルート相当の rules）で導入した対象プロジェクトに、新しい版で再実行すると、新しい rules が `add` され、変更済みのファイルは、そのまま残る（SC-005）。 |
| `manifest.test.mjs`（更新） | プラグインの版が `0.2.0`。 |

**理由**: 憲法 III。仕様の受け入れシナリオと、1対1で対応させる。

## R9. 版、`SOURCE.md`、既存の導入先

**決定**:
- `plugin.json` の `version` を `0.2.0` にする。機能 001 で分かったとおり（anvil-harness の更新）、版が変わらないと、導入済みの環境にプラグインの更新が届かない。
- `SOURCE.md` を、3つの節にする: (1) ECC 由来（26ファイル、固定コミット、取り込み時の手直し）、(2) 公式規約（7つの出典。URL、ライセンス、取得した日）、(3) 更新の手順。
- 既存の導入先は、再実行で、新しい rules が `add` される。変更済みのファイルは、これまでの仕組みで守られる。スクリプトの変更は要らない。

## R10. 既存の ECC 由来の rules に残っている、ECC のスキルへの参照（不具合）と、FR-013 の食い違い

**調査結果**: 機能 001 で取り込んだ21ファイルのうち、次の10行が、ECC のスキルへの参照（`See skill: ...`）である。

| ファイル | 行 |
|----------|----|
| `cpp/coding-style.md` | 44 |
| `cpp/patterns.md` | 51 |
| `cpp/security.md` | 51 |
| `cpp/testing.md` | 44 |
| `csharp/security.md` | 58 |
| `rust/coding-style.md` | 151 |
| `rust/patterns.md` | 168 |
| `rust/security.md` | 140、141 |
| `rust/testing.md` | 154 |

ECC のプラグインは入れないので、この参照先は存在しない。機能 001 の FR-007（ECC のスキル等への言及を含めない）に反する。テストの検出パターンが、エージェント名と `ECC` だけで、`See skill` を拾えていなかった。

**決定（了承済み、2026-11-29）**: ECC のルール（rules）以外への参照は、すべて外す。導入先の第三者は ECC 自体を導入しないので、ECC を名指しする記述は、ライセンスの表記（導入先に入らない `SOURCE.md`）を除いて不要。この10行（と Go の3か所）を、取り込み時の手直しとして削除し、`SOURCE.md` に記録する。テストの検出パターンに、`See skill` と `ECC` という語を足し、33ファイルすべてに適用する。

これは、既存の ECC 由来のファイルを変えるので、FR-013 と食い違っていた。FR-013 に「ECC への言及の除去は例外」を明記し、FR-024 と SC-009 を足して、解消した。

**理由**: 機能 001 の仕様に反する不具合を、そのまま残すより、直すほうがよい。参照先がない行は、AI を混乱させる。変更済みの導入先では、これまでの仕組みで守られ、未変更の導入先は、再実行で更新される。

## R11. ライセンスのリスク

**事実**: C++ Core Guidelines のライセンスは、「個人または社内利用に限る」複製・利用・改変・派生物の作成を許す。公開されたプラグインに同梱して配ることは、このライセンスの範囲外である可能性が高い。Unity と Epic の記事は、転記を許す表示を確認できていない。

**決定**: 要約は、出典の文を写さず、ルール ID と、短い自分の言葉の言い換えだけにする（ADR-0003）。冒頭に、出典とライセンスを明記する。

**残るリスク**: 要約も、派生物とみなされる余地がある。法的な判断は、私にはできない。リポジトリの公開範囲によって、リスクが変わる。**この点は、利用者の判断に残した。選択肢は、(a) このまま進める、(b) C++ Core Guidelines の要約を、ルール ID と見出しだけの索引にして、本文を持たない、(c) C++ Core Guidelines の要約を外す。**

**決定（2026-11-29）**: 利用者の判断で、(a) このまま進める。要約は、出典の文を写さず、ルール ID と短い言い換えだけにする。Unity と Epic の記事も、同じ方針。ADR-0003 の Consequences と、仕様の Assumptions に記録した。

## R12. `setup` の2段階の対話

**決定**: `SKILL.md` の手順 2（ルートを選ばせる）を、次の2段階にする。

1. 種別を選ばせる: Unity、Unreal Engine、自作ゲーム、ゲームサーバー。
2. 自作ゲームのときは C++ か Rust を、ゲームサーバーのときは Go、C#、C++、Rust を選ばせる。Unity と Unreal Engine は、言語を聞かない。

選んだ結果から、ルートの id を組み立てて、スクリプトに渡す。

| 種別 | 言語 | `--route` |
|------|------|-----------|
| Unity | （固定） | `unity` |
| Unreal Engine | （固定） | `unreal` |
| 自作ゲーム | C++／Rust | `custom-cpp`／`custom-rust` |
| ゲームサーバー | Go／C#／C++／Rust | `server-go`／`server-csharp`／`server-cpp`／`server-rust` |

Unity や Unreal Engine の専用サーバーは、それぞれのエンジンのルートで扱う（FR-005）。

## 未解決の事項

NEEDS CLARIFICATION は残っていない。次は、未確認で、実装の中で確かめる。

| # | 内容 | 確かめる方法 | 外れた場合 |
|---|------|--------------|------------|
| U1 | R10 の食い違い（FR-013 の修正）を、利用者が了承するか | **解決（2026-11-29）**: 了承。FR-013 に例外を明記し、FR-024 と SC-009 を足した | — |
| U2 | R11 のライセンスのリスクを、利用者がどう判断するか | **解決（2026-11-29）**: (a) このまま進める | — |
| U3 | 要約の正確さ | 人が、出典と見比べる（機械では確かめられない） | 保守者が、要約を直す |
| U4 | サーバーのルートで、`setup` が2段階で聞くか（`claude -p`） | クイックスタートの手順 | `SKILL.md` を直す |
| U5 | 新しい要約の `paths:` が、該当ファイルを扱うときに読み込まれるか | 機能 001 の残りと同じ（未確認） | 機能 001 の対応に従う |
