import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { ADDED_ITEMS_005, parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// C++ と C# の規則に、旧 rules から取り込んだ項目が入っている（機能 005 の FR-003、FR-004）。
const read = (f) => readFileSync(join(PLUGIN_DIR, 'rules', f), 'utf8').replace(/\r\n/g, '\n');
const CPP = 'cpp/coding-style.md';
const CS = 'csharp/coding-style.md';

for (const id of ['CP1', 'CP2', 'CP3', 'CP4', 'CP5', 'CP6', 'CS1', 'CS2']) {
  const item = ADDED_ITEMS_005[id];
  test(`${item.file}: ${id}: 節「${item.heading}」があり、検査の語がすべて入っている`, () => {
    const s = sectionOf(read(item.file), item.heading);
    assert.ok(s, `節がない: ${item.heading}`);
    for (const w of item.words) assert.match(s, w, `${id}: 語がない: ${w}`);
  });
}

test('CP1: 既定値は {}、既定値以外は =、() は = で書けないときだけ。int hitPoint = 100; は可、int hitPoint{100}; は不可', () => {
  const s = sectionOf(read(CPP), 'Initialization');
  assert.match(s, /int hitPoint = 100;/);
  assert.match(s, /int hitPoint\{100\};/);
  assert.match(s, /`explicit`/);
});

test('CP3: 値型は const の値渡し、宣言と定義で const をそろえる。ムーブする引数は例外（変更される引数）', () => {
  const s = sectionOf(read(CPP), 'Parameter Passing');
  assert.match(s, /`const` on the declaration match the `const` on the definition/);
  assert.match(s, /moved into a container/i);
  assert.match(s, /value type that the function modifies is a non-`const` by-value parameter/);
});

test('CP3: 機能 004 の「Parameters」の節は、そのまま残っている', () => {
  assert.match(sectionOf(read(CPP), 'Parameters'), /Make a parameter `const` when the function does not modify it\./);
});

test('CP4: 自ファイルのヘッダーが先、同じ階層はアルファベット順、相対パスは絶対パスのあと。generated.h の例外は、ここに書かない', () => {
  const s = sectionOf(read(CPP), 'Includes');
  assert.match(s, /alphabetical/i);
  assert.match(s, /`\.\.\/`/);
  assert.doesNotMatch(s, /generated/);
});

test('CP5: クラスのメンバーは、4 グループ（公開関数、公開変数、非公開関数、非公開変数）で、アクセス修飾子を書き直す。protected は原則使わない', () => {
  const s = sectionOf(read(CPP), 'Class Layout');
  assert.match(s, /public functions[\s\S]*public variables[\s\S]*private functions[\s\S]*private variables/i);
  assert.match(s, /write the access specifier again/i);
  assert.match(s, /in principle/i);
  assert.match(s, /subclass/i);
});

test('CP6: 機能グループの区切りは、ヘッダーだけに書き、先頭メンバーの上に置く。グループが 1 つだけなら置かない', () => {
  const s = sectionOf(read(CPP), 'Feature Groups');
  assert.match(s, /header only|only in the header/i);
  assert.match(s, /only one/i);
});

test('C++: const メンバー関数の規則は、取り込まない（Epic の要約と重なる。FR-006）', () => {
  assert.doesNotMatch(read(CPP), /`const` member function/);
});

test('CP6: 共通の Grouping（各グループの前の区切り）のうち、C++ のクラスメンバーには、この規則が適用される', () => {
  assert.match(sectionOf(read(CPP), 'Feature Groups'), /common\/coding-style\.md[^.]*Grouping/);
});

test('CP2: MAX は、ループなどの個数にだけ使う。switch では case を書かず、default と同じ扱い', () => {
  const s = sectionOf(read(CPP), 'Enumerations');
  assert.match(s, /only as a count/i);
  assert.match(s, /no `case`[^.]*handled like any other unexpected value in `default`/i);
  assert.match(s, /exception to the `case` rule of Control Statements/);
});

test('CS2: protected は、原則使わない。理由（継承先で設計から外れて使える）が書かれている', () => {
  const s = sectionOf(read(CS), 'Protected Members');
  assert.match(s, /in principle/i);
  assert.match(s, /subclass/i);
});

test('機能 004 の節（C#）は、そのまま残っている', () => {
  assert.match(sectionOf(read(CS), 'Parameters'), /Make a parameter that the function does not modify an `in` parameter\./);
});

const DESC = {
  [CPP]: 'Project-specific C++ rules: file encoding, comments, parameters, overriding, literals, control statements, initialization, enumerations, parameter passing, includes, and class layout.',
  [CS]: 'Project-specific C# rules: file encoding, formatting, parameters, overriding, literals, control statements, line breaks, using directives, and protected members.',
};
for (const [file, d] of Object.entries(DESC)) {
  test(`${file}: description が、契約の案と一致する（FR-010）`, () => {
    assert.equal(parseFrontmatter(read(file)).description, d);
  });
}
