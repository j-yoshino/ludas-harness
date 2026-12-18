import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR } from './helpers.mjs';

// 止める対象の一覧（機能 015）: anvil-harness 0.6.0 に合わせた一覧と、外れた項目の一覧（removed）、このリポジトリの設定との一致。
const OLD = 'Skill(speckit-taskstoissues)';
const lf = (s) => s.replace(/\r\n/g, '\n');
const denyJson = () => JSON.parse(readFileSync(join(PLUGIN_DIR, 'config', 'deny.json'), 'utf8'));

// US1: 一覧
test('一覧は 12 件で、外れた項目を含まず、基準の版は 0.6.0 である（機能 015 の SC-001、SC-002）', () => {
  const d = denyJson();
  assert.equal(d.deny.length, 12);
  assert.equal(new Set(d.deny).size, 12, '重複がない');
  assert.ok(!d.deny.includes(OLD));
  assert.equal(d.basedOn, '0.6.0');
});

test('外れた項目の一覧（removed）は、Skill(speckit-taskstoissues) の 1 件で、deny と重ならない（機能 015 の FR-005）', () => {
  const d = denyJson();
  assert.deepEqual(d.removed, [OLD]);
  for (const r of d.removed) assert.ok(!d.deny.includes(r), `${r} が deny にも入っている`);
});

// US2: このリポジトリ自身の設定
test('このリポジトリの .claude/settings.json の permissions.deny は、一覧の deny と同じ内容である（機能 015 の FR-003、SC-005）', () => {
  const s = JSON.parse(readFileSync(join(ROOT, '.claude', 'settings.json'), 'utf8').replace(/^\uFEFF/, ''));
  assert.deepEqual([...s.permissions.deny].sort(), [...denyJson().deny].sort());
  assert.ok(!s.permissions.deny.includes(OLD));
});

// US3: setup の手順 7 が、外した項目（removed）の報告に触れている
test('setup のスキルの手順 7 が、merge-deny の結果の removed（外した項目）を報告すると書いている（機能 015 の FR-005）', () => {
  const skill = lf(readFileSync(join(PLUGIN_DIR, 'skills', 'setup', 'SKILL.md'), 'utf8'));
  const step = skill.slice(skill.indexOf('## 7. '), skill.indexOf('## 8. '));
  assert.ok(step.includes('merge-deny'));
  assert.match(step, /`removed`/);
});

// US4: CHANGELOG.md の 0.15.0 の項目が、一覧の変更と、setup の再実行で外れることを伝える（更新の確認は、この要約を示す）
test('CHANGELOG.md の 0.15.0 の項目が、外れる 1 件、基準の版、setup の再実行で外れることを伝える（機能 015 の FR-006、FR-009）', () => {
  const changelog = lf(readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8'));
  const i = changelog.indexOf('\n## 0.15.0\n');
  assert.ok(i >= 0, '0.15.0 の項目がない');
  const rest = changelog.slice(i + 1);
  const next = rest.indexOf('\n## ', 4);
  const entry = next < 0 ? rest : rest.slice(0, next);
  assert.ok(entry.includes('Skill(speckit-taskstoissues)'));
  assert.ok(entry.includes('0.6.0'));
  assert.ok(entry.includes('/ludas-harness:setup'));
  assert.match(entry, /0\.6\.0 に合わせ/);
  assert.match(entry, /再実行/);
  assert.match(entry, /同じ文字列を、ユーザーが自分で足していた場合も、外れます/);
  assert.doesNotMatch(entry, /\bECC\b/);
});
