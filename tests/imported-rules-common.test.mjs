import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { ADDED_ITEMS_005, parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// 共通の規則（common/coding-style.md）に、旧 rules から取り込んだ項目が入っている（機能 005 の FR-001、FR-002）。
const FILE = 'common/coding-style.md';
const text = readFileSync(join(PLUGIN_DIR, 'rules', FILE), 'utf8').replace(/\r\n/g, '\n');
const IDS = ['CM1', 'CM2', 'CM3', 'CM4', 'CM5', 'CM6', 'LA1', 'LA2', 'LA3'];

for (const id of IDS) {
  const item = ADDED_ITEMS_005[id];
  test(`${id}: 節「${item.heading}」があり、検査の語がすべて入っている`, () => {
    const s = sectionOf(text, item.heading);
    assert.ok(s, `節がない: ${item.heading}`);
    for (const w of item.words) assert.match(s, w, `${id}: 語がない: ${w}`);
  });
}

test('CM2: 概要コメントは、関数・型・メンバーが対象で、ローカル変数・引数・列挙子は対象外。定義側にはくり返さない', () => {
  const s = sectionOf(text, 'Comments');
  assert.match(s, /local variables, parameters or enumerators/i);
  assert.match(s, /do not repeat it on the definition/i);
});

test('CM3: 本文が 2 行以上のときは、タグの直後で改行する', () => {
  assert.match(sectionOf(text, 'Comments'), /right after the tag/i);
});

test('CM4: false の意味が名前だけでは伝わらない、という理由が書かれている', () => {
  assert.match(sectionOf(text, 'Comments'), /does not say what `false` means/i);
});

test('CM5: コメントに書くのは「なぜ今のコードがこうなっている必要があるか」だけ', () => {
  const s = sectionOf(text, 'Comments');
  assert.match(s, /why the code has to be as it is now/i);
  assert.match(s, /ticket number/i);
});

test('CM6: 日本語のコメントは、全角と半角の間に半角スペース、-er・-or・-ar に長音符。Unreal でも許す', () => {
  const s = sectionOf(text, 'Comments');
  assert.match(s, /half-width space/i);
  assert.match(s, /`-er`, `-or` and `-ar`/);
  assert.match(s, /Unreal Engine/);
});

test('LA2: 対は、抽象度より優先する。抽象度が同じなら、呼ばれる順。グループを跨がない。グループの定義は言語の規則に任せる', () => {
  const s = sectionOf(text, 'Declaration Order');
  assert.match(s, /before the order of abstraction/i);
  assert.match(s, /order in which they are called/i);
  assert.match(s, /never across groups/i);
  assert.match(s, /language-specific rule/i);
});

test('LA3: Unreal Engine は除き、unreal/coding-style.md を見る', () => {
  assert.match(sectionOf(text, 'Local Variables'), /unreal\/coding-style\.md/);
});

test('LA1: 公式の要約がグループの順序を決めているとき（例: Go の標準ライブラリが先）は、その順序が優先し、グループの中をアルファベット順にする', () => {
  assert.match(sectionOf(text, 'Import Order'), /official summary orders[^.]*that order decides[^.]*within each group/i);
});

test('公式の要約やエンジンが定める名前は、略語の禁止から除く（Algo::、UMETA、PTRINT、TEXT、Ptr）', () => {
  const s = sectionOf(text, 'Names Fixed by Official Guidelines');
  assert.ok(s);
  for (const w of [/Algo::/, /UMETA/, /PTRINT/, /TEXT/, /`Ptr`/, /abbreviation/i]) assert.match(s, w);
});

test('Go の慣習の短い名前（i、err、ctx）は、略語の禁止から除く', () => {
  assert.match(sectionOf(text, 'Names Fixed by Official Guidelines'), /`i`[^.]*`err`[^.]*`ctx`/);
});

test('区切りコメントの形式は、全言語で //--- 名前 --- である', () => {
  const s = sectionOf(text, 'Separator Format');
  assert.match(s, /\/\/--- <name> ---/);
  assert.match(s, /every language/i);
});

test('グループの定義（C++ のアクセス区分）は、共通の規則に書かない', () => {
  assert.doesNotMatch(sectionOf(text, 'Declaration Order'), /`public:`|private functions/i);
});

test('description が、契約の案と一致する（FR-010）', () => {
  assert.equal(parseFrontmatter(text).description, 'Project-specific rules shared by all languages: source file format, grouping, responsibility, error reporting, naming, layout, comments, import order, declaration order, and local variables.');
});
