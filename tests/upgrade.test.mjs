import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { RULES, MANIFEST, makeProject, makePluginRoot, write, read, readJson, plan, apply, actionsOf, cleanup } from './helpers.mjs';

after(cleanup);

// 旧い版（0.1.0）で導入した対象プロジェクトに、新しい版（0.2.0）で再実行する（機能 002 の US4、SC-005）。
// 既存の plan/apply の仕組みを固定する回帰テストなので、最初から通る。
const OLD = {
  'common/a.md': '# common a\n',
  'common/b.md': '# common b\n',
  'csharp/s.md': '# csharp s\n\n## References\n\nSee skill: `x` for more.\n',
};
const NEW = {
  'common/a.md': '# common a\n',
  'common/b.md': '# common b（ハーネス側が更新）\n',
  'csharp/s.md': '# csharp s\n',
  'csharp/ms.md': '# ms identifier names\n',
  'unity/u.md': '# unity style\n',
};

function oldInstall() {
  const oldRoot = makePluginRoot({ rules: OLD, version: '0.1.0' });
  const project = makeProject();
  assert.equal(apply(project, 'unity', oldRoot).code, 0);
  return { project, newRoot: makePluginRoot({ rules: NEW, version: '0.2.0' }) };
}

test('新しい rules は add され、除去した行を持つ未変更のファイルは update される', () => {
  const { project, newRoot } = oldInstall();
  const r = plan(project, 'unity', newRoot);
  assert.equal(actionsOf(r)['csharp/ms.md'], 'add');
  assert.equal(actionsOf(r)['unity/u.md'], 'add');
  assert.equal(actionsOf(r)['csharp/s.md'], 'update');
  assert.equal(actionsOf(r)['common/a.md'], 'noop');
  assert.equal(r.json.requiresApproval, false);
});

test('導入先で変更した rules は、ハーネス側が更新されていても、変更も削除もされない（SC-005）', () => {
  const { project, newRoot } = oldInstall();
  write(project, `${RULES}/common/b.md`, '# 手直しした b\n');
  const r = plan(project, 'unity', newRoot);
  assert.equal(actionsOf(r)['common/b.md'], 'keep-modified');
  assert.equal(apply(project, 'unity', newRoot).code, 0);
  assert.equal(read(project, `${RULES}/common/b.md`), '# 手直しした b\n');
});

test('apply のあと、新しい rules が入り、ECC のスキル参照は消え、導入記録の版が新しくなる', () => {
  const { project, newRoot } = oldInstall();
  apply(project, 'unity', newRoot);
  assert.equal(read(project, `${RULES}/csharp/ms.md`), NEW['csharp/ms.md']);
  assert.equal(read(project, `${RULES}/unity/u.md`), NEW['unity/u.md']);
  assert.doesNotMatch(read(project, `${RULES}/csharp/s.md`), /See skill/);
  const m = readJson(project, MANIFEST);
  assert.equal(m.harnessVersion, '0.2.0');
  assert.equal(m.route, 'unity');
});

test('再実行を、もう一度行っても、何も書き換わらない（FR-012）', () => {
  const { project, newRoot } = oldInstall();
  apply(project, 'unity', newRoot);
  const second = apply(project, 'unity', newRoot);
  assert.ok(second.json.actions.every((a) => a.action === 'noop'), JSON.stringify(second.json.actions));
});
