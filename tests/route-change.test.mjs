import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { RULES, MANIFEST, makeProject, makePluginRoot, DEFAULT_RULES, write, read, readJson, exists, plan, apply, actionsOf, cleanup } from './helpers.mjs';

after(cleanup);

function installed(route) {
  const root = makePluginRoot();
  const project = makeProject();
  assert.equal(apply(project, route, root).code, 0);
  return { root, project };
}

test('ルートを選び直すと、前のルートだけの未変更ファイルが remove になり、承認が要る（FR-016）', () => {
  const { root, project } = installed('unity');
  const r = plan(project, 'unreal', root);
  assert.equal(r.json.previousRoute, 'unity');
  assert.deepEqual(actionsOf(r), {
    'common/a.md': 'noop',
    'common/b.md': 'noop',
    'cpp/c.md': 'add',
    'csharp/s.md': 'remove',
    'unity/u.md': 'remove',
    'unreal/r.md': 'add',
  });
  assert.equal(r.json.requiresApproval, true);
});

test('承認なしの apply は、何も書かず終了コード 2（確認で断られた場合: FR-016）', () => {
  const { root, project } = installed('unity');
  const r = apply(project, 'unreal', root);
  assert.equal(r.code, 2);
  assert.equal(exists(project, `${RULES}/csharp/s.md`), true);
  assert.equal(exists(project, `${RULES}/cpp/c.md`), false);
  assert.equal(readJson(project, MANIFEST).route, 'unity');
});

test('承認ありの apply は、前のルートの未変更ファイルを取り除き、新しいルートの rules に置き換える', () => {
  const { root, project } = installed('unity');
  const r = apply(project, 'unreal', root, ['--approve-removal']);
  assert.equal(r.code, 0);
  assert.equal(exists(project, `${RULES}/csharp/s.md`), false);
  assert.equal(exists(project, `${RULES}/csharp`), false, '空になったディレクトリも消える');
  assert.equal(read(project, `${RULES}/cpp/c.md`), DEFAULT_RULES['cpp/c.md']);
  const m = readJson(project, MANIFEST);
  assert.equal(m.route, 'unreal');
  assert.deepEqual(Object.keys(m.files).sort(), ['common/a.md', 'common/b.md', 'cpp/c.md', 'unreal/r.md']);
  assert.equal(exists(project, `${RULES}/unity`), false, '空になった unity のディレクトリも消える');
});

test('前後のルートに共通する common の rules は、取り除かれない（CHK007）', () => {
  const { root, project } = installed('unity');
  apply(project, 'unreal', root, ['--approve-removal']);
  assert.equal(exists(project, `${RULES}/common/a.md`), true);
  assert.equal(exists(project, `${RULES}/common/b.md`), true);
});

test('ハーネスにない、利用者が足したファイルは、取り除かれず、計画にも出ない（CHK004）', () => {
  const { root, project } = installed('unity');
  write(project, `${RULES}/csharp/mine.md`, '# mine\n');
  const r = plan(project, 'unreal', root);
  assert.equal(actionsOf(r)['csharp/mine.md'], undefined);
  apply(project, 'unreal', root, ['--approve-removal']);
  assert.equal(read(project, `${RULES}/csharp/mine.md`), '# mine\n');
});

test('同じルートで再実行するとき、取り除くものがなければ承認は要らない', () => {
  const { root, project } = installed('unity');
  const r = plan(project, 'unity', root);
  assert.equal(r.json.requiresApproval, false);
  assert.equal(apply(project, 'unity', root).code, 0);
});

test('Unity から自作ゲーム（C++）へ、Rust から Unity へも、同じ規則で置き換わる', () => {
  const { root, project } = installed('custom-rust');
  const r = plan(project, 'unity', root);
  assert.deepEqual(actionsOf(r), {
    'common/a.md': 'noop',
    'common/b.md': 'noop',
    'csharp/s.md': 'add',
    'rust/r.md': 'remove',
    'unity/u.md': 'add',
  });
});

// ---- 前のルートのエンジンのプラグイン（FR-003: 取り除かず、残っていることを知らせる）
test('Unity から Unreal へ選び直すと、previousEnginePlugin は Unity のプラグインになる（FR-003）', () => {
  const { root, project } = installed('unity');
  const r = plan(project, 'unreal', root);
  assert.equal(r.json.previousEnginePlugin.name, 'unity@unity-agent-plugin');
  assert.equal(r.json.enginePlugin.name, 'unreal-engine-skills-for-claude-code@claude-plugins-official');
});

test('Unreal から自作ゲームへ選び直すと、previousEnginePlugin は Unreal のプラグインで、enginePlugin は null', () => {
  const { root, project } = installed('unreal');
  const r = plan(project, 'custom-cpp', root);
  assert.equal(r.json.previousEnginePlugin.name, 'unreal-engine-skills-for-claude-code@claude-plugins-official');
  assert.equal(r.json.enginePlugin, null);
});

test('同じルートの再実行では、previousEnginePlugin は null', () => {
  const { root, project } = installed('unity');
  assert.equal(plan(project, 'unity', root).json.previousEnginePlugin, null);
});

test('前のルートがエンジンのプラグインを持たない（自作ゲーム）ときは、previousEnginePlugin は null', () => {
  const { root, project } = installed('custom-rust');
  assert.equal(plan(project, 'unity', root).json.previousEnginePlugin, null);
});

test('前のルートがない（初めての導入）ときは、previousEnginePlugin は null', () => {
  assert.equal(plan(makeProject(), 'unity', makePluginRoot()).json.previousEnginePlugin, null);
});

// ---- 種別をまたぐ選び直し（機能 002: ゲームサーバーのルート）
test('server-csharp から server-go へ選び直すと、共通は残り、C# の rules は取り除かれ、Go の rules が入る', () => {
  const { root, project } = installed('server-csharp');
  const r = plan(project, 'server-go', root);
  assert.deepEqual(actionsOf(r), {
    'common/a.md': 'noop',
    'common/b.md': 'noop',
    'csharp/s.md': 'remove',
    'go/g.md': 'add',
  });
  assert.equal(r.json.requiresApproval, true);
  assert.equal(r.json.previousEnginePlugin, null);
});

test('自作ゲーム（C++）からゲームサーバー（C++）へは、rules のセットが同じなので、すべて noop で、承認は要らない', () => {
  const { root, project } = installed('custom-cpp');
  const r = plan(project, 'server-cpp', root);
  assert.deepEqual(Object.values(actionsOf(r)), ['noop', 'noop', 'noop']);
  assert.equal(r.json.requiresApproval, false);
  assert.equal(r.json.previousRoute, 'custom-cpp');
});

test('server-rust から server-go へ、Rust の rules が取り除かれ、Go の rules が入る', () => {
  const { root, project } = installed('server-rust');
  const r = plan(project, 'server-go', root);
  assert.equal(actionsOf(r)['rust/r.md'], 'remove');
  assert.equal(actionsOf(r)['go/g.md'], 'add');
});
