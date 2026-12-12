# Research: ECC 由来の rules の廃止と、rules の OKF 化

spec の Assumptions にあった未確定の点と、既存の実装から分かった事実をまとめる。

## R1: Claude Code は、rules のフロントマターの未知のキーをどう扱うか

- **Decision**: `type`、`description`、`sources`、`x-ludas-*` を、既存の `paths:` と同じフロントマターに置く。
- **Rationale**: Claude Code の公式ドキュメント（https://code.claude.com/docs/en/memory.md の「Organize rules with .claude/rules/」の節）に、次のとおり書かれている（調査用のエージェントが取得した内容。2026-12-12 時点）。
  - rules のフロントマターで Claude Code が読むキーは `paths` だけで、ほかのキーは、エラーにならず無視される。
  - フロントマターは、コンテキストに読み込む前に除かれる。読み込まれるのは本文だけである。
  - `paths` を持たない rules は、起動時に常に読み込まれる。
  - フロントマターの YAML が解析できないと、フロントマターごと無視され、`paths` なしの rules として読み込まれる。
- **結論**: OKF のキーを足しても、トークンは増えず、動作も変わらない。spec の Q1（トークンの増加）の心配は、不要になった。ただし、YAML が壊れると、`paths` が黙って効かなくなり、言語別の rules が、毎回読み込まれるようになる。**そのため、テストで、フロントマターの形を厳密に確かめる**（R6）。
- **Alternatives considered**: OKF のメタデータを、別ファイル（`.okf.json` など）に分ける案は、OKF の「1 つのコンセプト = 1 つの `.md`」に反し、二重管理になるので採らない。
- **Caveat**: 版によって挙動が変わる可能性がある。ドキュメントに、警告の有無は書かれていない。

## R2: 出典のライセンスを置く拡張キー

- **Decision**: `sources` の各エントリに、`x-ludas-license`（文字列）を置く。
- **Rationale**: OKF の仕様（§4.1）は、拡張キーを `x-<producer>-<name>` と名づけ、`sources` のエントリの中にも置いてよいとしている。`license` は OKF の `sources` の標準キーではない。
- **License の 3 か所**: ライセンスは、本文の `> **License**:` の行、`SOURCE.md`、フロントマターの 3 か所に書かれる。フロントマターの値は、本文の行に含まれる語句とし（契約の「ライセンスの値」の表）、`SOURCE.md` とは食い違わないようにする。本文を変えないという方針のため、本文の行は消さない。
- **Alternatives considered**: `x-ludas-retrieved`（取得した日）も足す案。本文（`> **Retrieved**:`）と `SOURCE.md` にすでにあり、フロントマターにも置くと、3 か所に増える。検査で一致を保つ手間が増えるだけなので、足さない（ライセンスは、機械が読む必要があるので置く）。

## R3: `description` の言語

- **Decision**: 英語で、1 行で書く。
- **Rationale**: rules の本文が英語（英語が正で、日本語訳は参考訳）であり、AI が読む側なので、そろえる。日本語訳は、フロントマターを訳さない（spec の FR-015）。
- **Alternatives considered**: 日本語。rules の言語と食い違い、訳の仕組みとも合わない。

## R4: `index.md` を配布しない仕組み

- **Decision**: 新しい除外の仕組みは作らない。`rules/index.md` を、バンドルルートに置くだけにする。
- **Rationale**: 導入は、ルートの `ruleSets`（`common`、`cpp` など、`rules/` 直下のサブディレクトリ）の中の `.md` だけを集める（`harnessFilesFor`、`ludas-rules.mjs`）。`rules/` 直下の `index.md` と `SOURCE.md` は、どのルートの集合にも入らないので、もともと配布されない。spec の FR-012 の「除外の方法」は、この性質で満たされる。
- **必要なこと**: 配布されないことを確かめるテストを足す。
- **Alternatives considered**: `rules/_bundle/index.md` のようなディレクトリ。OKF のバンドルルートが `rules/` でなくなるので採らない。

## R5: 日本語訳の仕組みへの影響

- **Decision**: `tools/rules-ja.mjs` と `tests/translation.test.mjs` で、除外するファイルを `SOURCE.md` だけから、`SOURCE.md` と `index.md`（`rules/` 直下のもの）に広げる。
- **Rationale**: 訳の対象は、導入先に入る rules だけ。両ファイルは、導入先に入らず、訳も要らない。
- **影響**: 英語版にフロントマターを足し、本文を削るので、残る 12 ファイルすべての訳のハッシュが変わる。再スタンプ（`node tools/rules-ja.mjs stamp`）で更新する。削除する 21 ファイルの訳も、あわせて削除する。

## R6: フロントマターの検査の方法

