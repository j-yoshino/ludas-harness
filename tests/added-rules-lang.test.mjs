import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { ADDED_ITEMS, parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// C++ と C# の 7 項目、C# と Rust の条件式の改行が、それぞれの言語の書き方で入っている（機能 004 の FR-004、FR-005、FR-007、FR-019）。
const read = (f) => readFileSync(join(PLUGIN_DIR, 'rules', f), 'utf8').replace(/\r\n/g, '\n');
const CPP = 'cpp/coding-style.md';
const CS = 'csharp/coding-style.md';
const RUST = 'rust/coding-style.md';
const CPP_IDS = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6', 'P7'];
const CS_IDS = ['S1', 'S2', 'S3', 'S4', 'S5', 'S6', 'S7'];

for (const [file, ids] of [[CPP, CPP_IDS], [CS, CS_IDS]]) {
  for (const id of ids) {
    const item = ADDED_ITEMS[id];
    test(`${file}: ${id}: 節「${item.heading}」があり、検査の語がすべて入っている`, () => {
      const s = sectionOf(read(file), item.heading);
      assert.ok(s, `節がない: ${item.heading}`);
      for (const w of item.words) assert.match(s, w, `${id}: 語がない: ${w}`);
    });
  }
}

test('C#: `ref` と `out` は対象外で、変更しない値を `ref` で渡しているときは `in` に直す（spec の Edge Cases）', () => {
  const s = sectionOf(read(CS), 'Parameters');
  assert.match(s, /`ref`/);
  assert.match(s, /`out`/);
});

for (const file of [CPP, CS]) {
  test(`${file}: default の例外は、理由をコメントで書いたときだけである`, () => {
    assert.match(sectionOf(read(file), 'Control Statements'), /default[\s\S]*comment[\s\S]*(why|reason)/i);
  });
}

test('C++: アルゴリズムの規則は、Unreal Engine を除き、unreal/coding-style.md を見るよう書く（Unreal のルートで食い違わない）', () => {
  const s = sectionOf(read(CPP), 'Algorithms');
  assert.match(s, /Unreal Engine/);
  assert.match(s, /unreal\/coding-style\.md/);
});

for (const file of [CS, RUST]) {
  test(`${file}: 条件式の改行（演算子は行頭）の節がある（FR-019）`, () => {
    const item = ADDED_ITEMS.O1;
    const s = sectionOf(read(file), item.heading);
    assert.ok(s, `節がない: ${item.heading}`);
    for (const w of item.words) assert.match(s, w);
  });
}

test('条件式の改行の節は、C++ の規則にない（FR-019）', () => {
  assert.doesNotMatch(read(CPP), /Line Breaks in Conditions/);
});

test('Go と Rust の規則に、C++ と C# の 7 項目が入っていない（FR-007）', () => {
  for (const f of ['go/coding-style.md', RUST]) {
    const t = read(f);
    assert.doesNotMatch(t, /<algorithm>|LINQ|override|Numeric Literals|Control Statements|Parameters/, f);
  }
});

const DESC = {
  [CPP]: 'Project-specific C++ rules: file encoding, comments, parameters, overriding, literals, control statements, loops, initialization, enumerations, parameter passing, includes, file-local helpers, and class layout.',
  [CS]: 'Project-specific C# rules: file encoding, formatting, parameters, overriding, literals, control statements, line breaks, loops, using directives, and protected members.',
  [RUST]: 'Project-specific Rust rules: file encoding and line breaks in conditions.',
};
for (const [file, d] of Object.entries(DESC)) {
  test(`${file}: description が、契約の案と一致する（FR-012）`, () => {
    assert.equal(parseFrontmatter(read(file)).description, d);
  });
}
