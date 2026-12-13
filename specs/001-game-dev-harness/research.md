# Research: ゲーム開発用ハーネス

Technical Context の未確定事項と、依存先の調査結果をまとめる。各項目は「決定」「理由」「検討した代替案」の順に書く。

## R1. プラグインの依存と、別マーケットプレイスの許可

**決定**: `plugin.json` の `dependencies` には、`anvil-harness@anvil-marketplace` だけを `名前@マーケットプレイス` の形で宣言する。`marketplace.json` に `allowCrossMarketplaceDependenciesOn` を置く。

Unity と Unreal Engine のプラグインは依存に含めない（R10）。`setup` が、ルートに合うほうだけを導入する。

| ルート | 導入するエンジンのプラグイン |
|--------|------------------------------|
| Unity | `unity@unity-agent-plugin`（マーケットプレイスは `Unity-Technologies/unity-agent-plugin`） |
| Unreal Engine | `unreal-engine-skills-for-claude-code@claude-plugins-official`（`claude-plugins-official` は標準で使える） |
| 自作ゲーム（C++、Rust） | なし |

許可リスト: `["anvil-marketplace", "claude-plugins-official", "i-have-adhd"]`

**理由**: anvil-harness が同じ形（`plugin.json` の `dependencies` と、`marketplace.json` の `allowCrossMarketplaceDependenciesOn`）で、別マーケットプレイスの依存を宣言している。Unity のマーケットプレイス名は `unity-agent-plugin`、プラグイン名は `unity`（README のインストール手順より）。Unreal は `claude-plugins-official` にある。

**未確認**: anvil-harness の依存（`i-have-adhd@i-have-adhd` など）は、孫の依存になる。孫の依存の許可が、`ludas-marketplace` 側にも要るのかは未確認。`i-have-adhd` を許可リストに入れたのは、この不確実性への備え。クイックスタートの手順1で、実際の導入を試して確かめる。

**代替案**: 依存を宣言せず、`setup` が `claude plugin install` を実行する。却下: 利用者の環境を勝手に変える操作が増え、失敗時の扱いも複雑になる。

## R2. rules の置き場所と構成

**決定**: 導入先の `.claude/rules/ludas/` に、`common/` と言語ごとのディレクトリを、ECC と同じ構成で置く。

**理由**: ECC の言語別 rules は `../common/...` への相対参照を持つので、ディレクトリ構成を保つと参照が壊れない。`.claude/rules/` は project スコープで、チームと共有できる（Q2 の回答と合う）。ECC の言語別 rules は `paths:` の指定を持ち、該当するファイルを扱うときだけ読み込まれる。

**未確認**: `.claude/rules/` の入れ子のディレクトリが再帰的に読み込まれるかは、公式ドキュメントで確認していない。クイックスタートの手順で、実際の読み込みを確かめる。読み込まれない場合は、`.claude/rules/ludas-<セット名>.md` の平らな形に変える（影響はスクリプトの出力先だけ）。

**代替案**: `~/.claude/rules/`（user スコープ）。却下: 対象プロジェクトごとにルートが違うので、project スコープが合う。

## R3. 取り込む rules の範囲（ECC v2.2.3）

**決定**: 次のとおり取り込む。

| セット | 取り込む | 取り込まない |
|--------|----------|--------------|
| common | `coding-style.md`、`git-workflow.md`、`patterns.md`、`performance.md`、`security.md`、`testing.md` | `agents.md`、`code-review.md`、`development-workflow.md`、`hooks.md` |
| cpp、csharp、rust | `coding-style.md`、`patterns.md`、`security.md`、`testing.md`、`hooks.md` | なし |

取り込むときの手直し:
- `common/git-workflow.md`: 「ECC-managed installs set `includeCoAuthoredBy`...」の注記を削除する（ECC のプラグインを入れないので当てはまらない）。
- 各言語の `hooks.md`: 「extends `common/hooks.md`」の行を削除する（`common/hooks.md` を取り込まないので、参照が切れる）。

**理由**: 取り込まないものは、anvil-harness のフローと衝突する。
- `development-workflow.md`: ECC のエージェント（`planner`、`tdd-guide`、`code-reviewer`）を使う別のフローを定めている。FR-008（フローに工程を足さない）に反する。
- `agents.md`: `ecc:*` のエージェントを前提にしている。ECC のプラグインを入れないので、存在しない。
- `code-review.md`: `security-reviewer` エージェントを前提にしている。レビューは anvil-harness の担当。
- `common/hooks.md`: ECC の hook と TodoWrite の一般的な助言で、ゲーム開発や言語とは関係がない。

**未確認**: 取り込む6つの common のファイルが、取り込まないファイルを参照していないか。`tasks.md` に、参照の洗い出しと修正を入れる。

