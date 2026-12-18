import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { mergeDeny } from '../plugins/ludas-harness/scripts/ludas-rules.mjs';
import { PLUGIN_DIR, makeProject, runCli, read, readJson, listFiles, cleanup } from './helpers.mjs';

after(cleanup);

// anvil-harness の setup が追加する12 件（anvil-harness 0.6.0）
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
];
const SETTINGS = '.claude/settings.json';
const run = (project) => runCli(['merge-deny', '--project', project]);

test('止めるスキルの一覧は、anvil-harness の setup が追加する12 件と一致する（SC-003、機能 015 の SC-001）', () => {
  const deny = JSON.parse(readFileSync(join(PLUGIN_DIR, 'config', 'deny.json'), 'utf8'));
  assert.deepEqual([...deny.deny].sort(), [...ANVIL_DENY].sort());
  assert.equal(deny.basedOn, '0.6.0');
});

test('settings.json がなければ、新しく作って12 件すべてを書く（FR-009）', () => {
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

// 外れた項目（機能 015）: 以前の一覧にあって、いまの一覧にない項目だけを、導入先から外す
const OLD = 'Skill(speckit-taskstoissues)';

test('外れた項目だけを外し、ユーザーが足した設定と順序は残し、足りない項目は足す。外した項目を removed に返す（機能 015 の FR-005）', () => {
  const kept = ['Skill(mine)', ...ANVIL_DENY.slice(0, 3)];
  const project = makeProject({ settings: { permissions: { deny: ['Skill(mine)', OLD, ...ANVIL_DENY.slice(0, 3)] } } });
  const r = run(project);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(r.json.removed, [OLD]);
  assert.equal(r.json.added.length, ANVIL_DENY.length - 3);
  assert.equal(r.json.alreadyPresent, 3);
  const deny = readJson(project, SETTINGS).permissions.deny;
  assert.deepEqual(deny.slice(0, kept.length), kept, 'ユーザーの設定と既存の順序が残る');
  assert.ok(!deny.includes(OLD));
  assert.equal(deny.length, kept.length + r.json.added.length);
});

test('外れた 1 件だけを持つ導入先でも、1 件が外れ、ファイルが書き換わる', () => {
  const project = makeProject({ settings: { permissions: { deny: [OLD, ...ANVIL_DENY] } } });
  const r = run(project);
  assert.deepEqual(r.json.removed, [OLD]);
  assert.deepEqual(r.json.added, []);
  assert.deepEqual(readJson(project, SETTINGS).permissions.deny, ANVIL_DENY);
});

test('外れた項目がなく、足す項目もなければ、removed は空で、ファイルを書き換えない（機能 009 の FR-012）', () => {
  const compact = JSON.stringify({ permissions: { deny: ANVIL_DENY } });
  const project = makeProject({ settings: compact });
  const r = run(project);
  assert.deepEqual(r.json.removed, []);
  assert.equal(read(project, SETTINGS), compact);
});

test('settings.json がない、または permissions.deny がない導入先では、removed は空で、エラーにならず、12 件が書かれる', () => {
  const none = makeProject();
  const r1 = run(none);
  assert.equal(r1.code, 0);
  assert.deepEqual(r1.json.removed, []);
  assert.equal(readJson(none, SETTINGS).permissions.deny.length, ANVIL_DENY.length);
  const noDeny = makeProject({ settings: { env: { FOO: 'bar' } } });
  const r2 = run(noDeny);
  assert.equal(r2.code, 0);
  assert.deepEqual(r2.json.removed, []);
  assert.deepEqual(readJson(noDeny, SETTINGS).env, { FOO: 'bar' });
});

test('外れた 1 件が残っていても、導入先の確認（check-anvil）は不足と報告しない（機能 015 の US3 シナリオ 2）', () => {
  const project = makeProject({
    settings: { enabledPlugins: { 'anvil-harness@anvil-marketplace': true }, permissions: { deny: [...ANVIL_DENY, OLD] } },
    files: { '.specify/x': 'y' },
  });
  const r = runCli(['check-anvil', '--project', project]);
  assert.equal(r.code, 0);
  assert.equal(r.json.ok, true, JSON.stringify(r.json));
  assert.deepEqual(r.json.missing, []);
});

test('導入先に同じ外れた項目が複数あっても、すべて外し、結果の removed には 1 回だけ入れる', () => {
  const project = makeProject({ settings: { permissions: { deny: [OLD, ...ANVIL_DENY, OLD] } } });
  const r = run(project);
  assert.deepEqual(r.json.removed, [OLD]);
  assert.deepEqual(readJson(project, SETTINGS).permissions.deny, ANVIL_DENY);
});

const rootWith = (deny) => makeProject({ files: { 'config/deny.json': JSON.stringify(deny) } });

test('deny.json の removed が配列でなければ、何も書かずにエラーにする。removed がなければ、空として扱う', () => {
  const root = rootWith({ basedOn: '0.6.0', deny: ['Skill(a)'], removed: 'Skill(b)' });
  const project = makeProject({ settings: { permissions: { deny: ['Skill(b)'] } } });
  const before = read(project, SETTINGS);
  assert.throws(() => mergeDeny(project, root), /removed が配列ではありません/);
  assert.equal(read(project, SETTINGS), before);
  const none = rootWith({ basedOn: '0.6.0', deny: ['Skill(a)'] });
  assert.deepEqual(mergeDeny(makeProject({ settings: { permissions: { deny: ['Skill(a)'] } } }), none).removed, []);
});

test('deny.json の deny と removed に同じ項目があれば、何も書かずにエラーにする（一覧の誤りを、導入先に持ち込まない）', () => {
  const root = rootWith({ basedOn: '0.6.0', deny: ['Skill(a)', 'Skill(b)'], removed: ['Skill(b)'] });
  const project = makeProject({ settings: { permissions: { deny: ['Skill(b)'] } } });
  const before = read(project, SETTINGS);
  assert.throws(() => mergeDeny(project, root), /同じ項目/);
  assert.equal(read(project, SETTINGS), before);
});
