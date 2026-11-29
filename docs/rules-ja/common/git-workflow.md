<!-- source: rules/common/git-workflow.md · source-sha256: 1df6f046c40f7b3f5e1bca2639b0b478d7e7919e50a33f25a2cc6b0682a95c0d -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

# Git ワークフロー

## コミットメッセージの形式
```
<type>: <description>

<optional body>
```

Types: feat, fix, refactor, docs, test, chore, perf, ci

## プルリクエストのワークフロー

PR を作成するとき:
1. コミット履歴全体を分析する（最新のコミットだけではない）
2. `git diff [base-branch]...HEAD` ですべての変更を確認する
3. 包括的な PR サマリを作成する
4. TODO を含むテスト計画を記載する
5. 新しいブランチなら `-u` フラグ付きで push する

> git 操作の前の開発プロセス全体（計画、TDD、コードレビュー）については、
> anvil-harness の開発フローに従う。
