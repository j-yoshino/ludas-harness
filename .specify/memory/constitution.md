# ludas-harness Constitution

## Core Principles

### I. 工程の順序を守る（NON-NEGOTIABLE）
開発は「要件定義 → DDD → SDD → TDD → レビュー」の順に進めなければならない（MUST）。
前の工程の成果物を、次の工程の入力にする。成果物が見当たらないときは、その工程に戻る。
理由: 工程を飛ばすと、実装が要件や設計からずれ、後の手戻りが大きくなる。

### II. 用語は GLOSSARY.md に従う
コード、テスト、仕様、ドキュメントで使う用語は、`GLOSSARY.md` の定義に従わなければならない（MUST）。
新しい用語や意味の変更は、先に `GLOSSARY.md` を更新する。重要な設計判断は ADR に残す。
理由: 同じ概念を同じ言葉で呼ぶことで、仕様と実装の食い違いを防ぐ。

### III. テストファースト（NON-NEGOTIABLE）
実装コードより先に、失敗するテストを書かなければならない（MUST）。
Red → Green → Refactor の順で進める。テストが失敗することを確認してから実装する。
理由: テストが仕様の実行可能な形になり、変更時の退行を検出できる。

### IV. 仕様がすべての起点である
実装は `spec.md`・`plan.md`・`tasks.md` に記録された内容に基づかなければならない（MUST）。
実装中に仕様との差が見つかったときは、コードより先に仕様を直す。
実装の後は、`/speckit-converge` で仕様・計画・タスクとの突き合わせを行う。
理由: 仕様と実装の二重管理を避け、追跡可能にする。

### V. シンプルさを保つ
今必要でない機能や抽象化を入れてはならない（MUST NOT）。複雑さを足すときは、その理由を `plan.md` に書く。
理由: 小さく保つほど、テストとレビューがしやすい。

## 開発フローの制約

- 各工程で使うスキルは、anvil-harness の開発フローで定めたものに限る。
- 同じ役割の別スキル（`superpowers:brainstorming`、`superpowers:writing-plans`、`superpowers:executing-plans`、`speckit-implement` など）は使わない。実装は `superpowers:test-driven-development` で行う。
- GitHub の Issue 化には `/speckit-github-taskstoissues` を使う。非推奨の `speckit-taskstoissues` は使わない。
- 実装の不備（不具合）を直すときは、`superpowers:systematic-debugging` → `superpowers:test-driven-development` → `superpowers:requesting-code-review` の順に進める（anvil-harness の不具合修正のフロー）。原因が分かる前に、修正案を出してはならない（MUST NOT）。不具合を再現する失敗テストを先に書き、直してテストを通す。`mattpocock-skills:diagnosing-bugs` は使わない。
- 不具合の原因が仕様の誤りだったときは、先に `spec.md` などの SDD の成果物を直してから、不具合修正のフローに入る（原則 IV）。

## レビューと品質ゲート

- 実装が終わったら、`superpowers:requesting-code-review` でレビューに出す。
- レビューでは、要件・仕様・設計との整合性と、テストが通ることを確認する。
- 完了を報告する前に、テストなどの検証コマンドを実行し、結果を確認する。

## Governance

- この憲法は、他のすべての運用ルールに優先する。
- 改定は、変更内容と理由を記録したうえで行う。原則の削除や再定義は MAJOR、原則や節の追加・拡充は MINOR、表現の修正は PATCH とする。
- すべてのレビューで、この憲法への適合を確認する。複雑さを足す場合は、理由が説明されていなければならない。

**Version**: 1.1.0 | **Ratified**: 2026-11-29 | **Last Amended**: 2026-11-29
