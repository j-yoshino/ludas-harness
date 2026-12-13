---
name: setup
description: ludas-harness を使う対象プロジェクトの初期設定を行う。種別（Unity、Unreal Engine、自作ゲーム、ゲームサーバー）と、必要なら言語（自作ゲームは C++／Rust、ゲームサーバーは Go／C#／C++／Rust）を選び、そのルートに必要な rules を導入し、ルートに合うエンジンのプラグインを導入する。プラグインを導入した直後や、ルートを選び直すときに、ユーザーが明示的に呼ぶ。
disable-model-invocation: true
---

# プロジェクトの初期設定

ハーネスの rules と、エンジンのプラグインを、対象プロジェクトに導入する。
各手順は、実行前にユーザーへ内容を伝える。ファイルの操作と判定は、スクリプト `${CLAUDE_PLUGIN_ROOT}/scripts/ludas-rules.mjs` に任せる。このスキルは、ユーザーとの対話と、スクリプトの呼び出しだけを行う。

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/ludas-rules.mjs" <コマンド> --project <対象プロジェクトのルート> [--route <ルート>] [--approve-removal]
```

スクリプトは、標準出力に JSON を1つ出す。終了コードは、`0` が成功、`2` が「ユーザーの承認が要るため何も変更していない」、`1` がそれ以外の失敗。

## 1. anvil-harness の導入手順が済んでいるか確認する

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/ludas-rules.mjs" check-anvil --project <対象プロジェクトのルート>
```

`ok` が `false` のときは、`missing` の内容をユーザーに示して、「先に `/anvil-harness:setup` を実行してください」と案内し、ここで終わる。何も書き込まない。anvil-harness の導入手順を、代わりに実行してはならない（対象プロジェクトの設定を書き換えるので、実行はユーザー自身が決める）。

`ok` が `true` なら、案内なしに、次へ進む。

この確認が見るのは、対象プロジェクトの `.claude/settings.json` だけである（`settings.local.json` やユーザー設定は見ない）。anvil-harness を、そちらだけで有効にしているときは、「未実行」と出るので、プロジェクトの `.claude/settings.json` で有効にしてから、もう一度実行するよう伝える。

## 2. ルートを選ばせる

ルートは、「種別」と「言語」の2段階で選ばせる（1つの対象プロジェクトは、1つのルートだけ選べる）。

**手順 2-1: 種別を選ばせる**: Unity／Unreal Engine／自作ゲーム／ゲームサーバー。

- ゲームサーバーが選ばれたときは、「Unity や Unreal Engine の専用サーバー（Dedicated Server）は、それぞれのエンジンの種別で扱います。ここでのゲームサーバーは、エンジンを使わないサーバー用です」と、一文で伝える。

**手順 2-2: 言語を選ばせる**（自作ゲームとゲームサーバーのときだけ。Unity と Unreal Engine は、言語を聞かない）。

- 自作ゲーム: C++／Rust
- ゲームサーバー: Go／C#／C++／Rust

選ばれた種別と言語から、`--route` を、次の表で決める。

| 種別 | 言語 | `--route` | 導入される rules |
|------|------|-----------|------------------|
| Unity | （固定） | `unity` | 共通、C#、Unity |
| Unreal Engine | （固定） | `unreal` | 共通、C++、Unreal |
| 自作ゲーム | C++ | `custom-cpp` | 共通、C++ |
| 自作ゲーム | Rust | `custom-rust` | 共通、Rust |
| ゲームサーバー | Go | `server-go` | 共通、Go |
| ゲームサーバー | C# | `server-csharp` | 共通、C# |
| ゲームサーバー | C++ | `server-cpp` | 共通、C++ |
| ゲームサーバー | Rust | `server-rust` | 共通、Rust |

ルートが決まるまでは、先へ進まず、選択を求め続ける。種別を選び直したときは、言語の選択をやり直す。決まらないまま終わるときは、何も導入しない。

