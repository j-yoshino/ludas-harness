// OKF のフロントマターの固定の形（spec FR-021、contracts §1 の制約 1〜9）を読む補助の検査。
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { parseFrontmatter } from './okf-helpers.mjs';

const RULE = [
  '---',
  'type: Rule',
  'description: "Project-specific C++ source rules."',
  'paths:',
  '  - "**/*.cpp"',
  '  - "**/*.h"',
  '---',
  '# Title',
  '',
].join('\n');

const SUMMARY = [
  '---',
  'type: Guideline Summary',
  'description: "Condensed Go rules."',
  'paths:',
  '  - "**/*.go"',
  'sources:',
  '  - resource: "https://example.test/go/"',
  '    title: "Example Go Guide"',
  '    x-ludas-license: "CC BY 3.0"',
  '---',
  '# Title',
  '',
].join('\n');

test('正しい Rule（paths あり）を読める', () => {
  const fm = parseFrontmatter(RULE);
  assert.equal(fm.type, 'Rule');
  assert.equal(fm.description, 'Project-specific C++ source rules.');
  assert.deepEqual(fm.paths, ['**/*.cpp', '**/*.h']);
  assert.equal(fm.sources, undefined);
});

test('正しい Rule（paths なし）を読める', () => {
  const fm = parseFrontmatter('---\ntype: Rule\ndescription: "Shared rules."\n---\n# T\n');
  assert.equal(fm.type, 'Rule');
  assert.equal(fm.paths, undefined);
});

test('正しい Guideline Summary を読める（sources は 1 エントリ）', () => {
  const fm = parseFrontmatter(SUMMARY);
  assert.equal(fm.type, 'Guideline Summary');
  assert.deepEqual(fm.sources, [{ resource: 'https://example.test/go/', title: 'Example Go Guide', 'x-ludas-license': 'CC BY 3.0' }]);
});

const bad = {
  '先頭が BOM': () => '﻿' + RULE,
  '先頭の行が --- でない': () => '\n' + RULE,
  '閉じの --- がない': () => '---\ntype: Rule\ndescription: "x"\n',
  'type がない': () => RULE.replace('type: Rule\n', ''),
  'description がない': () => RULE.replace(/description: ".*"\n/, ''),
  'type が Rule と Guideline Summary 以外': () => RULE.replace('type: Rule', 'type: Concept'),
  'キーの並びが違う（paths が description の前）': () => RULE.replace('description: "Project-specific C++ source rules."\npaths:\n  - "**/*.cpp"\n  - "**/*.h"', 'paths:\n  - "**/*.cpp"\n  - "**/*.h"\ndescription: "Project-specific C++ source rules."'),
  '禁止キー generated': () => RULE.replace('---\n# Title', 'generated: "2026-01-01"\n---\n# Title'),
  '禁止キー verified': () => RULE.replace('type: Rule\n', 'type: Rule\nverified: "x"\n'),
  '禁止キー stale_after': () => RULE.replace('type: Rule\n', 'type: Rule\nstale_after: "x"\n'),
  '禁止キー status': () => RULE.replace('type: Rule\n', 'type: Rule\nstatus: "x"\n'),
  '禁止キー tags': () => RULE.replace('type: Rule\n', 'type: Rule\ntags: "x"\n'),
  '禁止キー title': () => RULE.replace('type: Rule\n', 'type: Rule\ntitle: "x"\n'),
  '禁止キー resource（トップレベル）': () => RULE.replace('type: Rule\n', 'type: Rule\nresource: "x"\n'),
  'description が二重引用符で囲まれていない': () => RULE.replace('description: "Project-specific C++ source rules."', 'description: Project-specific C++ source rules.'),
  'description に二重引用符がある': () => RULE.replace('source rules."', 'source "rules."'),
  'description にバックスラッシュがある': () => RULE.replace('source rules.', 'source \\ rules.'),
  'description が複数行': () => RULE.replace('description: "Project-specific C++ source rules."', 'description: "Project-specific\n  C++ source rules."'),
  'paths の値が二重引用符で囲まれていない': () => RULE.replace('  - "**/*.h"', '  - **/*.h'),
  'Guideline Summary に sources がない': () => SUMMARY.replace(/sources:\n(  .*\n)+/, ''),
  'Guideline Summary の sources が 2 エントリ': () => SUMMARY.replace('---\n# Title', '  - resource: "https://example.test/2"\n    title: "Two"\n    x-ludas-license: "MIT"\n---\n# Title'),
  'Rule に sources がある': () => RULE.replace('---\n# Title', 'sources:\n  - resource: "https://example.test/x"\n    title: "T"\n    x-ludas-license: "MIT"\n---\n# Title'),
  'sources の x-ludas-license が空': () => SUMMARY.replace('x-ludas-license: "CC BY 3.0"', 'x-ludas-license: ""'),
  'sources の title が空': () => SUMMARY.replace('title: "Example Go Guide"', 'title: ""'),
  'sources に未知のキー': () => SUMMARY.replace('    title:', '    note: "x"\n    title:'),
};

for (const [name, make] of Object.entries(bad)) {
  test(`契約違反を例外にする: ${name}`, () => {
    assert.throws(() => parseFrontmatter(make()), /フロントマターが固定の形でない/);
  });
}

test('CRLF の改行でも、LF にそろえて読める', () => {
  const fm = parseFrontmatter(RULE.replace(/\n/g, '\r\n'));
  assert.equal(fm.type, 'Rule');
});