**代替案**: すべて取り込み、衝突するものだけ deny で止める。却下: rules は「止める」設定の対象ではない。

## R4. 「導入先で変更されたか」の判定

**決定**: 導入記録 `.claude/rules/ludas/.manifest.json` に、導入したファイルごとの SHA-256 を記録する。現在のファイルのハッシュが記録と違えば「変更済み」とする。ハッシュは、改行を LF にそろえてから計算する。空白、末尾の改行、BOM の違いは、そろえずに変更として扱う（FR-017）。

判定の規則:

| 状況 | 扱い |
|------|------|
| ファイルがない | 追加 |
| ハッシュが記録と同じ | 変更なし → 最新版へ更新 |
| ハッシュが記録と違う | 変更済み → 残す（知らせる） |
| 記録がない／読めない・壊れている／記録にそのファイルがない／形式の版（`schemaVersion`）が未知の新しい版 | 判定不能 → 変更済みとして扱う（FR-017） |

**理由**: 導入時の状態との比較だけで、変更を判定できる。Git の履歴や、導入先のコミットの有無に依存しない。改行を LF にそろえるのは、Windows の `core.autocrlf` で CRLF に変わっただけのファイルを、変更済みと誤判定しないため。

**代替案**: 更新日時の比較。却下: Git の操作やファイルのコピーで変わるため、信頼できない。

## R5. スクリプトを足す理由

**決定**: ファイル操作と判定は、Node.js のスクリプト1本（`ludas-rules.mjs`）に任せる。`setup` スキルは、利用者との対話と、スクリプトの呼び出しだけを受け持つ。

**理由**: 「ハッシュの比較」「差分を出さない再実行」「JSON の統合」は、毎回同じ結果でなければならない（FR-012、FR-017）。スキルの文章に任せると、実行のたびに揺れる。スクリプトなら、入出力を決めて、先にテストを書ける（憲法 III）。Node.js は Claude Code の利用者の環境にあり、anvil-harness も Node.js のフックを使っている。bash に依存しないので、Windows で動く。

**代替案**: スキルの文章だけで実行する。却下: 上記の揺れと、テストできないことが理由。PowerShell と bash の2本を作る。却下: 2倍の保守が要る。

## R6. ECC の出どころ

**決定**: `rules/SOURCE.md` に、次を記録する。コピー元は ECC のリリースタグ `v2.2.3`（コミット `c05b2d6614f62f6db0047669aa4eefb223d478f9`）。取り込んだ日、取り込んだファイルの一覧、除外したファイルとその理由、取り込み時に行った手直し。

**理由**: FR-011 と SC-005 を満たす。rules にはハーネス側で手を入れていくので、出どころと、手直しの履歴（除外と手直し）を分けて残す。ライセンスは MIT で、再配布できる。`SOURCE.md` に、ライセンス表記（著作権表示）を含める。

**代替案**: 各 rules ファイルの先頭に出どころを書く。却下: ファイルを手直しするたびに、出どころの行が混ざる。

## R7. 止める設定の一覧

**決定**: 止めるスキルの一覧は `config/deny.json` に置く。anvil-harness の `setup` が追加する11件と同じ内容にし、`merge-deny` が `.claude/settings.json` の `permissions.deny` に、足りないものだけを足す（既存の設定は消さない）。

**理由**: FR-009。anvil-harness の `setup` を実行済みなら、すべて既にあるので差分は出ない（FR-012）。未実行の場合は FR-010 で先に案内するので、通常は起きない。ここで足すのは、手で消された場合の備え。

**リスク**: anvil-harness の一覧が将来変わると、この一覧と食い違う。`SOURCE.md` ではなく `deny.json` の先頭に、元にした anvil-harness のバージョン（0.2.0）を書く。食い違いは、保守者がバージョンを上げるときに見直す。

**代替案**: anvil-harness の一覧を実行時に読む。却下: プラグインのキャッシュの場所に依存し、壊れやすい。

## R8. anvil-harness の導入手順が済んでいるかの確認

**決定**: スクリプトの `check-anvil` が、次の3つをすべて満たすかで判定する。
1. 対象プロジェクトの `.claude/settings.json` の `enabledPlugins` に `anvil-harness@anvil-marketplace` がある。
2. `.specify/` ディレクトリがある。
3. `.claude/settings.json` の `permissions.deny` に、`config/deny.json` の項目がすべてある。

足りないものがあれば、不足の一覧を返し、`setup` が「先に `/anvil-harness:setup` を実行してください」と案内して止まる。anvil-harness の導入手順を代わりに実行しない（FR-010）。

**理由**: anvil-harness の `setup` が作るもの（spec-kit の初期化、deny の追加）を、外から確認できる形で見ている。

