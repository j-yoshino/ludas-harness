import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { rmSync, readFileSync } from 'node:fs';
import { relative, join } from 'node:path';
import { PLUGIN_DIR, CLI, RULES, MANIFEST, makeProject, makePluginRoot, runCli, write, read, readJson, exists, plan, apply, actionsOf, cleanup } from './helpers.mjs';

after(cleanup);
const { hashContent } = await import(pathToFileURL(CLI).href);

// ---- C1: 導入記録のキーは、信頼できないデータとして扱う（.claude/rules/ludas/ の外は決して触らない）
function hostileProject(keyOf) {
  const victim = makeProject({ files: { 'victim.md': 'secret\n' } });
  const project = makeProject();
  const rulesDir = join(project, RULES);
  const victimPath = join(victim, 'victim.md');
  const key = keyOf({ rulesDir, victimPath });
  write(project, MANIFEST, JSON.stringify({ schemaVersion: 1, harnessVersion: '0.1.0', route: 'custom-rust', files: { [key]: hashContent('secret\n') } }));
  return { victim, project, key };
}

const HOSTILE = {
  '../ を含む相対パス': ({ rulesDir, victimPath }) => relative(rulesDir, victimPath).split(/[\\/]/).join('/'),
  '絶対パス': ({ victimPath }) => victimPath,
  '\ 区切りの ..': ({ rulesDir, victimPath }) => relative(rulesDir, victimPath),
  '.md で終わらない': () => '../outside',
  '空のキー': () => '',
  '. だけ': () => '.',
};

for (const [name, keyOf] of Object.entries(HOSTILE)) {
  test(`導入記録のキーが「${name}」でも、rules/ludas の外のファイルを取り除かない（C1）`, () => {
    const { victim, project, key } = hostileProject(keyOf);
    const root = makePluginRoot();
    const r = plan(project, 'unity', root);
    assert.equal(r.code, 0, r.stdout + r.stderr);
    assert.equal(actionsOf(r)[key], undefined, '危険なキーが計画に載っている');
    assert.equal(r.json.requiresApproval, false);
    const a = apply(project, 'unity', root, ['--approve-removal']);
    assert.equal(a.code, 0, a.stdout + a.stderr);
    assert.equal(read(victim, 'victim.md'), 'secret\n', '外のファイルが消えた、または変わった');
  });
}

test('導入記録の危険なキーは、apply のあとの導入記録にも残らない', () => {
  const { project, key } = hostileProject(HOSTILE['../ を含む相対パス']);
  apply(project, 'unity', makePluginRoot(), ['--approve-removal']);
  assert.equal(readJson(project, MANIFEST).files[key], undefined);
});

// ---- I1: ファイルであるべき場所がディレクトリでも、コマンドが落ちない
test('導入記録のキーがディレクトリを指していても、plan は失敗せず、そのキーに触れない（I1）', () => {
  const root = makePluginRoot();
  const project = makeProject({
    files: {
      [MANIFEST]: JSON.stringify({ schemaVersion: 1, harnessVersion: '0.1.0', route: 'unity', files: { 'csharp/s.md': 'x' } }),
      [`${RULES}/csharp/s.md/inner.txt`]: 'dir',
    },
  });
  const r = plan(project, 'unreal', root);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.notEqual(actionsOf(r)['csharp/s.md'], 'remove');
});

test('ハーネスの rules の場所がディレクトリでも、plan は失敗せず keep-modified にする（I1）', () => {
  const root = makePluginRoot();
  const project = makeProject({ files: { [`${RULES}/common/a.md/inner.txt`]: 'dir' } });
  const r = plan(project, 'unity', root);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.equal(actionsOf(r)['common/a.md'], 'keep-modified');
});

// ---- I3・I4: settings.json
const SETTINGS = '.claude/settings.json';
const merge = (project) => runCli(['merge-deny', '--project', project]);

for (const [name, permissions] of Object.entries({ 文字列: 'x', 配列: ['a'], null: null })) {
  test(`permissions が ${name} のとき、merge-deny は何も書かず終了コード 1（I3）`, () => {
    const text = JSON.stringify({ permissions });
    const project = makeProject({ settings: text });
    assert.equal(merge(project).code, 1);
    assert.equal(read(project, SETTINGS), text);
  });
}

test('BOM つきの settings.json でも、merge-deny は成功し、他の設定を保つ（I4）', () => {
  const project = makeProject({ settings: `\uFEFF${JSON.stringify({ enabledPlugins: { a: true } })}` });
  const r = merge(project);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  const s = readJson(project, SETTINGS);
  assert.deepEqual(s.enabledPlugins, { a: true });
  assert.equal(s.permissions.deny.length, JSON.parse(readFileSync(join(PLUGIN_DIR, 'config', 'deny.json'), 'utf8')).deny.length);
});

test('BOM つきの正しい settings.json でも、check-anvil は不足と誤報しない（I4）', () => {
  const deny = JSON.parse(read('.', 'plugins/ludas-harness/config/deny.json')).deny;
  const project = makeProject({
    settings: `\uFEFF${JSON.stringify({ enabledPlugins: { 'anvil-harness@anvil-marketplace': true }, permissions: { deny } })}`,
    files: { '.specify/x': 'y' },
  });
  const r = runCli(['check-anvil', '--project', project]);
  assert.equal(r.json.ok, true, JSON.stringify(r.json));
});

test('settings.json が読めないときは、check-anvil が「読めない」を不足として示す（I4）', () => {
  const project = makeProject({ settings: '{ broken', files: { '.specify/x': 'y' } });
  const r = runCli(['check-anvil', '--project', project]);
  assert.equal(r.json.ok, false);
  assert.ok(r.json.missing.some((m) => m.includes('読めません')), JSON.stringify(r.json.missing));
});

// ---- I6（と I2 の一部）: 途中で失敗しても、書けた分は記録され、直して再実行すれば続きから入る
test('途中で失敗したとき、書けたファイルは導入記録に残り、error に完了した分が含まれる（I6）', () => {
  const root = makePluginRoot();
  const project = makeProject({ files: { [`${RULES}/csharp`]: 'ファイル' } }); // common は書けるが csharp で失敗する
  const r = apply(project, 'unity', root);
  assert.equal(r.code, 1);
  assert.deepEqual(r.json.completed.map((c) => c.path), ['common/a.md', 'common/b.md']);
  assert.deepEqual(Object.keys(readJson(project, MANIFEST).files).sort(), ['common/a.md', 'common/b.md']);
});

test('失敗の原因を直して再実行すると、書けていた分は noop になり、続きから入る（I2）', () => {
  const root = makePluginRoot();
  const project = makeProject({ files: { [`${RULES}/csharp`]: 'ファイル' } });
  apply(project, 'unity', root); // 失敗する
  rmSync(join(project, RULES, 'csharp'), { force: true });
  const r = apply(project, 'unity', root);
  assert.equal(r.code, 0, r.stdout + r.stderr);
  assert.deepEqual(actionsOf(r), { 'common/a.md': 'noop', 'common/b.md': 'noop', 'csharp/s.md': 'add', 'unity/u.md': 'add' });
});
