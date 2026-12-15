import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { join, dirname } from 'node:path';
import { readFileSync, mkdirSync, symlinkSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import {
  PLUGIN_DIR, makeProject, makePluginRoot, setTranslations, runCli, apply, plan, actionsOf, cleanup, listFiles, read, exists, write,
  CLI, readJson, RULES, MANIFEST, TRANS, TRANS_MANIFEST, DEFAULT_TRANSLATIONS,
} from './helpers.mjs';

after(cleanup);
const { hashContent } = await import(pathToFileURL(CLI).href);

const UNITY = ['common/a.md', 'common/b.md', 'csharp/s.md', 'unity/u.md'];
const withT = (extra = []) => ['--translations', ...extra];

const transActions = (r) => Object.fromEntries(r.json.translations.actions.map((a) => [a.path, a.action]));

// ---- US1: 希望したときだけ、ルートに合う訳を入れる ----

test('plan --translations: ルートに合う訳（common を含む）を、add として計画する。rules の計画は変わらない', () => {
  const root = makePluginRoot();
  const project = makeProject();
  const before = plan(project, 'unity', root);
  const r = runCli(['plan', '--project', project, '--route', 'unity', '--translations'], { pluginRoot: root });
  assert.equal(r.code, 0);
  assert.equal(r.json.translations.requested, true);
  assert.equal(r.json.translations.dir, TRANS);
  assert.deepEqual(Object.keys(transActions(r)).sort(), UNITY);
  assert.ok(Object.values(transActions(r)).every((a) => a === 'add'));
  assert.deepEqual(r.json.actions, before.json.actions);
  assert.equal(listFiles(project).length, 0, 'plan は何も書かない');
});

test('apply --translations: 訳を docs/ludas-rules-ja/ に、プラグインの訳と同じ内容で入れる（FR-001、FR-019）', () => {
  const root = makePluginRoot();
  const project = makeProject();
  const r = apply(project, 'unity', root, withT());
  assert.equal(r.code, 0);
  for (const k of UNITY) assert.equal(read(project, `${TRANS}/${k}`), DEFAULT_TRANSLATIONS[k]);
  const m = readJson(project, TRANS_MANIFEST);
  assert.equal(m.schemaVersion, 1);
  assert.equal(m.route, 'unity');
  assert.deepEqual(Object.keys(m.files), UNITY);
});

test('apply --translations: 訳は .claude/rules/ の下に入らず、rules の導入記録は訳の有無で変わらない（FR-002、FR-005）', () => {
  const root = makePluginRoot();
  const withTrans = makeProject();
  const without = makeProject();
  apply(withTrans, 'unity', root, withT());
  apply(without, 'unity', root);
  const under = listFiles(join(withTrans, '.claude')).filter((f) => !f.endsWith('.manifest.json'));
  assert.deepEqual(under, UNITY.map((k) => `rules/ludas/${k}`));
  assert.equal(read(withTrans, MANIFEST), read(without, MANIFEST));
});

test('--translations なしで、訳の記録もない: 出力に translations がなく、訳も docs/ も作らない（FR-003）', () => {
  const root = makePluginRoot();
  const project = makeProject();
  const r = apply(project, 'unity', root);
  assert.equal(r.code, 0);
  assert.equal('translations' in r.json, false);
  assert.equal(exists(project, 'docs'), false);
  assert.deepEqual(listFiles(project), [MANIFEST, ...UNITY.map((k) => `${RULES}/${k}`)].sort());
});

test('再実行: 変更していない訳が、記録と同じなら noop、プラグインの訳が新しければ update（FR-006）', () => {
  const root = makePluginRoot();
  const project = makeProject();
  apply(project, 'unity', root, withT());
  const again = runCli(['plan', '--project', project, '--route', 'unity', '--translations'], { pluginRoot: root });
  assert.ok(Object.values(transActions(again)).every((a) => a === 'noop'));
  setTranslations(root, { ...DEFAULT_TRANSLATIONS, 'common/a.md': '新しい訳\n' });
  const upd = runCli(['apply', '--project', project, '--route', 'unity', '--translations'], { pluginRoot: root });
  assert.equal(transActions(upd)['common/a.md'], 'update');
  assert.equal(read(project, `${TRANS}/common/a.md`), '新しい訳\n');
});

test('利用者が変えた訳は、更新でも上書きしない（FR-006）', () => {
  const root = makePluginRoot();
  const project = makeProject();
  apply(project, 'unity', root, withT());
  const recorded = readJson(project, TRANS_MANIFEST).files['common/a.md'];
  write(project, `${TRANS}/common/a.md`, '自分の直し\n');
  setTranslations(root, { ...DEFAULT_TRANSLATIONS, 'common/a.md': '新しい訳\n' });
  const r = apply(project, 'unity', root, withT());
  assert.equal(transActions(r)['common/a.md'], 'keep-modified');
  assert.equal(read(project, `${TRANS}/common/a.md`), '自分の直し\n');
  assert.equal(readJson(project, TRANS_MANIFEST).files['common/a.md'], recorded, '記録は元の指紋のまま');
});

test('check-translations: 訳の記録がなければ false、入れたあとは true。何も書かない', () => {
  const root = makePluginRoot();
  const project = makeProject();
  const none = runCli(['check-translations', '--project', project], { pluginRoot: root });
  assert.equal(none.code, 0);
  assert.deepEqual(none.json, { installed: false });
  assert.equal(listFiles(project).length, 0);
  apply(project, 'unity', root, withT());
  assert.deepEqual(runCli(['check-translations', '--project', project], { pluginRoot: root }).json, { installed: true });
});

test('同梱の本物の訳は、rules と 1 対 1 で、ルートごとに入る（実プラグインに --translations を使う）', () => {
  const project = makeProject();
  const r = runCli(['apply', '--project', project, '--route', 'unity', '--translations']);
  assert.equal(r.code, 0);
  const real = listFiles(join(PLUGIN_DIR, 'rules-ja'));
  for (const f of listFiles(join(project, TRANS)).filter((x) => x !== '.manifest.json')) {
    assert.ok(real.includes(f), f);
    assert.equal(readFileSync(join(project, TRANS, f), 'utf8'), readFileSync(join(PLUGIN_DIR, 'rules-ja', f), 'utf8'));
  }
  assert.ok(exists(project, `${TRANS}/common/coding-style.md`));
});

// ---- US2: 利用者のファイルを上書きしない ----

test('記録がないのに、同じ名前の利用者のファイルがある: 上書きしない（keep-modified）（FR-016）', () => {
  const root = makePluginRoot();
  const project = makeProject({ files: { [`${TRANS}/common/a.md`]: '利用者の訳\n' } });
  const r = apply(project, 'unity', root, withT());
  assert.equal(r.code, 0);
  assert.equal(transActions(r)['common/a.md'], 'keep-modified');
  assert.equal(read(project, `${TRANS}/common/a.md`), '利用者の訳\n');
  assert.equal('common/a.md' in readJson(project, TRANS_MANIFEST).files, false);
  assert.equal(read(project, `${TRANS}/common/b.md`), DEFAULT_TRANSLATIONS['common/b.md']);
});

test('訳の導入記録が壊れている: 記録なしとして扱い、同じ名前のファイルを上書きしない', () => {
  const root = makePluginRoot();
  const project = makeProject({ files: { [TRANS_MANIFEST]: '{ 壊れた', [`${TRANS}/common/a.md`]: '利用者の訳\n' } });
  assert.deepEqual(runCli(['check-translations', '--project', project], { pluginRoot: root }).json, { installed: false });
  const r = apply(project, 'unity', root, withT());
  assert.equal(r.code, 0);
  assert.equal(transActions(r)['common/a.md'], 'keep-modified');
  assert.equal(read(project, `${TRANS}/common/a.md`), '利用者の訳\n');
});

test('docs/ がない導入先でも、訳の置き場所と一緒に作る', () => {
  const root = makePluginRoot();
  const project = makeProject();
  assert.equal(exists(project, 'docs'), false);
  assert.equal(apply(project, 'unity', root, withT()).code, 0);
  assert.ok(exists(project, `${TRANS}/common/a.md`));
});

test('訳の置き場所が、ファイルで塞がれている: 止まって知らせ、その利用者のファイルは壊さず、書けた分を返す', () => {
  const root = makePluginRoot();
  const project = makeProject({ files: { docs: 'これはファイル\n' } });
  const r = apply(project, 'unity', root, withT());
  assert.equal(r.code, 1);
  assert.ok(r.json.error);
  assert.equal(read(project, 'docs'), 'これはファイル\n');
  assert.ok(r.json.completed.some((c) => c.path === 'common/a.md' && !c.translation), 'rules の分は書けている');
});

// ---- US3: 訳が要らなくなったとき・ルートを選び直したとき ----

const installed = (route = 'unity') => {
  const root = makePluginRoot();
  const project = makeProject();
  assert.equal(apply(project, route, root, withT()).code, 0);
  return { root, project };
};

test('ルートを選び直す: 前のルートだけの、変更していない訳は remove。承認がなければ何も取り除かない', () => {
  const { root, project } = installed('unity');
  const before = listFiles(project);
  const r = apply(project, 'unreal', root, withT());
  assert.equal(r.code, 2);
  assert.equal(r.json.requiresApproval, true);
  const t = transActions(r);
  assert.equal(t['csharp/s.md'], 'remove');
  assert.equal(t['unity/u.md'], 'remove');
  assert.equal(t['cpp/c.md'], 'add');
  assert.equal(t['unreal/r.md'], 'add');
  assert.deepEqual(listFiles(project), before, '承認がなければ、何も書かない');
});

test('ルートを選び直して承認した: 前のルートだけの訳を取り除き、新しい訳を入れ、記録が新しいルートになる', () => {
  const { root, project } = installed('unity');
  const r = apply(project, 'unreal', root, withT(['--approve-removal']));
  assert.equal(r.code, 0);
  assert.equal(exists(project, `${TRANS}/csharp/s.md`), false);
  assert.equal(exists(project, `${TRANS}/unity/u.md`), false);
  assert.equal(read(project, `${TRANS}/cpp/c.md`), DEFAULT_TRANSLATIONS['cpp/c.md']);
  assert.equal(readJson(project, TRANS_MANIFEST).route, 'unreal');
  assert.ok(Object.keys(readJson(project, TRANS_MANIFEST).files).every((k) => !k.startsWith('csharp/') && !k.startsWith('unity/')));
});

test('ルートを選び直しても、利用者が変えた訳は残す（keep-modified）', () => {
  const { root, project } = installed('unity');
  write(project, `${TRANS}/unity/u.md`, '自分の直し\n');
  const r = apply(project, 'unreal', root, withT(['--approve-removal']));
  assert.equal(r.code, 0);
  assert.equal(transActions(r)['unity/u.md'], 'keep-modified');
  assert.equal(read(project, `${TRANS}/unity/u.md`), '自分の直し\n');
  assert.equal('unity/u.md' in readJson(project, TRANS_MANIFEST).files, false);
});

test('rules の取り除きと訳の取り除きは、1 つの --approve-removal でまとめて承認する', () => {
  const { root, project } = installed('unity');
  const r = apply(project, 'unreal', root, withT());
  assert.equal(r.code, 2);
  assert.ok(r.json.actions.some((a) => a.action === 'remove'), 'rules の取り除きもある');
  assert.ok(r.json.translations.actions.some((a) => a.action === 'remove'), '訳の取り除きもある');
  assert.equal(apply(project, 'unreal', root, withT(['--approve-removal'])).code, 0);
  assert.equal(exists(project, `${RULES}/unity/u.md`), false);
  assert.equal(exists(project, `${TRANS}/unity/u.md`), false);
});

test('「訳は要らない」（--translations なし）: 変更していない訳を remove として計画し、承認がなければ何も取り除かない（FR-017）', () => {
  const { root, project } = installed('unity');
  const before = listFiles(project);
  const p = plan(project, 'unity', root);
  assert.equal(p.json.translations.requested, false);
  assert.ok(p.json.translations.actions.every((a) => a.action === 'remove'));
  assert.equal(p.json.requiresApproval, true);
  const r = apply(project, 'unity', root);
  assert.equal(r.code, 2);
  assert.deepEqual(listFiles(project), before);
});

test('「訳は要らない」を承認した: 訳が 0 件になり、訳の導入記録と空の置き場所を取り除く。docs/ と rules は残る', () => {
  const { root, project } = installed('unity');
  const r = apply(project, 'unity', root, ['--approve-removal']);
  assert.equal(r.code, 0);
  assert.equal(exists(project, TRANS), false);
  assert.equal(exists(project, 'docs'), true);
  assert.deepEqual(runCli(['check-translations', '--project', project], { pluginRoot: root }).json, { installed: false });
  for (const k of UNITY) assert.ok(exists(project, `${RULES}/${k}`));
});

test('「訳は要らない」でも、利用者が変えた訳が残るときは、置き場所と、その訳を残す', () => {
  const { root, project } = installed('unity');
  write(project, `${TRANS}/common/a.md`, '自分の直し\n');
  write(project, `${TRANS}/メモ.txt`, '自分のメモ\n');
  const r = apply(project, 'unity', root, ['--approve-removal']);
  assert.equal(r.code, 0);
  assert.equal(read(project, `${TRANS}/common/a.md`), '自分の直し\n');
  assert.equal(read(project, `${TRANS}/メモ.txt`), '自分のメモ\n');
  assert.equal(exists(project, `${TRANS}/common/b.md`), false);
  assert.equal(exists(project, TRANS_MANIFEST), false);
});

test('訳の途中の失敗でも、書けた訳は記録に残り、再実行で続きから入る', () => {
  const root = makePluginRoot();
  const project = makeProject();
  write(project, `${TRANS}/csharp`, 'ディレクトリの場所にファイルがある\n');
  const r = apply(project, 'unity', root, withT());
  assert.equal(r.code, 1);
  assert.ok(r.json.completed.some((c) => c.translation && c.path === 'common/a.md'));
  assert.ok('common/a.md' in readJson(project, TRANS_MANIFEST).files);
});

// ---- Convergence: SC-001（8 ルート）、SC-003、FR-009 ----

import { loadRoutes } from '../plugins/ludas-harness/scripts/ludas-rules.mjs';

test('実プラグインの 8 ルートすべてで、入った訳の数が rules の数と同じで、訳は .claude/rules/ の下にない（SC-001、SC-003）', () => {
  const routes = loadRoutes();
  assert.equal(routes.length, 8);
  for (const r of routes) {
    const project = makeProject();
    assert.equal(runCli(['apply', '--project', project, '--route', r.id, '--translations']).code, 0, r.id);
    const rules = listFiles(join(project, RULES)).filter((f) => f !== '.manifest.json');
    const trans = listFiles(join(project, TRANS)).filter((f) => f !== '.manifest.json');
    assert.ok(rules.length > 0, r.id);
    assert.deepEqual(trans, rules, r.id);
    assert.ok(listFiles(join(project, '.claude')).every((f) => f.startsWith('rules/ludas/')), r.id);
  }
});

test('導入した訳の 1 行目は、対応する英語の rules を示し、2 行目は「英語の rules が正」の注記である（FR-009）', () => {
  const project = makeProject();
  assert.equal(runCli(['apply', '--project', project, '--route', 'unreal', '--translations']).code, 0);
  const files = listFiles(join(project, TRANS)).filter((f) => f !== '.manifest.json');
  assert.ok(files.length > 0);
  for (const f of files) {
    const lines = read(project, `${TRANS}/${f}`).replace(/^\uFEFF/, '').split(/\r?\n/);
    assert.ok(lines[0].startsWith(`<!-- source: rules/${f} ·`), f);
    assert.ok(lines[1].includes('英語の rules が正'), f);
  }
});

// ---- レビュー指摘: 途中で止まったあとの再実行、リンクで外へ出ない ----

test('書いた直後、導入記録の前に止まった訳（内容がプラグインの訳と同じで、記録がない）は、変更済みにせず、再実行で記録に載る', () => {
  const root = makePluginRoot();
  const project = makeProject({ files: { [`${TRANS}/common/a.md`]: DEFAULT_TRANSLATIONS['common/a.md'] } });
  const r = apply(project, 'unity', root, withT());
  assert.equal(r.code, 0);
  assert.equal(transActions(r)['common/a.md'], 'noop');
  assert.ok('common/a.md' in readJson(project, TRANS_MANIFEST).files);
  setTranslations(root, { ...DEFAULT_TRANSLATIONS, 'common/a.md': '新しい訳\n' });
  assert.equal(transActions(apply(project, 'unity', root, withT()))['common/a.md'], 'update');
});

test('更新を書いた直後に止まった訳（記録は古い指紋で、内容は新しい訳）も、変更済みにせず、記録に載せ直す', () => {
  const root = makePluginRoot();
  const project = makeProject();
  apply(project, 'unity', root, withT());
  setTranslations(root, { ...DEFAULT_TRANSLATIONS, 'common/a.md': '新しい訳\n' });
  write(project, `${TRANS}/common/a.md`, '新しい訳\n'); // 書けたが、記録は古いまま
  const r = apply(project, 'unity', root, withT());
  assert.equal(transActions(r)['common/a.md'], 'noop');
  assert.equal(readJson(project, TRANS_MANIFEST).files['common/a.md'], hashContent('新しい訳\n'));
});

const link = (target, path) => {
  mkdirSync(dirname(path), { recursive: true });
  symlinkSync(target, path, 'junction');
};

test('docs/ludas-rules-ja がプロジェクトの外を指すリンクのとき、止めて知らせ、外には何も書かず、rules も書かない', () => {
  const root = makePluginRoot();
  const project = makeProject();
  const outside = makeProject({ files: { 'keep.txt': '外のファイル\n' } });
  link(outside, join(project, 'docs', 'ludas-rules-ja'));
  const r = apply(project, 'unity', root, withT());
  assert.equal(r.code, 1);
  assert.match(r.json.error, /外/);
  assert.deepEqual(listFiles(outside), ['keep.txt']);
  assert.equal(exists(project, RULES), false);
});

test('docs/ がプロジェクトの外を指すリンクのときも、止める。取り除きでも、外のファイルを消さない', () => {
  const root = makePluginRoot();
  const project = makeProject();
  const outside = makeProject({ files: { 'ludas-rules-ja/common/a.md': DEFAULT_TRANSLATIONS['common/a.md'] } });
  link(outside, join(project, 'docs'));
  write(outside, 'ludas-rules-ja/.manifest.json', JSON.stringify({ schemaVersion: 1, harnessVersion: '0', route: 'unity', files: { 'common/a.md': hashContent(DEFAULT_TRANSLATIONS['common/a.md']) } }));
  const r = apply(project, 'unity', root, ['--approve-removal']);
  assert.equal(r.code, 1);
  assert.ok(listFiles(outside).includes('ludas-rules-ja/common/a.md'));
});

test('.claude/rules/ludas がプロジェクトの外を指すリンクのときも、止める（rules）', () => {
  const root = makePluginRoot();
  const project = makeProject();
  const outside = makeProject();
  link(outside, join(project, '.claude', 'rules', 'ludas'));
  const r = apply(project, 'unity', root);
  assert.equal(r.code, 1);
  assert.equal(listFiles(outside).length, 0);
});