**代替案**: 導入済みを示す印のファイルを、anvil-harness に作ってもらう。却下: 他人のプラグインを変えることになる。

## R9. Windows での動作

**決定**: スクリプトは bash に依存しない。パスは `node:path` で組み立てる。Unreal のプラグインのセッション開始フックは bash を使う。Windows で bash が `PATH` にない場合、フックだけが動かない（Unreal のプラグインのドキュメントに記載がある）。ハーネスの導入手順は影響を受けない（スペックのエッジケース）。

**理由**: 開発環境は Windows 11 で、Git Bash はある。利用者の環境では、足りないことがある。

## R10. Unity のライセンスと、エンジンのプラグインの導入

**決定**: Unity と Unreal Engine のプラグインは、依存に含めず、`setup` がルートに合うほうだけを、利用者の確認を得て導入する。自作ゲームのルートでは、どちらも導入しない（FR-003）。ハーネスは、これらのファイルをコピーしない。

導入は `claude plugin` のコマンドで行う。
- Unity: `claude plugin marketplace add Unity-Technologies/unity-agent-plugin`、続けて `claude plugin install unity@unity-agent-plugin --scope project`
- Unreal Engine: `claude plugin install unreal-engine-skills-for-claude-code@claude-plugins-official --scope project`

ルートを選び直したとき、前のルートのエンジンのプラグインは取り除かず、残っていることを知らせる（FR-003。変更済みの rules を守るのと同じ方針）。導入を断られた、または失敗したときは、rules の導入を続け、プラグインが入っていないことを知らせる。

**理由**: Unity のプラグインは Unity Companion License で、Unity を使う対象プロジェクトに限って適用される（`LICENSE.md` の記述。ライセンス本文の全体は確認できていない）。依存にすると、Unity 以外のルートにも入ってしまう。依存にしなければ、ルートに合うときだけ導入できる。Unreal Engine のプラグインは MIT だが、Unity と同じ扱いに揃えた（利用者の判断）。

**代替案**: Unity のプラグインだけを条件付きにする。却下: 利用者が、両方を条件付きにすると決めた。常時有効にして、ライセンスの懸念を受け入れる。却下: 同上。

## R11. テストの方針

**決定**: `node --test` で、スクリプトの各コマンドを、一時ディレクトリに作った導入先の状態（fixtures）に対して実行する。テスト項目は、仕様の受け入れシナリオに1対1で対応させる。マニフェストは `claude plugin validate --strict` で検証する。

| 仕様 | テスト |
|------|--------|
| US1 の1〜4（ルート別の rules） | `plan-apply.test.mjs` |
| US1 の5（ルートの選び直し）、FR-016 | `route-change.test.mjs` |
| US1 の6、FR-017、SC-007 | `modified-rules.test.mjs` |
| US2、FR-009、SC-003 | `merge-deny.test.mjs` |
| US3、FR-010、SC-006 | `check-anvil.test.mjs` |
| FR-012、SC-004（再実行で差分0） | `plan-apply.test.mjs` |

## R12. Vulkan の指針の空白

**決定**: 自作ゲームのルートを選んだとき、`setup` が「Vulkan 向けの指針は含まれていません」と知らせる。文言は `config/routes.json` に置く（FR-013）。

## 未解決の事項

NEEDS CLARIFICATION は残っていない。ただし、次の3つは未確認で、クイックスタートで確かめる。結果次第で、該当する設計を直す。

| # | 内容 | 確かめる場所 | 外れた場合の変更 |
|---|------|--------------|------------------|
| U1 | 孫の依存の許可が、`ludas-marketplace` 側にも要るか（R1） | **確認済み（2026-11-29）**: このリポジトリをローカルのマーケットプレイスとして追加し、一時プロジェクトに `ludas-harness` を導入した。許可エラーなしで、anvil-harness と、その依存（mattpocock-skills、superpowers、i-have-adhd）が入った。確認後、導入とマーケットプレイスは取り除いた。許可リストの `i-have-adhd` が必須かどうかは、確かめていない（残しても害はない） | 変更なし |
| U2 | `.claude/rules/` の入れ子が読み込まれるか（R2） | **確認済み（2026-11-29）**: 一時プロジェクトの `.claude/rules/ludas/csharp/probe.md` に目印の語を置き、`claude -p` で尋ねると、その語が返った。`paths:` の指定つきの rules が、該当ファイルを扱うときに読み込まれるかは、まだ確かめていない | 変更なし（出力先は入れ子のまま） |
| U3 | 止める設定が、プラグイン内のスキルに効くか | 確認しない（FR-009、SC-003） | 変更なし。anvil-harness の規則が備えになる |
