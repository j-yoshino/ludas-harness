import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { ADDED_ITEMS, parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// 共通の規則（common/coding-style.md）に、言語に依存しない 5 項目が入っている（機能 004 の FR-001〜FR-003、FR-012、FR-019）。
const FILE = 'common/coding-style.md';
const text = readFileSync(join(PLUGIN_DIR, 'rules', FILE), 'utf8').replace(/\r\n/g, '\n');
const COMMON_ITEMS = ['C1', 'C2', 'C3', 'C4', 'C5'];

for (const id of COMMON_ITEMS) {
  const item = ADDED_ITEMS[id];
  test(`${id}: 節「${item.heading}」があり、検査の語がすべて入っている`, () => {
    const s = sectionOf(text, item.heading);
    assert.ok(s, `節がない: ${item.heading}`);
    for (const w of item.words) assert.match(s, w, `${id}: 語がない: ${w}`);
  });
}

test('C2: ゲーム内のエラーは、原因を利用者に明示する（FR-002）', () => {
  const s = sectionOf(text, 'Error Reporting');
  assert.match(s, /player|user/i);
  assert.match(s, /swallow|silent|ignore/i);
});

test('C3: Go のレシーバー名は、公式規約どおり、略語でよい（FR-003）', () => {
  assert.match(sectionOf(text, 'Naming'), /receiver/i);
  assert.match(sectionOf(text, 'Naming'), /\bGo\b/);
});

test('C3: 略語禁止の例外は、公式規約が名前を決めているものだけで、理由（第三者に分からない名前を防ぐ）が書かれている（FR-003、N1、N2）', () => {
  const s = sectionOf(text, 'Naming');
  assert.match(s, /\biter\b/);
  assert.match(s, /lifetime/i);
  assert.match(s, /package/i);
  assert.match(s, /understand/i);
});

test('C4: ファイル末尾の空行は、Go・Rust では整形ツールに従い、Unreal の .cpp・.h では Epic の規約に従う（レビュー指摘 4）', () => {
  const s = sectionOf(text, 'Blank Lines');
  assert.match(s, /gofmt/);
  assert.match(s, /rustfmt/);
  assert.match(s, /Epic/);
});

test('C3: 例は、考え方だけを示し、大文字小文字や接頭辞は言語とエンジンの規則に従う（レビュー指摘 6）', () => {
  assert.match(sectionOf(text, 'Naming'), /casing and prefixes/i);
});

test('条件式の改行（演算子の位置）の規則は、共通の規則に入っていない（FR-019）', () => {
  assert.doesNotMatch(text, /Line Breaks in Conditions/);
});

test('description が、契約の案と一致する（FR-012）', () => {
  assert.equal(parseFrontmatter(text).description, 'Project-specific rules shared by all languages: source file format, grouping, responsibility, error reporting, naming, layout, comments, import order, declaration order, local variables, and existing files.');
});

test('paths を持たない（全ルートに届く。FR-012、003 の FR-010）', () => {
  assert.equal(parseFrontmatter(text).paths, undefined);
});
