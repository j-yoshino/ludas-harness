import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { CLI, runCli, RULES, MANIFEST, makeProject, makePluginRoot, DEFAULT_RULES, listFiles, read, readJson, exists, plan, apply, actionsOf, cleanup } from './helpers.mjs';

after(cleanup);
const { hashContent } = await import(pathToFileURL(CLI).href);

const EXPECTED = {
  unity: ['common/a.md', 'common/b.md', 'csharp/s.md', 'unity/u.md'],
  unreal: ['common/a.md', 'common/b.md', 'cpp/c.md', 'unreal/r.md'],
  'custom-cpp': ['common/a.md', 'common/b.md', 'cpp/c.md'],
  'custom-rust': ['common/a.md', 'common/b.md', 'rust/r.md'],
  'server-go': ['common/a.md', 'common/b.md', 'go/g.md'],
  'server-csharp': ['common/a.md', 'common/b.md', 'csharp/s.md'],
  'server-cpp': ['common/a.md', 'common/b.md', 'cpp/c.md'],
  'server-rust': ['common/a.md', 'common/b.md', 'rust/r.md'],
};

for (const [route, paths] of Object.entries(EXPECTED)) {
  test(`${route}: plan は、そのルートの rules だけを add にする（FR-005、SC-002）`, () => {
    const root = makePluginRoot();
    const r = plan(makeProject(), route, root);
    assert.equal(r.code, 0);
    assert.equal(r.json.route, route);
    assert.equal(r.json.previousRoute, null);
    assert.deepEqual(r.json.actions.map((a) => a.path), paths);
    assert.ok(r.json.actions.every((a) => a.action === 'add'));
    assert.equal(r.json.requiresApproval, false);
  });

  test(`${route}: apply は、そのルートの rules だけを導入先に書く（SC-002）`, () => {
    const root = makePluginRoot();
    const project = makeProject();
    const r = apply(project, route, root);
    assert.equal(r.code, 0);
    const files = listFiles(`${project}/${RULES}`).filter((f) => f !== '.manifest.json');
    assert.deepEqual(files, paths);
    for (const p of paths) assert.equal(read(project, `${RULES}/${p}`), DEFAULT_RULES[p]);
  });
}

test('plan は何も書き込まない', () => {
  const project = makeProject();
  plan(project, 'unity', makePluginRoot());
  assert.equal(exists(project, '.claude'), false);
});

test('plan は、ルートごとの告知とエンジンのプラグインを返す（FR-003・FR-013）', () => {
  const root = makePluginRoot();
  const unity = plan(makeProject(), 'unity', root).json;
  assert.equal(unity.enginePlugin.name, 'unity@unity-agent-plugin');
  assert.deepEqual(unity.notices, []);
  const unreal = plan(makeProject(), 'unreal', root).json;
  assert.equal(unreal.enginePlugin.name, 'unreal-engine-skills-for-claude-code@claude-plugins-official');
  for (const id of ['custom-cpp', 'custom-rust']) {
    const j = plan(makeProject(), id, root).json;
    assert.equal(j.enginePlugin, null);
    assert.ok(j.notices.some((n) => n.includes('Vulkan')));
  }
});

test('ゲームサーバーのルートは、エンジンのプラグインも Vulkan の告知も返さない（FR-004）', () => {
  const root = makePluginRoot();
  for (const id of ['server-go', 'server-csharp', 'server-cpp', 'server-rust']) {
    const j = plan(makeProject(), id, root).json;
    assert.equal(j.enginePlugin, null, id);
    assert.deepEqual(j.notices, [], id);
  }
});

test('apply は導入記録に、形式の版・ハーネスの版・ルート・ファイルごとのハッシュを書く', () => {
  const root = makePluginRoot({ version: '0.9.1' });
  const project = makeProject();
  apply(project, 'unity', root);
  const m = readJson(project, MANIFEST);
  assert.equal(m.schemaVersion, 1);
  assert.equal(m.harnessVersion, '0.9.1');
  assert.equal(m.route, 'unity');
  assert.deepEqual(Object.keys(m.files).sort(), EXPECTED.unity);
  for (const p of EXPECTED.unity) assert.equal(m.files[p], hashContent(DEFAULT_RULES[p]));
});

test('同じ状態で apply を2回実行しても、2回目は何も書き換えない（FR-012、SC-004）', () => {
  const root = makePluginRoot();
  const project = makeProject();
  apply(project, 'unity', root);
  const before = Object.fromEntries(listFiles(`${project}/${RULES}`).map((f) => [f, read(project, `${RULES}/${f}`)]));
  const second = apply(project, 'unity', root);
  assert.equal(second.code, 0);
  assert.ok(second.json.actions.every((a) => a.action === 'noop'), JSON.stringify(second.json.actions));
  const after2 = Object.fromEntries(listFiles(`${project}/${RULES}`).map((f) => [f, read(project, `${RULES}/${f}`)]));
  assert.deepEqual(after2, before);
});

test('2回目の plan は、すべて noop で、承認は要らない', () => {
  const root = makePluginRoot();
  const project = makeProject();
  apply(project, 'unity', root);
  const r = plan(project, 'unity', root);
  assert.deepEqual(Object.values(actionsOf(r)), ['noop', 'noop', 'noop', 'noop']);
  assert.equal(r.json.requiresApproval, false);
  assert.equal(r.json.previousRoute, 'unity');
});

test('--route が不明、または省略されたときは、何も書かず終了コード 1（plan と apply）', () => {
  const root = makePluginRoot();
  for (const cmd of ['plan', 'apply']) {
    const project = makeProject();
    assert.equal(
      (cmd === 'plan' ? plan(project, 'godot', root) : apply(project, 'godot', root)).code,
      1,
    );
    assert.equal(exists(project, '.claude'), false);
  }
});

test('--route を省略したときも、何も書かず終了コード 1（エッジケース: ルート未選択）', () => {
  const root = makePluginRoot();
  for (const cmd of ['plan', 'apply']) {
    const project = makeProject();
    assert.equal(runCli([cmd, '--project', project], { pluginRoot: root }).code, 1);
    assert.equal(exists(project, '.claude'), false);
  }
});
