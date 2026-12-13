import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR, makeProject, runCli, read, readJson, listFiles, cleanup } from './helpers.mjs';

after(cleanup);

// anvil-harness の setup が追加する13件（anvil-harness 0.5.0）
const ANVIL_DENY = [
  'Skill(superpowers:brainstorming)',
  'Skill(superpowers:writing-plans)',
  'Skill(superpowers:executing-plans)',
  'Skill(mattpocock-skills:tdd)',
  'Skill(mattpocock-skills:code-review)',
  'Skill(mattpocock-skills:diagnosing-bugs)',
  'Skill(mattpocock-skills:to-spec)',
  'Skill(mattpocock-skills:to-tickets)',
  'Skill(mattpocock-skills:implement)',
  'Skill(mattpocock-skills:implement-spec)',
  'Skill(mattpocock-skills:pr)',
  'Skill(mattpocock-skills:wayfinder)',
  'Skill(speckit-taskstoissues)',
];
const SETTINGS = '.claude/settings.json';
const run = (project) => runCli(['merge-deny', '--project', project]);

test('止めるスキルの一覧は、anvil-harness の setup が追加する13件と一致する（SC-003）', () => {
  const deny = JSON.parse(readFileSync(join(PLUGIN_DIR, 'config', 'deny.json'), 'utf8'));
  assert.deepEqual([...deny.deny].sort(), [...ANVIL_DENY].sort());
  assert.equal(deny.basedOn, '0.5.0');
});

test('settings.json がなければ、新しく作って13件すべてを書く（FR-009）', () => {
  const project = makeProject();
  const r = run(project);
  assert.equal(r.code, 0);
  assert.deepEqual([...r.json.added].sort(), [...ANVIL_DENY].sort());
  assert.equal(r.json.alreadyPresent, 0);
  assert.deepEqual([...readJson(project, SETTINGS).permissions.deny].sort(), [...ANVIL_DENY].sort());
});

test('既存の設定（enabledPlugins、allow、利用者の deny）は、変更も削除もされない', () => {
  const project = makeProject({
    settings: {
      enabledPlugins: { 'anvil-harness@anvil-marketplace': true },
      permissions: { allow: ['Bash(npm test)'], deny: ['Skill(mine)'] },
      env: { FOO: 'bar' },
    },
  });
  run(project);
  const s = readJson(project, SETTINGS);
  assert.deepEqual(s.enabledPlugins, { 'anvil-harness@anvil-marketplace': true });
  assert.deepEqual(s.permissions.allow, ['Bash(npm test)']);
  assert.deepEqual(s.env, { FOO: 'bar' });
  assert.ok(s.permissions.deny.includes('Skill(mine)'));
  assert.equal(s.permissions.deny[0], 'Skill(mine)', '既存の項目の順序は保たれる');
  for (const d of ANVIL_DENY) assert.ok(s.permissions.deny.includes(d), d);
});

test('足りない項目だけを足し、added と alreadyPresent を返す', () => {
  const project = makeProject({ settings: { permissions: { deny: ANVIL_DENY.slice(0, 3) } } });
  const r = run(project);
  assert.equal(r.json.alreadyPresent, 3);
  assert.equal(r.json.added.length, ANVIL_DENY.length - 3);
  assert.equal(readJson(project, SETTINGS).permissions.deny.length, ANVIL_DENY.length, '重複して入らない（FR-012）');
});

test('足す項目がなければ、ファイルを書き換えない（FR-012）', () => {
  const compact = JSON.stringify({ permissions: { deny: ANVIL_DENY } }); // 整形されていない形
  const project = makeProject({ settings: compact });
  const r = run(project);
  assert.equal(r.code, 0);
  assert.deepEqual(r.json.added, []);
  assert.equal(r.json.alreadyPresent, ANVIL_DENY.length);
  assert.equal(read(project, SETTINGS), compact);
});

test('settings.json が JSON として読めなければ、何も書かず終了コード 1', () => {
  const project = makeProject({ settings: '{ broken' });
  assert.equal(run(project).code, 1);
  assert.equal(read(project, SETTINGS), '{ broken');
});

test('permissions.deny が配列でなければ、何も書かず終了コード 1', () => {
  const project = makeProject({ settings: { permissions: { deny: 'Skill(x)' } } });
  assert.equal(run(project).code, 1);
  assert.deepEqual(readJson(project, SETTINGS), { permissions: { deny: 'Skill(x)' } });
});

test('失敗したときは、余計なファイルを作らない', () => {
  const project = makeProject({ settings: '{ broken' });
  run(project);
  assert.deepEqual(listFiles(project), ['.claude/settings.json']);
});
