import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { ADDED_ITEMS, KEPT_FILES, parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// Unreal Engine だけの独自規則（unreal/coding-style.md）と、rules/index.md の反映（機能 004 の FR-006、FR-013）。
const FILE = 'unreal/coding-style.md';
const abs = join(PLUGIN_DIR, 'rules', FILE);
const read = (f) => readFileSync(join(PLUGIN_DIR, 'rules', f), 'utf8').replace(/\r\n/g, '\n');

test('unreal/coding-style.md がある', () => {
  assert.ok(existsSync(abs));
});

for (const id of ['U1', 'U2']) {
  const item = ADDED_ITEMS[id];
  test(`${id}: 節「${item.heading}」があり、検査の語がすべて入っている`, () => {
    const s = sectionOf(read(FILE), item.heading);
    assert.ok(s, `節がない: ${item.heading}`);
    for (const w of item.words) assert.match(s, w, `${id}: 語がない: ${w}`);
  });
}

// 機能 007: ウィジェットの規則（Issue 70、71）。項目 W1〜W9 は data-model §1。
for (const id of ['W1', 'W2', 'W3', 'W4', 'W5', 'W6', 'W7', 'W8', 'W9']) {
  const item = ADDED_ITEMS[id];
  test(`${id}: 節「${item.heading}」があり、検査の語がすべて入っている`, () => {
    const s = sectionOf(read(FILE), item.heading);
    assert.ok(s, `節がない: ${item.heading}`);
    for (const w of item.words) assert.match(s, w, `${id}: 語がない: ${w}`);
  });
}

test('W3: BindWidgetOptional のメンバーは、使う前に nullptr を確認する。ensureAlways や check で止めない', () => {
  const s = sectionOf(read(FILE), 'Widgets');
  assert.match(s, /`BindWidgetOptional` member is `nullptr`[^\n]*\n?[^\n]*Check it for `nullptr` before you use it\. Do not stop with `ensureAlways` or `check`/);
});

test('W8: Transient の対象外は、BindWidget と BindWidgetOptional で結び付けたメンバー', () => {
  const s = sectionOf(read(FILE), 'Widgets');
  assert.match(s, /does not apply to a member bound with `BindWidget` or `BindWidgetOptional`/);
});

test('FR-006: ウィジェットの節の例に、名前の接頭辞（arg、r_、p_、m_）がない', () => {
  const s = sectionOf(read(FILE), 'Widgets');
  const code = (s.match(/```cpp\n([\s\S]*?)```/) || [])[1];
  assert.ok(code, 'コードの例がない');
  assert.doesNotMatch(code, /\b(arg[A-Z]\w*|r_\w+|p_\w+|m_\w+)\b/);
});

test('コメント: Unreal Engine は、Epic の JavaDoc 形式に従い、C++ の XML 形式より優先する（レビュー指摘 3）', () => {
  const s = sectionOf(read(FILE), 'Comments');
  assert.ok(s, '節がない: Comments');
  assert.match(s, /JavaDoc/);
  assert.match(s, /epic-coding-standard\.md/);
  assert.match(s, /takes precedence over the XML format/i);
});

test('フロントマターは、契約のとおりである（type: Rule、description、paths の 5 つ）（FR-006、FR-012）', () => {
  const fm = parseFrontmatter(read(FILE));
  assert.equal(fm.type, 'Rule');
  assert.equal(fm.description, 'Project-specific Unreal Engine rules: checking builds with unity build disabled and -stompmalloc, using Algo::, documentation comments, memory management, containers and strings, headers, object creation, parameters, integer types, widgets, and local variables.');
  assert.deepEqual(fm.paths, KEPT_FILES.find((k) => k.file === FILE).paths);
  assert.equal(fm.sources, undefined);
});

test('rules/index.md に、この規則へのリンクと description がある。新しいファイルと、変えた 4 ファイルの description も、index に反映されている（FR-013）', () => {
  const index = read('index.md');
  for (const f of [FILE, 'common/coding-style.md', 'cpp/coding-style.md', 'csharp/coding-style.md', 'rust/coding-style.md']) {
    const d = parseFrontmatter(read(f)).description;
    assert.ok(index.includes(`(${f}) - ${d}`), `${f}: index.md の行が、description と違う`);
  }
});