- **Decision**: 外部の YAML ライブラリは使わない。テストは、このハーネスが決めた固定の形（contracts/okf-rules-bundle.md）を、行単位で検査する。
- **Rationale**: このリポジトリのテストは、node の標準モジュールだけで書かれている（`tests/helpers.mjs`）。形を固定すれば、標準モジュールだけで、`paths` を巻き込んで壊す YAML の誤りを検出できる。値はすべて二重引用符で囲み、`"` と `\` を値の中に使わない。
- **Alternatives considered**: YAML ライブラリを足す。依存が増え、原則 V（シンプルさ）に反する。

## R7: 5 つの `coding-style.md` に残す節

現在の見出しを調べた結果を、次の表にまとめる。ユーザー自身の規則は、spec の FR-002 のとおり。

| ファイル | 残す節 | 消す節（ECC 由来） |
|----------|--------|--------------------|
| `common/coding-style.md` | `Source File Format`、`Grouping` | それ以外すべて（Immutability、Core Principles、File Organization、Error Handling、Input Validation、Naming Conventions、Code Smells、Code Quality Checklist） |
| `cpp/coding-style.md` | `File Encoding`、`Comments` | Modern C++、Resource Management、Naming Conventions、Formatting |
| `csharp/coding-style.md` | `File Encoding`、`Formatting`（ただし `=>` の規則と例だけ。`dotnet format` と `using` の行は消す） | Standards、Types and Models、Immutability、Async and Error Handling |
| `go/coding-style.md` | `File Encoding` | Formatting、Design Principles、Error Handling |
| `rust/coding-style.md` | `File Encoding` | それ以外すべて |

- 各ファイルの冒頭の説明（`> This file extends ...` など、ECC 由来の説明）は、消す。`paths:` は残す。
- 残す節と行の一覧が、唯一の根拠（spec の FR-002）。`SOURCE.md` の「利用者の要望による追記」の記録と、一致することを確かめた（共通の 2 節、C++ の 2 節、C# の `File Encoding` と `=>` の規則、Go・Rust の `File Encoding`）。
- 検査は、見出しの一覧（contracts §4a）と、変更の差分のレビューで行う。1 文ずつの自動判定はしない。

## R8: 機能 001・002 の文書の、直す範囲

- **Decision**: 直さない。spec の FR-020 と、clarify で決めた範囲（`specs/` は確認の対象外）に従う。
- **Rationale**: 機能 001・002 の契約書やクイックスタートは、当時の決定の記録である。今の状態を表す文書は、`README.md`、`GLOSSARY.md`、ADR、`SOURCE.md` である。
- **確認済み**: テストは、`specs/` を読まない（`tests/` 全体を検索して確認した）。`tests/docs-routes.test.mjs` が読むのは、`SKILL.md` と `README.md` だけである。したがって、FR-020（過去の仕様書を書き換えない）と、テストの書き換えは、衝突しない。

## R9: 既存の導入先の更新（削除の扱い）

- **Decision**: 新しい仕組みは作らない。機能 001 の導入手順が、すでに、旧ファイルの削除候補の提示（`remove`）と、利用者が変更したファイルの保持（`keep-modified`）を持つ。
- **Rationale**: `ludas-rules.mjs` が、導入記録のハッシュと今のファイルを比べ、同じなら `remove`、違えば `keep-modified` にする。要承認（`requiresApproval`）も、すでにある。
- **確認を断ったとき**: `applyPlan` は、削除があるのに承認（`--approve-removal`）がなければ、何も書かずに終了コード 2 を返す。部分的には適用されない（spec の FR-013）。
- **途中で失敗したとき**: 導入記録は、ファイルを 1 つ書く（削除する）たびに更新される。原因を直して再実行すれば、続きから適用される（回復の要件は、既存の仕組みが満たしている）。
- **必要なこと**: 旧い版（ECC 由来のファイルが入った状態）を再現するテストを足し、削除対象で変更していないファイルが `remove`、変更した 1 ファイルが `keep-modified` になること、承認なしの `apply` が何も書かないことを確かめる。再現に使うファイルの中身は、ダミーの文にする（ECC の文を置かない。spec の FR-017）。
- **0.1.0 からの更新**: 導入記録がない旧い導入先は、機能 002 で扱いが決まっている（変更したものとして扱う）。変わらない。

## R10: `index.md` に書く内容

- **Decision**: `okf_version: "0.3"`、`title`、`description` だけを書く。`license` は書かない。
- **Rationale**: リポジトリに `LICENSE` ファイルが無く、バンドルのライセンスが決まっていない。根拠のない値は書かない、という spec の方針（OKF も「不明なら省く」とする）に従う。
- **一覧**: 残る 12 ファイルを、ディレクトリごとの見出しで並べる。一覧が実際のファイルとずれたら、テストで検出する。
