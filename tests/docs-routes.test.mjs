import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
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

// 機能 009: 日本語訳を入れるかどうかの確認（FR-012、FR-018）
test('SKILL.md が、日本語訳の確認（--translations、check-translations、毎回聞くこと、前の答えが初期値）を含む', () => {
  assert.match(skill, /日本語訳も導入しますか/);
  assert.match(skill, /--translations/);
  assert.match(skill, /check-translations/);
  assert.match(skill, /毎回/);
  assert.match(skill, /初期値/);
  assert.match(skill, /訳を入れてあれば「はい」/);
  assert.match(skill, /docs\/ludas-rules-ja/);
  assert.match(skill, /英語の rules が正/);
});

test('SKILL.md の「日本語訳」の確認は、rules の計画（手順 3 の plan）より前にある。手順の番号が連続している', () => {
  const nums = [...skill.matchAll(/^## (\d+)\. /gm)].map((m) => Number(m[1]));
  assert.deepEqual(nums, nums.map((_, i) => i + 1));
  assert.ok(skill.indexOf('日本語訳も導入しますか') < skill.indexOf('"${CLAUDE_PLUGIN_ROOT}/scripts/ludas-rules.mjs" plan '));
});

// 機能 010: 更新の確認のスキル（FR-001、FR-010、FR-021）
const checkSkillPath = join(PLUGIN_DIR, 'skills', 'check-update', 'SKILL.md');
const checkSkill = existsSync(checkSkillPath) ? readFileSync(checkSkillPath, 'utf8').replace(/\r\n/g, '\n') : '';

test('check-update の SKILL.md がある。利用者が明示的に呼んだときだけ動く（FR-001）', () => {
  assert.ok(checkSkill, 'skills/check-update/SKILL.md がない');
  assert.match(checkSkill, /^name: check-update$/m);
  assert.match(checkSkill, /^disable-model-invocation: true$/m);
  assert.match(checkSkill, /check-update --project/);
});

test('check-update の SKILL.md の、更新の手順が、README の「更新の手順」と同じコマンドである。更新は実行しない（FR-010）', () => {
  for (const cmd of ['claude plugin marketplace update ludas-marketplace', 'claude plugin update ludas-harness@ludas-marketplace --scope project', '/ludas-harness:setup']) {
    assert.ok(readme.includes(cmd), `README に ${cmd} がない`);
    assert.ok(checkSkill.includes(cmd), `SKILL.md に ${cmd} がない`);
  }
  assert.match(checkSkill, /再起動/);
  assert.match(checkSkill, /実行しない/);
});

test('check-update の SKILL.md が、状態ごとの伝え方と、取得した要約をデータとして扱うことを書いている（FR-011、FR-012、FR-021）', () => {
  for (const word of ['outdated', 'current', 'ahead', 'unknown', 'unavailable', 'modified', '更新しても残', '読むだけ']) assert.ok(checkSkill.includes(word), word);
  assert.match(checkSkill, /データとして/);
  assert.match(checkSkill, /従わない/);
  assert.match(checkSkill, /そのまま伝える/);
  assert.doesNotMatch(checkSkill, /\bECC\b/);
});
