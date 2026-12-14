import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { KEPT_FILES, parseFrontmatter, bodyOf } from './okf-helpers.mjs';

// rules/ は OKF v0.3 のバンドル。残る 14 ファイルのフロントマターは、固定の形で書く（spec FR-008〜FR-011、FR-021、SC-003、SC-008）。
const read = (f) => readFileSync(join(PLUGIN_DIR, 'rules', f), 'utf8');
const bodyLine = (f, label) => bodyOf(read(f)).split('\n').find((l) => l.startsWith(`> **${label}**:`));

for (const k of KEPT_FILES) {
  test(`${k.file}: フロントマターが固定の形で、type は ${k.type} である（FR-008、FR-021）`, () => {
    const fm = parseFrontmatter(read(k.file));
    assert.equal(fm.type, k.type);
  });

  test(`${k.file}: description は、英語（ASCII）の 1 行である（FR-021）`, () => {
    const fm = parseFrontmatter(read(k.file));
    assert.match(fm.description, /^[\x20-\x7e]+$/);
  });

  test(`${k.file}: paths が元のままである（FR-010）`, () => {
    const fm = parseFrontmatter(read(k.file));
    assert.deepEqual(fm.paths, k.paths);
  });

  if (k.type === 'Guideline Summary') {
    test(`${k.file}: sources の resource は本文の Source と同じで、ライセンスは本文の License の行に含まれる（FR-009）`, () => {
      const fm = parseFrontmatter(read(k.file));
      const [s] = fm.sources;
      assert.equal(`> **Source**: ${s.resource}`, bodyLine(k.file, 'Source'));
      assert.equal(s['x-ludas-license'], k.license);
      assert.ok(bodyLine(k.file, 'License').includes(s['x-ludas-license']), '本文の License の行に含まれない');
      assert.ok(s.title.length > 0);
    });
  } else {
    test(`${k.file}: Rule は sources を持たない（FR-008）`, () => {
      assert.equal(parseFrontmatter(read(k.file)).sources, undefined);
    });
  }
}

test('common/coding-style.md は paths を持たない（常に読み込まれる。FR-010）', () => {
  assert.equal(parseFrontmatter(read('common/coding-style.md')).paths, undefined);
});

test('common/japanese-writing.md も paths を持たない（常に読み込まれる。機能 008 の FR-007）', () => {
  assert.equal(parseFrontmatter(read('common/japanese-writing.md')).paths, undefined);
});

test('type の値は、Rule が 8 つ、Guideline Summary が 7 つである（FR-008）', () => {
  const types = KEPT_FILES.map((k) => parseFrontmatter(read(k.file)).type);
  assert.equal(types.filter((t) => t === 'Rule').length, 8);
  assert.equal(types.filter((t) => t === 'Guideline Summary').length, 7);
});

test('15 ファイルの description に、重複がない', () => {
  const d = KEPT_FILES.map((k) => parseFrontmatter(read(k.file)).description);
  assert.equal(new Set(d).size, 15);
});
