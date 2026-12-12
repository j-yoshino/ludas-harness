import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { KEPT_FILES, parseFrontmatter } from './okf-helpers.mjs';

// バンドルルートの index.md（spec FR-007、contracts §2）。
const INDEX = join(PLUGIN_DIR, 'rules', 'index.md');
const DIRS = ['common', 'cpp', 'csharp', 'go', 'rust', 'unity', 'unreal'];
const text = () => readFileSync(INDEX, 'utf8').replace(/\r\n/g, '\n');

test('index.md がある', () => {
  assert.ok(existsSync(INDEX));
});

test('フロントマターは okf_version "0.3"、title、description だけで、license はない（FR-007）', () => {
  const t = text();
  assert.ok(t.startsWith('---\n'), '先頭の行が --- でない');
  const end = t.indexOf('\n---\n', 3);
  const lines = t.slice(4, end).split('\n');
  assert.deepEqual(lines.map((l) => l.split(':')[0]), ['okf_version', 'title', 'description']);
  assert.equal(lines[0], 'okf_version: "0.3"');
  assert.match(lines[1], /^title: "[^"\\]+"$/);
  assert.match(lines[2], /^description: "[^"\\]+"$/);
});

test('本文の見出しは、ディレクトリ名の順で、リンクの一覧が 12 ファイルと過不足なく一致する（FR-007）', () => {
  const t = text();
  const body = t.slice(t.indexOf('\n---\n', 3) + 5);
  const sections = body.split(/^# /m).slice(1);
  assert.deepEqual(sections.map((s) => s.split('\n')[0].trim()), DIRS);
  const listed = [];
  for (const sec of sections) {
    const dir = sec.split('\n')[0].trim();
    const items = [...sec.matchAll(/^\* \[([^\]]+)\]\(([^)]+)\) - (.+)$/gm)];
    const names = items.map((m) => m[2]);
    assert.deepEqual(names, [...names].sort(), `${dir}: ファイル名の順でない`);
    for (const m of items) {
      assert.ok(m[2].startsWith(`${dir}/`), `${dir}: 別のディレクトリのファイル: ${m[2]}`);
      const fm = parseFrontmatter(readFileSync(join(PLUGIN_DIR, 'rules', m[2]), 'utf8'));
      assert.equal(m[3], fm.description, `${m[2]}: 説明が description と違う`);
      listed.push(m[2]);
    }
  }
  assert.deepEqual([...listed].sort(), KEPT_FILES.map((k) => k.file).sort());
});