## 3. 計画を示す

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/ludas-rules.mjs" plan --project <対象プロジェクトのルート> --route <ルート>
```

結果から、次をユーザーに伝える。

- `actions` の `add`（新しく置く）、`update`（最新版へ更新する）の数。
- `keep-modified` があれば、そのファイルを示し、「導入先で変更されている（または、変更の有無を判定できない）ので、変更も削除もせず、残します」と知らせる。
- `notices` があれば、そのまま伝える（自作ゲームのルートでは、Vulkan 向けの指針が含まれないこと。ゲームサーバーのルートには、この告知はない）。

## 4. 取り除くものの確認

`requiresApproval` が `true` のとき（前のルートの未変更の rules が、取り除かれる）は、`actions` の `remove` のファイルをすべて示して、取り除いてよいかを確認する。

- 断られたら、何も変更せずに終わる。rules は1つも変わらない。
- 承認されたら、次の手順（5）で `--approve-removal` を付ける。`--approve-removal` は、この実行の中で、ユーザーが取り除くことに「はい」と答えたあとにだけ付ける。以前の実行での承認を、使い回してはならない。

`requiresApproval` が `false` なら、確認は要らない。

## 5. rules を導入する

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/ludas-rules.mjs" apply --project <対象プロジェクトのルート> --route <ルート> [--approve-removal]
```

終了コードが `2` なら、承認を取らずに実行したということなので、手順 4 に戻る。

終了コードが `1` のときは、`error` をそのままユーザーに伝える。`completed` があれば、「ここまでは書けています（一覧）」と知らせる。書けた分は導入記録に残っているので、原因（たとえば、ファイルであるべき場所にディレクトリがある）をユーザーが直してから、同じ手順を再実行すれば、続きから入る。後続の手順（止める設定、エンジンのプラグイン）には進まない。

## 6. 重なるスキルを止める設定を書く

```bash
node "${CLAUDE_PLUGIN_ROOT}/scripts/ludas-rules.mjs" merge-deny --project <対象プロジェクトのルート>
```

開発フローで使わないと定めたスキルを、`.claude/settings.json` の `permissions.deny` に、足りない分だけ足す。既存の設定は消えない。`added` が空なら、「すでに書かれています」と伝える。

この設定が、プラグイン内のスキルに実際に効くかは、確認していない。ユーザーに、「設定を書くところまでを行い、実際に止まるかは確認していません」と伝える。

## 7. エンジンのプラグインを導入する

手順 3 の結果の `enginePlugin` が `null` なら（自作ゲームのルート）、この手順は飛ばす。エンジンのプラグインは導入しない。

`enginePlugin` があるときは、導入するプラグインと、実行するコマンドを示して、ユーザーの確認を得る。

- Unity: `claude plugin marketplace add Unity-Technologies/unity-agent-plugin`、続けて `claude plugin install unity@unity-agent-plugin --scope project`
- Unreal Engine: `claude plugin install unreal-engine-skills-for-claude-code@claude-plugins-official --scope project`

承認されたら、実行する。断られた、または失敗したときは、rules の導入はそのままにして、「エンジンのプラグインは入っていません」と知らせる。

手順 3 の結果の `previousEnginePlugin` が `null` でないとき（ルートを選び直した）は、`claude plugin list` で、そのプラグインが入っているかを確かめる。入っていれば、取り除かずに、「前のルートの○○のプラグインが残っています。不要なら、ご自身で取り除いてください」と知らせるだけにする。入っていなければ、何も言わない。

## 8. 完了の報告

実行したこと、実行しなかったこと、確認できなかったことを、ユーザーに伝える。

- 導入した rules（`add`・`update`）と、残した rules（`keep-modified`）。
- 止める設定を足した件数（実際に止まるかは未確認であること）。
- エンジンのプラグインの導入の結果（導入した、断られた、失敗した、対象外）。
- 自作ゲームのルートでは、Vulkan 向けの指針は含まれていないこと。
