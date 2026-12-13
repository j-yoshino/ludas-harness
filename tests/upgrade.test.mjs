import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, unlinkSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CLI, PLUGIN_DIR, RULES, MANIFEST, makeProject, makePluginRoot, write, read, readJson, listFiles, plan, apply, actionsOf, cleanup } from './helpers.mjs';
import { DELETED_FILES, ROUTE_FILES } from './okf-helpers.mjs';

after(cleanup);
const { hashContent } = await import(pathToFileURL(CLI).href);

// 旧い版（0.2.1。ECC 由来の rules が入っている）で導入した対象プロジェクトに、新しい版（本物のプラグイン）で再実行する
// （機能 003 の US4、spec FR-013、SC-005）。旧い版の rules は、旧いファイルの名前と導入記録のハッシュだけが意味を持つので、
// 中身はダミーの文にする（FR-017。ECC から取った文は、リポジトリに置かない）。
const ROUTE = 'unity';
const NEW_FILES = ROUTE_FILES[ROUTE];
const OLD_ONLY = DELETED_FILES.filter((f) => /^(common|csharp)\//.test(f)); // unity ルートに入っていた、削除対象
const OLD = Object.fromEntries([...NEW_FILES, ...OLD_ONLY].map((f) => [f, `# dummy old ${f}\n`]));
const real = (f) => readFileSync(join(PLUGIN_DIR, 'rules', f), 'utf8');

function oldInstall() {
  const project = makeProject();
  assert.equal(apply(project, ROUTE, makePluginRoot({ rules: OLD, version: '0.2.1' })).code, 0);
  return project;
}

test('旧い版の導入先: 変更していない削除対象は remove になり、確認が必要になる（FR-013、SC-005）', () => {
  const r = plan(oldInstall(), ROUTE);
  const a = actionsOf(r);
  for (const f of OLD_ONLY) assert.equal(a[f], 'remove', f);
  assert.equal(r.json.requiresApproval, true);
});

test('旧い版の導入先: 変更していない coding-style.md と要約は update になり、新しいファイルは add になる', () => {
  const a = actionsOf(plan(oldInstall(), ROUTE));
  for (const f of NEW_FILES) assert.equal(a[f], 'update', f);
});

test('変更した削除対象は keep-modified、変更した coding-style.md も keep-modified になる（FR-013）', () => {
  const project = oldInstall();
  write(project, `${RULES}/common/security.md`, '# 利用者が手を入れた\n');
  write(project, `${RULES}/csharp/coding-style.md`, '# 利用者が手を入れた coding-style\n');
  const a = actionsOf(plan(project, ROUTE));
  assert.equal(a['common/security.md'], 'keep-modified');
  assert.equal(a['csharp/coding-style.md'], 'keep-modified');
  assert.equal(a['common/testing.md'], 'remove');
});

test('確認を断ると（承認なしの apply）、終了コード 2 で、何も書き換わらない（FR-013、SC-005）', () => {
  const project = oldInstall();
  const before = { files: listFiles(join(project, RULES)), manifest: read(project, MANIFEST), body: read(project, `${RULES}/common/coding-style.md`) };
  const r = apply(project, ROUTE);
  assert.equal(r.code, 2);
  assert.equal(r.json.applied, false);
  assert.deepEqual(listFiles(join(project, RULES)), before.files);
  assert.equal(read(project, MANIFEST), before.manifest);
  assert.equal(read(project, `${RULES}/common/coding-style.md`), before.body);
});

test('承認つきの apply: 変更していない削除対象だけが消え、変更したファイルは残り、記録が新しくなる（FR-013）', () => {
  const project = oldInstall();
  write(project, `${RULES}/common/security.md`, '# 利用者が手を入れた\n');
  const r = apply(project, ROUTE, undefined, ['--approve-removal']);
  assert.equal(r.code, 0);
  const left = listFiles(join(project, RULES)).filter((f) => f !== '.manifest.json').sort();
  assert.deepEqual(left, [...NEW_FILES, 'common/security.md'].sort());
  assert.equal(read(project, `${RULES}/common/security.md`), '# 利用者が手を入れた\n');
  for (const f of NEW_FILES) assert.equal(read(project, `${RULES}/${f}`).replace(/\r\n/g, '\n'), real(f).replace(/\r\n/g, '\n'), f);
  const m = readJson(project, MANIFEST);
  assert.equal(m.route, ROUTE);
  assert.equal(m.harnessVersion, readJson(PLUGIN_DIR, '.claude-plugin/plugin.json').version);
  for (const f of NEW_FILES) assert.equal(m.files[f], hashContent(real(f)), f);
  assert.equal(m.files['common/testing.md'], undefined);
});

test('導入記録のない導入先は、記録にないファイルに触らない（FR-013）', () => {
  const project = makeProject({ files: { [`${RULES}/common/testing.md`]: '# 利用者のファイル\n', [`${RULES}/common/security.md`]: '# 利用者のファイル 2\n' } });
  const r = apply(project, ROUTE);
  assert.equal(r.code, 0);
  assert.equal(read(project, `${RULES}/common/testing.md`), '# 利用者のファイル\n');
  assert.equal(read(project, `${RULES}/common/security.md`), '# 利用者のファイル 2\n');
});

test('途中で止まった状態（一部の削除が済んでいる）から再実行すると、続きから適用される（FR-013）', () => {
  const project = oldInstall();
  // 途中で止まった状態を作る: 削除対象の 1 ファイルが、すでに消えていて、導入記録からも外れている（記録はファイルごとに更新される）
  unlinkSync(join(project, RULES, 'common/git-workflow.md'));
  const m = readJson(project, MANIFEST);
  delete m.files['common/git-workflow.md'];
  write(project, MANIFEST, JSON.stringify(m, null, 2));
  const r = apply(project, ROUTE, undefined, ['--approve-removal']);
  assert.equal(r.code, 0);
  const left = listFiles(join(project, RULES)).filter((f) => f !== '.manifest.json').sort();
  assert.deepEqual(left, [...NEW_FILES].sort());
});

test('更新したあとの再実行は、何も書き換えない', () => {
  const project = oldInstall();
  apply(project, ROUTE, undefined, ['--approve-removal']);
  const second = apply(project, ROUTE);
  assert.equal(second.code, 0);
  assert.ok(second.json.actions.every((a) => a.action === 'noop'), JSON.stringify(second.json.actions));
});
