# Data Model: 公式規約の取り込みと、ゲームサーバーのルート

機能 001 のデータモデル（`specs/001-game-dev-harness/data-model.md`）に、次の変更と追加をする。用語は `GLOSSARY.md` に従う。

## Route（ルート）— 変更

`plugins/ludas-harness/config/routes.json` の項目は、機能 001 のまま（`id`、`label`、`ruleSets`、`notices`、`enginePlugin`）。件数が4から8になる。

| `id` | `label` | 種別 | 言語 | `ruleSets` | `enginePlugin` | `notices` |
|------|---------|------|------|------------|----------------|-----------|
| `unity` | Unity | Unity | C# | common, csharp, unity | `unity@unity-agent-plugin` | なし |
| `unreal` | Unreal Engine | Unreal Engine | C++ | common, cpp, unreal | `unreal-engine-skills-for-claude-code@claude-plugins-official` | なし |
| `custom-cpp` | 自作ゲーム（C++ と Vulkan） | 自作ゲーム | C++ | common, cpp | なし | Vulkan |
| `custom-rust` | 自作ゲーム（Rust と Vulkan） | 自作ゲーム | Rust | common, rust | なし | Vulkan |
| `server-go` | ゲームサーバー（Go） | ゲームサーバー | Go | common, go | なし | なし |
| `server-csharp` | ゲームサーバー（C#） | ゲームサーバー | C# | common, csharp | なし | なし |
| `server-cpp` | ゲームサーバー（C++） | ゲームサーバー | C++ | common, cpp | なし | なし |
| `server-rust` | ゲームサーバー（Rust） | ゲームサーバー | Rust | common, rust | なし | なし |

「種別」と「言語」は、`routes.json` の項目ではなく、`setup` の対話で使う区分である。`id` は、種別と言語から、決められた表で組み立てる（research R12）。

**検証**:
- `id` は、8つのどれか1つだけ。
- `ruleSets` の名前は、`rules/` 直下のディレクトリ名と一致する（common、cpp、csharp、rust、go、unity、unreal の7つ）。
- `enginePlugin` を持つのは、`unity` と `unreal` だけ。
- `notices` に Vulkan の告知を持つのは、`custom-cpp` と `custom-rust` だけ。

## RuleSet（rules のセット）— 拡張

7つ: `common`、`cpp`、`csharp`、`rust`、`go`、`unity`、`unreal`。構成は research R2 の表のとおり（合計33ファイル）。`go`、`unity`、`unreal` は新しい。

## RuleFile（rules のファイル）— 2種類に分ける

| 種類 | 数 | 内容 | 検査 |
|------|----|------|------|
| ECC 由来 | 26 | ECC の rules（`c05b2d6`）。`common` 6、言語別 5×4（cpp、csharp、rust、go） | ECC を名指しする記述がない（FR-007、FR-024）。相対リンクが実在する |
| 公式規約の要約 | 7 | 出典ごとに1ファイル | R3 の印、行数の上限（160行）、出典の URL、ECC を名指しする記述がない（FR-024） |

## OfficialSummaryFile（公式規約の要約）

| 項目 | 内容 | 検査の方法 |
|------|------|------------|
| `paths` | 読み込み条件（先頭の `paths:`） | 先頭の frontmatter に `paths:` と、1つ以上の glob がある |
| `extends` | 「`common/coding-style.md` を拡張する」の行 | 引用ブロックに、その行がある |
| `source` | 出典の URL | `**Source**:` の行に、`https://` がある。R4 の表の URL と一致 |
| `license` | 出典のライセンス | `**License**:` の行がある |
| `retrieved` | 取得した日 | `**Retrieved**:` の行に、日付（`YYYY-MM-DD`）がある |
| `precedence` | 優先順位の説明 | `**Precedence**:` の行がある |
| 本文 | 規則の要約。各項目の末尾に、出典の節の引用 | 行数が160行以下（正確さは、人が確かめる） |

## Translation（日本語訳）

| 項目 | 内容 |
|------|------|
| 置き場 | `docs/rules-ja/<セット>/<同じファイル名>.md` |
| 1行目 | `<!-- source: rules/<セット>/<ファイル> · source-sha256: <64桁の16進数> -->` |
| 2行目 | 注記「英語の rules が正で、これは参考訳です。」 |
| 本文 | 地の文を訳す。コード、識別子、ツール名、出典のタイトルは原文のまま |

**検証**:
- `rules/<セット>/<ファイル>`（`.md`。`SOURCE.md` を除く）の33ファイルのそれぞれに、訳がある。
- 1行目の `source-sha256` が、現在の英語版の `hashContent` と一致する（古いと失敗）。
- 対応する英語版がない訳は、ない。
- 訳は、導入先に入らない（導入される集合は、`rules/<セット>/` に限る）。

## SourceRecord（出どころ記録）— 拡張

`rules/SOURCE.md`。次の3つの節を持つ。

1. **ECC 由来**: リポジトリ、タグ、コミット、取り込んだ日、取り込んだファイル（26）、除外したファイル（4）、取り込み時の手直し（Go と既存の `See skill` の除去を含む）。
2. **公式規約**: 7つの出典。それぞれ、URL、ライセンス、取得した日、範囲、要約ファイル。
3. **更新の手順**: ECC の新しい版を取り込むとき、公式規約を見直すとき。

## 状態遷移（導入先）

機能 001 のとおり。新しいことは、「旧い版で導入した対象プロジェクトに、新しい版で再実行すると、新しいファイルが `add` される」だけである（既存の `plan` の仕組みで扱える）。

## 旧い導入先で増えるファイル（SC-005）

機能 001 の版（`0.1.0`）で導入した対象プロジェクトに、新しい版（`0.2.0`）で `setup` を再実行したときの、`plan` の期待。変更済みのファイルは、これまでどおり `keep-modified` として残る。

| 旧い導入先のルート | `add`（新しく入る） | `update`（未変更なら更新される） |
|--------------------|----------------------|----------------------------------|
| `unity` | `csharp/ms-identifier-names.md`、`csharp/ms-coding-conventions.md`、`unity/unity-style.md` | `csharp/security.md` |
| `unreal` | `cpp/core-guidelines.md`、`unreal/epic-coding-standard.md` | `cpp/coding-style.md`、`cpp/patterns.md`、`cpp/security.md`、`cpp/testing.md` |
| `custom-cpp` | `cpp/core-guidelines.md` | `cpp/coding-style.md`、`cpp/patterns.md`、`cpp/security.md`、`cpp/testing.md` |
| `custom-rust` | `rust/api-guidelines-naming.md` | `rust/coding-style.md`、`rust/patterns.md`、`rust/security.md`、`rust/testing.md` |

`update` になるのは、取り込み時の手直しで、ECC のスキルへの参照（`See skill: ...`）を除去したファイル（FR-024）である。サーバーの4ルートは、新しいルートなので、旧い導入先はない。
