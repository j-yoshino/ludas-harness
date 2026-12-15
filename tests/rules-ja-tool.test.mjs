import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CLI, ROOT, makeProject, write, read, cleanup } from './helpers.mjs';

after(cleanup);
const { hashContent } = await import(pathToFileURL(CLI).href);
const TOOL = join(ROOT, 'tools', 'rules-ja.mjs');

// 一時ディレクトリに、小さな rules と訳を作り、`--root` で、ツールに検査させる
function repo({ english = '# a\n本文\n', ja = 'fresh' } = {}) {
  const root = makeProject();
  write(root, 'plugins/ludas-harness/rules/common/a.md', english);
  if (ja !== null) {
    const hash = ja === 'fresh' ? hashContent(english) : 'f'.repeat(64);
    write(root, 'plugins/ludas-harness/rules-ja/common/a.md', `<!-- source: rules/common/a.md · source-sha256: ${hash} -->\n> 英語の rules が正で、これは参考訳です。\n\n# a（訳）\n本文（訳）\n`);
  }
  return root;
}
const run = (args, root) => spawnSync(process.execPath, [TOOL, ...args, '--root', root], { encoding: 'utf8' });

test('check: すべて最新なら、終了コード 0', () => {
  const r = run(['check'], repo());
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.match(r.stdout, /最新/);
});

test('check: 訳がないファイルがあれば、終了コード 1 で、そのパスを示す', () => {
  const r = run(['check'], repo({ ja: null }));
  assert.equal(r.status, 1);
  assert.match(r.stdout, /common\/a\.md/);
  assert.match(r.stdout, /ない|欠け/);
});

test('check: 訳が古ければ、終了コード 1 で、期待する1行目を示す', () => {
  const root = repo({ ja: 'stale' });
  const r = run(['check'], root);
  assert.equal(r.status, 1);
  assert.ok(r.stdout.includes(`source-sha256: ${hashContent('# a\n本文\n')}`), r.stdout);
});

test('check: 対応する英語版がない訳があれば、終了コード 1', () => {
  const root = repo();
  write(root, 'plugins/ludas-harness/rules-ja/common/orphan.md', '<!-- source: rules/common/orphan.md · source-sha256: x -->\n');
  assert.equal(run(['check'], root).status, 1);
});

test('check: rules/ 直下の index.md（OKF のバンドルルート）は、訳がなくても、対象外である（機能 003 の FR-014）', () => {
  const root = repo();
  write(root, 'plugins/ludas-harness/rules/index.md', '---\nokf_version: "0.3"\n---\n# index\n');
  const r = run(['check'], root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('check: サブディレクトリの index.md は、対象外にしない（rules/ 直下だけが対象外）', () => {
  const root = repo();
  write(root, 'plugins/ludas-harness/rules/common/index.md', '# not the bundle root\n');
  const r = run(['check'], root);
  assert.equal(r.status, 1);
  assert.match(r.stdout, /common\/index\.md/);
});

test('check: 訳の先頭に BOM があっても、ハッシュが合っていれば、最新と報告する（stamp は BOM を保つので、check も受け入れる）', () => {
  const root = repo();
  const english = '# a\n本文\n';
  write(root, 'plugins/ludas-harness/rules-ja/common/a.md', `\uFEFF<!-- source: rules/common/a.md · source-sha256: ${hashContent(english)} -->\n> 英語の rules が正で、これは参考訳です。\n\n# a（訳）\n`);
  const r = run(['check'], root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
});

test('stamp: 1行目のハッシュだけを書き換え、本文は変えない。その後、check が通る', () => {
  const root = repo({ ja: 'stale' });
  const before = read(root, 'plugins/ludas-harness/rules-ja/common/a.md').split('\n').slice(1).join('\n');
  const r = run(['stamp', 'common/a.md'], root);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const after2 = read(root, 'plugins/ludas-harness/rules-ja/common/a.md');
  assert.equal(after2.split('\n').slice(1).join('\n'), before, '本文が変わった');
  assert.equal(after2.split('\n')[0], `<!-- source: rules/common/a.md · source-sha256: ${hashContent('# a\n本文\n')} -->`);
  assert.equal(run(['check'], root).status, 0);
});

test('stamp: 英語版の改行が CRLF でも、同じハッシュになる', () => {
  const root = repo({ english: '# a\r\n本文\r\n', ja: 'stale' });
  run(['stamp', 'common/a.md'], root);
  assert.equal(run(['check'], root).status, 0);
});

test('stamp: 訳がないファイルには、終了コード 1', () => {
  assert.equal(run(['stamp', 'common/a.md'], repo({ ja: null })).status, 1);
});

// ---- コードレビュー: 誤って「最新」と言わない、入力の検査
test('check: --root が存在しない場所なら、終了コード 1（誤って「最新」としない）', () => {
  const r = spawnSync(process.execPath, [TOOL, 'check', '--root', join(repo(), 'no-such-dir')], { encoding: 'utf8' });
  assert.equal(r.status, 1);
});

test('check: rules が1つもない root なら、終了コード 1', () => {
  const r = spawnSync(process.execPath, [TOOL, 'check', '--root', makeProject()], { encoding: 'utf8' });
  assert.equal(r.status, 1);
  assert.doesNotMatch(r.stdout, /最新です/);
});

test('check: --root に値がなければ、終了コード 1', () => {
  assert.equal(spawnSync(process.execPath, [TOOL, 'check', '--root'], { encoding: 'utf8' }).status, 1);
});

test('stamp: 対象に .. や絶対パスを指定すると、終了コード 1', () => {
  const root = repo({ ja: 'stale' });
  for (const target of ['../common/a.md', '/etc/passwd', 'common/../common/a.md', 'common/a.txt']) {
    assert.equal(run(['stamp', target], root).status, 1, target);
  }
});

test('stamp: バックスラッシュ区切りのパスは、/ に直して扱い、1行目にバックスラッシュが入らない', () => {
  const root = repo({ ja: 'stale' });
  assert.equal(run(['stamp', 'common\\a.md'], root).status, 0);
  assert.equal(run(['check'], root).status, 0);
  assert.ok(!read(root, 'plugins/ludas-harness/rules-ja/common/a.md').split('\n')[0].includes('\\'));
});

test('stamp: 訳が CRLF で BOM つきでも、本文と改行の種類を保つ', () => {
  const root = repo({ ja: 'stale' });
  const p = 'plugins/ludas-harness/rules-ja/common/a.md';
  const crlf = '\uFEFF' + read(root, p).replace(/\n/g, '\r\n');
  write(root, p, crlf);
  assert.equal(run(['stamp', 'common/a.md'], root).status, 0);
  const after2 = read(root, p);
  assert.ok(after2.includes('\r\n'), '改行が CRLF でなくなった');
  assert.ok(after2.startsWith('\uFEFF<!--'), 'BOM が消えた（先頭の BOM を保つ）');
  assert.equal(after2.split('\r\n').slice(1).join('\r\n'), crlf.split('\r\n').slice(1).join('\r\n'), '本文が変わった');
  assert.equal(run(['check'], root).status, 0);
});
