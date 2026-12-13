import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR } from './helpers.mjs';

// routes.json（正）と、利用者が読む文書（README、setup スキル）の、ルートの表が食い違わないこと（FR-022、SC-008）
const routes = JSON.parse(readFileSync(join(PLUGIN_DIR, 'config', 'routes.json'), 'utf8')).routes;
const skill = readFileSync(join(PLUGIN_DIR, 'skills', 'setup', 'SKILL.md'), 'utf8').replace(/\r\n/g, '\n');
const readme = readFileSync(join(ROOT, 'README.md'), 'utf8').replace(/\r\n/g, '\n');

const LABEL = { common: '共通', csharp: 'C#', cpp: 'C++', rust: 'Rust', go: 'Go', unity: 'Unity', unreal: 'Unreal' };
const rowOf = (doc, id) => doc.split('\n').find((l) => l.startsWith('|') && l.includes(`\`${id}\``));

for (const r of routes) {
  for (const [name, doc] of [['SKILL.md', skill], ['README.md', readme]]) {
    test(`${r.id}: ${name} の表に、routes.json と同じ rules のセットで載っている`, () => {
      const row = rowOf(doc, r.id);
      assert.ok(row, `${name} の表に \`${r.id}\` の行がない`);
      for (const set of r.ruleSets) assert.ok(row.includes(LABEL[set]), `${name} の \`${r.id}\` の行に ${LABEL[set]} がない: ${row}`);
    });
  }
}

test('README の表に、エンジンのプラグインが、routes.json のとおり載っている（FR-003）', () => {
  for (const r of routes.filter((x) => x.enginePlugin)) {
    assert.ok(rowOf(readme, r.id).includes(r.enginePlugin.name), r.id);
  }
});

test('SKILL.md の description（スキルの一覧に出る説明）が、種別と言語の2段階と、ゲームサーバーに触れている（FR-022）', () => {
  const description = /^description: (.*)$/m.exec(skill)?.[1] ?? '';
  assert.match(description, /種別/);
  assert.match(description, /ゲームサーバー/);
  assert.doesNotMatch(description, /自作ゲームの Rust\）を選び/);
});

test('README と SKILL.md に、ルートが4つであるという古い記述が残っていない（SC-008）', () => {
  for (const [name, doc] of [['SKILL.md', skill], ['README.md', readme]]) {
    assert.doesNotMatch(doc, /4つのルート|ルートは4つ|次の4つから/, name);
  }
});
