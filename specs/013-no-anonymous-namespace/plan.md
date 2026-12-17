# Implementation Plan: 無名名前空間を使わない規則（C++）

**Branch**: `feature/no-anonymous-namespace` | **Date**: 2026-12-17 | **Spec**: [spec.md](spec.md)

**Input**: Feature specification from `specs/013-no-anonymous-namespace/spec.md`（GitHub Issue 86）

## Summary

`rules/cpp/coding-style.md` の「Includes」の次（「Class Layout」の前）に、新しい節「File-Local Helpers」を足す。節には、(1) `.cpp` の中だけで使う補助に、無名名前空間とファイルスコープの `static` を使わず、ファイル名から付けた名前の名前空間に入れる規則、(2) 名前の付け方（ファイル名から付ける。末尾の `Info` は例で、プロジェクトが決める。ファイル名と同じ名前のクラスがあるときは、同じ名前を避ける）、(3) 理由（ユニティビルド、再定義、あとから突然出る、名前の一意性、外部リンケージ）、(4) 悪い例と良い例のコード、(5) SF.22 との食い違いと、この規則が優先すること、(6) Epic の `Private` 名前空間との関係、を入れる。`cpp` は、Unreal Engine、自作ゲーム（C++）、ゲームサーバー（C++）のすべてのルートに導入されるので、規則はどの C++ のルートにも届く。日本語訳（`rules-ja/cpp/coding-style.md`）を直し、ハッシュを更新する。プラグインの版を 0.13.0 に上げる。スクリプトとスキルは変えない（rules の文章と、そのテストだけの変更）。

## Technical Context

**Language/Version**: Markdown（rules、訳）と、Node.js（ESM。テストだけ）。スクリプトとスキルは変えない

**Primary Dependencies**: なし

**Storage**: なし。rules は、ファイルとして配る

**Testing**: `node --test`（`npm test`）。現在 697 件。新しいテストは `tests/no-anonymous-namespace.test.mjs` に足す。既存の期待値（`CODING_STYLE_HEADINGS` の cpp、`description` の完全一致 2 か所、版）を、新しい節に合わせて直す

**Target Platform**: Windows / macOS / Linux 上の Claude Code プラグイン

**Project Type**: 文書（rules）+ そのテスト

**Performance Goals**: なし

**Constraints**: 公式規約の要約 7 件、`routes.json`、`SOURCE.md`、過去の仕様（001〜012）は変えない（FR-009）。既存の「Checking Builds」（`rules/unreal/coding-style.md`）は変えない。`ECC` の言及は 0 件。日本語訳は、英語と同じ内容（FR-010）。追加する日本語の文章は、`japanese-writing.md` に従う（FR-015）。`cpp/coding-style.md` の先頭 1295 文字（機能 004 の本文を見張る `BODY_PREFIX`）は、変えない（節は、5020 文字目の「Includes」の次に入るので、影響しない）。公式規約の主張は、公式の原文で確かめられた内容だけにする（research.md の R2）

**Scale/Scope**: 変えるファイルは、rules 1、訳 1、`index.md` 1、テストの定数 4、`GLOSSARY.md`、README、CHANGELOG.md、`plugin.json`

## Constitution Check

| 原則 | 適合 | 根拠 |
|------|------|------|
| I. 工程の順序 | 適合 | specify → clarify → plan → tasks → analyze → TDD → converge → review の順で進める |
| II. 用語は GLOSSARY.md | 適合（実装時に更新） | 「ユニティビルド」を、`GLOSSARY.md` に先に足す（tasks の最初） |
| III. テストファースト | 適合 | tasks.md で、rules と訳を直す前に、失敗するテストを書くタスクを置く |
| IV. 仕様が起点 | 適合 | clarify で決めた 4 点を spec に反映してから、plan に進んだ |
| V. シンプルさ | 適合 | 新しい仕組み・依存・スクリプトの変更はない。節を 1 つ足すだけ |

## Project Structure

### Documentation (this feature)

```text
specs/013-no-anonymous-namespace/
├── spec.md
├── plan.md
├── research.md
├── data-model.md
├── quickstart.md
├── contracts/file-local-helpers-rule-text.md
├── checklists/requirements.md
└── tasks.md
```

### Source Code (repository root)

```text
plugins/ludas-harness/
├── .claude-plugin/plugin.json          # 版を 0.13.0 に上げる
└── rules/
    ├── index.md                        # C++ の一覧の説明文に file-local helpers を足す
    └── cpp/coding-style.md             # 「File-Local Helpers」の節と description を足す
plugins/ludas-harness/rules-ja/
└── cpp/coding-style.md                 # 訳を直し、stamp でハッシュを更新
GLOSSARY.md                             # ユニティビルド
README.md / CHANGELOG.md                # 0.13.0 の要約
tests/
├── no-anonymous-namespace.test.mjs     # 新規
├── okf-helpers.mjs                     # CODING_STYLE_HEADINGS の cpp に File-Local Helpers を足す
├── added-rules-lang.test.mjs           # description の期待値（C++）
├── imported-rules-lang.test.mjs        # description の期待値（C++）
└── manifest.test.mjs                   # 版 0.13.0、README の確認
```

**Structure Decision**: 既存の構造に、節を 1 つ足す。新しいファイルは、テスト 1 つだけである。

## Complexity Tracking

複雑さを足す点はない。節を足すことで、既存テストの期待値を直す点は、data-model §3 に書いた。
