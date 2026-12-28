import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR } from './helpers.mjs';

// 機能 016: C++ の要約の ES.71 の次に、ES.72 と ES.73 を置く（contracts/rules-text.md）
const lf = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const retrieved = (t) => t.match(/^> \*\*Retrieved\*\*: (\d{4}-\d{2}-\d{2})/m)[1];
const EN = [
  '- Prefer range-`for` over index loops when both work (ES.71)',
  '- Prefer a `for` loop to a `while` loop when there is an obvious loop variable (ES.72)',
  '- Prefer a `while` loop to a `for` loop when there is no obvious loop variable (ES.73)',
].join('\n');

test('英語の要約は、ES.71 の直後に、ES.72、ES.73 の行をこの順で持つ（機能 016 の FR-001、FR-003）', () => {
  assert.ok(lf(join(PLUGIN_DIR, 'rules', 'cpp', 'core-guidelines.md')).includes(`\n${EN}\n`));
});

test('英語の要約の取得した日と、SOURCE.md の C++ Core Guidelines の行の日付は、2026-12-28 以降である（機能 016 の FR-009）', () => {
  assert.ok(retrieved(lf(join(PLUGIN_DIR, 'rules', 'cpp', 'core-guidelines.md'))) >= '2026-12-28');
  const row = lf(join(PLUGIN_DIR, 'rules', 'SOURCE.md')).split('\n').find((l) => l.startsWith('| C++ Core Guidelines |'));
  const cell = row.split('|')[4].trim();
  assert.match(cell, /^\d{4}-\d{2}-\d{2}$/, row);
  assert.ok(cell >= '2026-12-28', row);
});

const JA = [
  '- どちらでも書けるなら、インデックスループより範囲 `for` を優先する (ES.71)',
  '- 明らかなループ変数があるときは、`while` ループより `for` ループを優先する (ES.72)',
  '- 明らかなループ変数がないときは、`for` ループより `while` ループを優先する (ES.73)',
].join('\n');

test('日本語訳は、ES.71 の直後に、ES.72、ES.73 の行をこの順で持ち、取得した日は 2026-12-28 以降である（機能 016 の FR-004、FR-009）', () => {
  const ja = lf(join(PLUGIN_DIR, 'rules-ja', 'cpp', 'core-guidelines.md'));
  assert.ok(ja.includes(`\n${JA}\n`));
  assert.ok(retrieved(ja) >= '2026-12-28');
});

test('CHANGELOG.md の 0.16.0 の項目が、ES.72、ES.73 と、setup の再実行で反映されることを伝える（機能 016 の FR-005）', () => {
  const log = lf(join(ROOT, 'CHANGELOG.md'));
  const i = log.indexOf('\n## 0.16.0\n');
  assert.ok(i >= 0, '0.16.0 の項目がない');
  const rest = log.slice(i + 1);
  const next = rest.indexOf('\n## ', 4);
  const entry = next < 0 ? rest : rest.slice(0, next);
  assert.ok(entry.includes('ES.72'));
  assert.ok(entry.includes('ES.73'));
  assert.ok(entry.includes('/ludas-harness:setup'));
  assert.doesNotMatch(entry, /\bECC\b/);
});

test('coding-style.md の Loops の節が、while (1) の規則は ES.72 より優先すると書いている（英語と日本語訳。機能 016 の FR-010）', () => {
  const en = lf(join(PLUGIN_DIR, 'rules', 'cpp', 'coding-style.md'));
  assert.ok(en.includes('\n- `while (1)` also takes precedence over ES.72 in `core-guidelines.md`: write an infinite loop as `while (1)` even when it has a counter.\n'));
  const ja = lf(join(PLUGIN_DIR, 'rules-ja', 'cpp', 'coding-style.md'));
  assert.ok(ja.includes('\n- `while (1)` は、`core-guidelines.md` の ES.72 よりも優先する。無限ループは、カウンターがあっても `while (1)` と書く。\n'));
});
