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

test('導入先に入る rules に、ECC を名指しする記述がない（FR-007、FR-024、SC-009）', () => {
  // `ECC` という語、ecc:、ECC のエージェント名、ECC のスキルへの参照（See skill）
  const pattern = /\becc:|\bECC\b|\bsee skill\b|everything claude code|affaan|\b(planner|tdd-guide|code-reviewer|security-reviewer|build-error-resolver|e2e-runner|refactor-cleaner|doc-updater|rust-reviewer)\b/i;
  const hits = [];
  for (const f of ruleFiles()) {
    readFileSync(join(RULES_DIR, f), 'utf8').split('\n').forEach((line, i) => {
      if (pattern.test(line)) hits.push(`${f}:${i + 1}: ${line.trim().slice(0, 60)}`);
    });
  }
  assert.deepEqual(hits, []);
});

const ECC_DERIVED = [
  ...['coding-style', 'git-workflow', 'patterns', 'performance', 'security', 'testing'].map((n) => `common/${n}.md`),
  ...['cpp', 'csharp', 'rust', 'go'].flatMap((l) => ['coding-style', 'patterns', 'security', 'testing', 'hooks'].map((n) => `${l}/${n}.md`)),
].sort();

test('取り込む ECC 由来の rules は、決められた26ファイルである（common 6 と、言語4つ×5）', () => {
  assert.equal(ECC_DERIVED.length, 26);
  const present = new Set(ruleFiles());
  const missing = ECC_DERIVED.filter((f) => !present.has(f));
  assert.deepEqual(missing, [], '欠けている ECC 由来のファイル');
});

// ---- 機能 002: 出どころ記録の拡張（FR-021、SC-006）
const OFFICIAL_SOURCES = [
  { file: 'cpp/core-guidelines.md', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines' },
  { file: 'csharp/ms-identifier-names.md', url: 'https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/identifier-names' },
  { file: 'csharp/ms-coding-conventions.md', url: 'https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/coding-conventions' },
  { file: 'unity/unity-style.md', url: 'https://unity.com/ja/how-to/naming-and-code-style-tips-c-scripting-unity' },
  { file: 'unreal/epic-coding-standard.md', url: 'https://dev.epicgames.com/documentation/unreal-engine/epic-cplusplus-coding-standard-for-unreal-engine' },
  { file: 'rust/api-guidelines-naming.md', url: 'https://rust-lang.github.io/api-guidelines/naming.html' },
  { file: 'go/google-style.md', url: 'https://google.github.io/styleguide/go/' },
];

const section = (text, heading) => {
  const start = text.indexOf(heading);
  assert.ok(start >= 0, `節がない: ${heading}`);
  const rest = text.slice(start + heading.length);
  const next = rest.search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next);
};

test('SOURCE.md の「公式規約」の節に、7つの出典の URL、ライセンス、取得した日、要約ファイルがある（FR-021、SC-006）', () => {
  const sec = section(source(), '## 公式規約');
  for (const o of OFFICIAL_SOURCES) {
    assert.ok(sec.includes(o.url), `URL がない: ${o.url}`);
    assert.ok(sec.includes(`\`${o.file}\``), `要約ファイルがない: ${o.file}`);
  }
  const rows = sec.split('\n').filter((l) => l.startsWith('|') && l.includes('https://'));
  assert.equal(rows.length, 7);
  for (const r of rows) {
    assert.match(r, /\d{4}-\d{2}-\d{2}/, `取得した日がない: ${r.slice(0, 60)}`);
    assert.match(r, /CC BY|Apache|MIT|ライセンス|licen[cs]e/i, `ライセンスの記述がない: ${r.slice(0, 60)}`);
  }
});

test('SOURCE.md の「ECC 由来」の節に、26ファイルすべてが載っている（FR-021）', () => {
  const sec = section(source(), '## 取り込んだファイル（26）');
  for (const f of ECC_DERIVED) assert.ok(sec.includes(`\`${f}\``), `ECC 由来の一覧にない: ${f}`);
});

test('SOURCE.md の「取り込み時の手直し」に、`See skill` の除去と、Go の手直しが載っている（FR-024）', () => {
  const sec = section(source(), '## 取り込み時の手直し');
  assert.match(sec, /See skill/);
  assert.ok(sec.includes('go/hooks.md'), 'Go の hooks.md の手直しがない');
  for (const f of ['cpp/coding-style.md', 'rust/security.md', 'csharp/security.md']) assert.ok(sec.includes(f), `手直しの記録にない: ${f}`);
});
