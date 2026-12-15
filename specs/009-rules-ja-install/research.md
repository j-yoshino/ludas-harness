# Research: 009 rules の日本語訳の導入

## R1: プラグインの中の置き場所

- **Decision**: `plugins/ludas-harness/rules-ja/`（`rules/` と並べる）。構成は今の `docs/rules-ja/` と同じ（`<セット>/<ファイル>.md`）。`git mv` で移す。
- **Rationale**: `rules/` と同じ階層なので、ルートに合う訳を、同じ「セット名/ファイル名」で引ける。`rules/` の下に入れると、OKF のバンドル（`rules/` 以下の Markdown 数、`index.md`）のテストに影響する。
- **Alternatives**: `rules/ja/`（バンドルの数え方が変わる）、`docs/` を残して配布時にコピー（本物が 2 か所になる。clarify で却下済み）。

## R2: 確認と実行の仕組み

- **Decision**: `plan` と `apply` に、`--translations` を足す。付けたときだけ訳を対象にする。付けないとき、訳の導入記録があれば、訳の取り除きを計画する（FR-017）。訳の導入記録もなければ、何もしない（出力も今までと同じ）。
- **Rationale**: 「望む状態」を毎回渡す形にすると、再実行・更新・取り下げが同じ規則で書ける。setup は、毎回聞いて（FR-018）、答えをオプションに写すだけ。
- **Alternatives**: `install-translations` という別コマンド（取り下げと再実行の規則が二重になる）、設定ファイルに答えを保存（状態が増える）。

## R3: rules と訳で、計画・実行を共有する

- **Decision**: `buildPlan` / `applyPlan` の中の、ファイルごとの判定（add / update / noop / keep-modified / remove）と、1 件ごとに導入記録を更新する実行を、「対象（元のファイル群、導入先、導入記録の場所）」を引数に取る内部関数に取り出す。rules は今までの引数で呼び、結果を変えない。訳は、別の対象で同じ関数を呼ぶ。
- **Rationale**: 既存の安全性（変更したファイルを残す、シンボリックリンクに触らない、取り除きは承認つき、途中で失敗しても記録が残る）を、訳でもそのまま得る。重複を作らない（原則 V）。
- **Alternatives**: 訳用に関数を複製（挙動がずれるおそれ）。

## R4: 訳の導入記録

- **Decision**: `docs/ludas-rules-ja/.manifest.json`。形は rules と同じ（`schemaVersion: 1`、`harnessVersion`、`route`、`files`）。キーは `common/coding-style.md` のような相対パスで、`isSafeRuleKey` で検証する。
- **Rationale**: clarify の決定（分ける）。rules の導入記録は変えない（FR-006、FR-010）。同じ形なので、読み書きも共有できる。
- **Alternatives**: rules の導入記録に `translations` の欄を足す（rules 側の形が変わり、FR-010 に反する）。

## R5: 取り除きの承認

- **Decision**: 訳の取り除き（`remove`）も、`requiresApproval` に含め、同じ `--approve-removal` で承認する。承認がなければ、rules も訳も、何も書かずに終わる（終了コード 2）。
- **Rationale**: 利用者への確認を 1 回にできる。rules の既存の規則と同じ。

## R6: 導入先の訳の中身と、英語との対応

- **Decision**: プラグインの訳をそのまま写す（FR-019）。1 行目の `<!-- source: rules/<パス> ... -->` と 2 行目の注記は、そのまま残る。`rules/<パス>` は、導入先では `.claude/rules/ludas/<パス>` に当たる。この対応は、README と setup の報告で伝える。
- **Rationale**: 内容を書き換えないので、導入記録の指紋と比べやすい。

## R7: 現在の状態を、setup が知る方法

- **Decision**: 新しいコマンド `check-translations --project <dir>` を足し、`{ "installed": boolean }` を返す（訳の導入記録があり、読めるとき true）。setup は、これで「前の答え」の初期値を決める（FR-018）。
- **Rationale**: 手順書が、導入記録のパスと形を知らなくて済む。書き込まない。

## R8: `tools/rules-ja.mjs` への影響

- **Decision**: `jaDir` を `plugins/ludas-harness/rules-ja` に変える。メッセージの `docs/rules-ja/` を `rules-ja/` に直す。`check` と `stamp` の仕様は変えない（FR-011）。
- **Rationale**: 本物の置き場所が変わるだけ。

## R9: 既存のテスト

- **Decision**: `docs/rules-ja` を参照している 7 本（added-rules-unreal、dangling-refs、ecc-free、imported-rules-prefix、japanese-writing、rules-ja-tool、translation）を、新しい場所に合わせて直す（ファイルの場所の更新だけ。検査の内容は変えない）。ECC の検査の対象に、`docs/rules-ja/` の代わりに新しい場所を入れる（0 件を保つ）。
- **Risk**: `ecc-free` は `docs/rules-ja/` の下のファイルがあることも確かめている。移したあとも、新しい場所で同じ件数を確かめる。

## R10: 版と README

- **Decision**: `plugin.json` を 0.9.0 に。`manifest.test.mjs` の版の検査と README の記述の検査を更新。README の「訳は、導入先には入りません」を、希望したときだけ入ることの説明に直す。ローカルの `docs/rules-ja/` へのリンクは、新しい場所に直す。
