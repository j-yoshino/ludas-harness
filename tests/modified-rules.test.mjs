import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { pathToFileURL } from 'node:url';
import { CLI, RULES, MANIFEST, makeProject, makePluginRoot, setRules, DEFAULT_RULES, write, read, readJson, exists, plan, apply, actionsOf, cleanup } from './helpers.mjs';

after(cleanup);
const { hashContent } = await import(pathToFileURL(CLI).href);

function installed(route = 'unity') {
  const root = makePluginRoot();
  const project = makeProject();
  assert.equal(apply(project, route, root).code, 0);
  return { root, project };
}

test('導入先で変更した rules は、再実行しても変更されず、keep-modified になる（FR-017、SC-007）', () => {
  const { root, project } = installed();
  write(project, `${RULES}/common/a.md`, '# 手直しした\n');
  const r = plan(project, 'unity', root);
  assert.equal(actionsOf(r)['common/a.md'], 'keep-modified');
  assert.equal(actionsOf(r)['common/b.md'], 'noop');
  assert.equal(apply(project, 'unity', root).code, 0);
  assert.equal(read(project, `${RULES}/common/a.md`), '# 手直しした\n');
});

test('変更済みのファイルの記録は、元のハッシュのまま残り、次回も変更済みと判定される', () => {
  const { root, project } = installed();
  write(project, `${RULES}/common/a.md`, '# 手直しした\n');
  apply(project, 'unity', root);
  assert.equal(readJson(project, MANIFEST).files['common/a.md'], hashContent(DEFAULT_RULES['common/a.md']));
  assert.equal(actionsOf(plan(project, 'unity', root))['common/a.md'], 'keep-modified');
});

test('ハーネス側も同じファイルを変えても、導入先で変更済みなら上書きしない', () => {
  const { root, project } = installed();
  write(project, `${RULES}/common/a.md`, '# 手直しした\n');
  setRules(root, { ...DEFAULT_RULES, 'common/a.md': '# ハーネスの新版\n' });
  apply(project, 'unity', root);
  assert.equal(read(project, `${RULES}/common/a.md`), '# 手直しした\n');
});

test('導入先で変更されていないファイルは、ハーネス側の新しい内容へ update される（FR-017）', () => {
  const { root, project } = installed();
  setRules(root, { ...DEFAULT_RULES, 'common/b.md': '# b の新版\n' });
  const r = plan(project, 'unity', root);
  assert.equal(actionsOf(r)['common/b.md'], 'update');
  apply(project, 'unity', root);
  assert.equal(read(project, `${RULES}/common/b.md`), '# b の新版\n');
  assert.equal(readJson(project, MANIFEST).files['common/b.md'], hashContent('# b の新版\n'));
});

test('ルートを選び直しても、前のルートで変更したファイルは取り除かれず、残る（FR-017）', () => {
  const { root, project } = installed('unity');
  write(project, `${RULES}/csharp/s.md`, '# 手直しした s\n');
  write(project, `${RULES}/unity/u.md`, '# 手直しした u\n');
  const r = plan(project, 'unreal', root);
  assert.equal(actionsOf(r)['csharp/s.md'], 'keep-modified');
  assert.equal(actionsOf(r)['unity/u.md'], 'keep-modified');
  assert.equal(r.json.requiresApproval, false, '前のルートの rules は、どちらも変更済みなので、取り除くものがなく、承認は要らない');
  assert.equal(apply(project, 'unreal', root).code, 0);
  assert.equal(read(project, `${RULES}/csharp/s.md`), '# 手直しした s\n');
  assert.equal(readJson(project, MANIFEST).files['csharp/s.md'], undefined, '新しいルートの対象ではないので記録から外れる');
});

test('導入記録がないとき、同じパスに既にあるファイルは変更済みとして扱い、上書きしない', () => {
  const root = makePluginRoot();
  const project = makeProject({ files: { [`${RULES}/common/a.md`]: '# もとからあった\n' } });
  const r = plan(project, 'unity', root);
  assert.equal(actionsOf(r)['common/a.md'], 'keep-modified');
  assert.equal(actionsOf(r)['common/b.md'], 'add');
  apply(project, 'unity', root);
  assert.equal(read(project, `${RULES}/common/a.md`), '# もとからあった\n');
  assert.equal(readJson(project, MANIFEST).files['common/a.md'], undefined, '判定できないファイルは記録しない');
});

test('導入記録が壊れているときも、既にあるファイルは守られる', () => {
  const root = makePluginRoot();
  const project = makeProject({
    files: { [MANIFEST]: '{ broken', [`${RULES}/common/a.md`]: '# 既存\n' },
  });
  assert.equal(actionsOf(plan(project, 'unity', root))['common/a.md'], 'keep-modified');
});

test('導入記録の形式の版が知らない新しいものでも、既にあるファイルは守られる', () => {
  const root = makePluginRoot();
  const project = makeProject({
    files: {
      [MANIFEST]: JSON.stringify({ schemaVersion: 2, route: 'unity', files: { 'common/a.md': 'x' } }),
      [`${RULES}/common/a.md`]: '# 既存\n',
    },
  });
  assert.equal(actionsOf(plan(project, 'unity', root))['common/a.md'], 'keep-modified');
});

test('導入記録にそのファイルの記録がなければ、既にあるファイルは守られる', () => {
  const { root, project } = installed();
  write(project, `${RULES}/common/c-extra.md`, '# 利用者のもの\n');
  setRules(root, { ...DEFAULT_RULES, 'common/c-extra.md': '# ハーネスが後から足した\n' });
  const r = plan(project, 'unity', root);
  assert.equal(actionsOf(r)['common/c-extra.md'], 'keep-modified');
});

test('改行が CRLF に変わっただけのファイルは、変更済みとみなさない', () => {
  const { root, project } = installed();
  write(project, `${RULES}/common/a.md`, DEFAULT_RULES['common/a.md'].replace(/\n/g, '\r\n'));
  assert.equal(actionsOf(plan(project, 'unity', root))['common/a.md'], 'noop');
});

test('空白・末尾の改行・BOM だけの違いは、変更済みとみなす（FR-017）', () => {
  for (const edited of ['# common a \n', '# common a', '﻿# common a\n']) {
    const { root, project } = installed();
    write(project, `${RULES}/common/a.md`, edited);
    assert.equal(actionsOf(plan(project, 'unity', root))['common/a.md'], 'keep-modified', JSON.stringify(edited));
  }
});

test('変更済みのファイルがあっても、apply は成功し、keep-modified を結果に含める', () => {
  const { root, project } = installed();
  write(project, `${RULES}/common/a.md`, '# 手直しした\n');
  const r = apply(project, 'unity', root);
  assert.equal(r.code, 0);
  assert.equal(r.json.actions.find((a) => a.path === 'common/a.md').action, 'keep-modified');
  assert.equal(exists(project, `${RULES}/common/b.md`), true);
});
