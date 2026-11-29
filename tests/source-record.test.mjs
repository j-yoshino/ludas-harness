import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { PLUGIN_DIR, listFiles } from './helpers.mjs';

const RULES_DIR = join(PLUGIN_DIR, 'rules');
const SOURCE = join(RULES_DIR, 'SOURCE.md');
const TAG = 'v2.2.3';
const COMMIT = 'c05b2d6614f62f6db0047669aa4eefb223d478f9';
const EXCLUDED = ['common/agents.md', 'common/code-review.md', 'common/development-workflow.md', 'common/hooks.md'];

const ruleFiles = () => listFiles(RULES_DIR).filter((f) => f.endsWith('.md') && f !== 'SOURCE.md');
const source = () => readFileSync(SOURCE, 'utf8');

test('SOURCE.md があり、リリースタグとコミットが書かれている（FR-011、SC-005）', () => {
  assert.ok(existsSync(SOURCE));
  assert.ok(source().includes(TAG));
  assert.ok(source().includes(COMMIT));
});

test('rules/ 配下のすべての rules が、取り込み一覧に載っている（SC-005）', () => {
  const text = source();
  for (const f of ruleFiles()) assert.ok(text.includes(`\`${f}\``), `一覧にない: ${f}`);
});

test('除外した4ファイルは、除外の節に理由つきで載っていて、rules/ にはない', () => {
  const text = source();
  const section = text.slice(text.indexOf('## 除外したファイル'));
  assert.ok(text.includes('## 除外したファイル'));
  for (const f of EXCLUDED) {
    assert.ok(section.includes(`\`${f}\``), `除外の節にない: ${f}`);
    assert.equal(existsSync(join(RULES_DIR, f)), false, `rules/ に残っている: ${f}`);
  }
});

test('取り込み時の手直しと、更新の手順が書かれている（US4-2・US4-3）', () => {
  const text = source();
  assert.ok(text.includes('## 取り込み時の手直し'));
  assert.ok(text.includes('## ECC の新しい版を取り込むとき'));
  assert.ok(text.includes('Git の履歴'));
});

test('ECC の MIT ライセンスの表記がある', () => {
  assert.match(source(), /MIT License/);
  assert.match(source(), /Copyright \(c\) 2026 Affaan Mustafa/);
});

test('rules の中の相対リンクは、rules の中の実在するファイルを指す（FR-018、CHK016）', () => {
  const bad = [];
  for (const f of listFiles(RULES_DIR).filter((x) => x.endsWith('.md'))) {
    const text = readFileSync(join(RULES_DIR, f), 'utf8');
    for (const m of text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
      const target = m[1];
      if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue; // URL
      if (!existsSync(normalize(join(RULES_DIR, dirname(f), target)))) bad.push(`${f} -> ${target}`);
    }
  }
  assert.deepEqual(bad, []);
});

test('rules に、ECC のエージェント・スキル・コマンド・フックへの言及がない（FR-007、CHK015）', () => {
  const pattern = /\becc:|\bECC\b|\b(planner|tdd-guide|code-reviewer|security-reviewer|build-error-resolver|e2e-runner|refactor-cleaner|doc-updater|rust-reviewer)\b/i;
  const hits = [];
  for (const f of ruleFiles()) {
    readFileSync(join(RULES_DIR, f), 'utf8').split('\n').forEach((line, i) => {
      if (pattern.test(line)) hits.push(`${f}:${i + 1}: ${line.trim().slice(0, 60)}`);
    });
  }
  assert.deepEqual(hits, []);
});

test('取り込む rules は、決められた21ファイルである（common 6 と、言語3つ×5）', () => {
  const expected = [
    ...['coding-style', 'git-workflow', 'patterns', 'performance', 'security', 'testing'].map((n) => `common/${n}.md`),
    ...['cpp', 'csharp', 'rust'].flatMap((l) => ['coding-style', 'patterns', 'security', 'testing', 'hooks'].map((n) => `${l}/${n}.md`)),
  ].sort();
  assert.deepEqual(ruleFiles(), expected);
});
