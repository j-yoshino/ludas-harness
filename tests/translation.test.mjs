import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CLI, ROOT, PLUGIN_DIR, listFiles, runCli, makeProject, cleanup } from './helpers.mjs';

after(cleanup);
const { hashContent } = await import(pathToFileURL(CLI).href);

const RULES_DIR = join(PLUGIN_DIR, 'rules');
const JA_DIR = join(PLUGIN_DIR, 'rules-ja');

// 導入先に入る rules（SOURCE.md と、バンドルルートの index.md を除く、rules/<セット>/ の .md）すべてに、日本語訳がある（FR-015、機能 003 の FR-014）
const english = listFiles(RULES_DIR).filter((f) => f.endsWith('.md') && f !== 'SOURCE.md' && f !== 'index.md');

test('rules は、15ファイルである（公式規約の要約7 ＋ coding-style.md 6 ＋ フォルダ構成 1 ＋ 日本語の表記 1）（SC-006）', () => {
  assert.equal(english.length, 15);
});

for (const f of english) {
  test(`${f}: 日本語訳があり、1行目のハッシュが現在の英語版と一致する（FR-015・FR-017）`, () => {
    const p = join(JA_DIR, f);
    assert.ok(existsSync(p), `訳がない: plugins/ludas-harness/rules-ja/${f}`);
    const lines = readFileSync(p, 'utf8').replace(/\r\n/g, '\n').split('\n');
    const expected = `<!-- source: rules/${f} · source-sha256: ${hashContent(readFileSync(join(RULES_DIR, f)))} -->`;
    assert.equal(lines[0], expected, `1行目が古い、または形が違う。期待する1行目: ${expected}`);
    assert.ok((lines[1] ?? '').includes('英語の rules が正で、これは参考訳です'), '2行目に注記がない');
  });
}

test('対応する英語版がない日本語訳は、ない', () => {
  const ja = listFiles(JA_DIR).filter((f) => f.endsWith('.md'));
  const orphans = ja.filter((f) => !english.includes(f));
  assert.deepEqual(orphans, []);
});

test('日本語訳は、導入先に入らない（導入される集合は、rules/<セット>/ に限る）（FR-015）', () => {
  const r = runCli(['plan', '--project', makeProject(), '--route', 'unity']);
  assert.equal(r.code, 0);
  for (const a of r.json.actions) {
    assert.ok(!a.path.startsWith('docs') && !a.path.includes('rules-ja'), a.path);
    assert.ok(english.includes(a.path), `rules/ にないファイルが入る: ${a.path}`);
  }
});

test('1行目のハッシュは、CLI の hashContent と別の計算（LF にそろえた全文の SHA-256）でも一致する', () => {
  for (const f of english) {
    const lf = readFileSync(join(RULES_DIR, f), 'utf8').replace(/\r\n/g, '\n');
    const sha = createHash('sha256').update(lf, 'utf8').digest('hex');
    const first = readFileSync(join(JA_DIR, f), 'utf8').replace(/\r\n/g, '\n').split('\n')[0];
    assert.equal(first, `<!-- source: rules/${f} · source-sha256: ${sha} -->`, f);
  }
});

// 訳は、英語と同じ構造で書く（見出しの数、箇条書きの数、コードブロックの数が同じ）。
import { readFileSync as rf } from 'node:fs';
import { join as pj } from 'node:path';
import { ROOT as TROOT, PLUGIN_DIR as TPLUGIN } from './helpers.mjs';

for (const set of ['common', 'cpp', 'csharp', 'rust', 'unreal']) {
  test(`${set}/coding-style.md: 訳は、英語と、見出し・箇条書き・コードブロックの数が同じである`, () => {
    const en = rf(pj(TPLUGIN, 'rules', set, 'coding-style.md'), 'utf8');
    const ja = rf(pj(TPLUGIN, 'rules-ja', set, 'coding-style.md'), 'utf8');
    const count = (t, re) => (t.match(re) || []).length;
    for (const re of [/^## /gm, /^- /gm, /^```/gm]) assert.equal(count(ja, re), count(en, re), String(re));
  });
}

// 機能 009: 訳はプラグインの中にあり、英語の rules と 1 対 1（SC-006）。訳は、rules の導入には混ざらない。
test('plugins/ludas-harness/rules-ja/ の訳は、英語の rules と 1 対 1（15 ファイル）である', () => {
  const ja = listFiles(JA_DIR).filter((f) => f.endsWith('.md')).sort();
  assert.equal(ja.length, 15);
  assert.deepEqual(ja, english.slice().sort());
});

test('訳は .claude/rules/ の導入に混ざらない（plan にも apply にも、訳のパスが出ない）', () => {
  const project = makeProject();
  const r = runCli(['apply', '--project', project, '--route', 'unity']);
  assert.equal(r.code, 0);
  assert.ok(r.json.actions.every((a) => !a.path.includes('rules-ja')));
  assert.equal('translations' in r.json, false);
  assert.ok(listFiles(join(project, '.claude')).every((f) => f.startsWith('rules/ludas/')));
  assert.equal(existsSync(join(project, 'docs')), false);
});
