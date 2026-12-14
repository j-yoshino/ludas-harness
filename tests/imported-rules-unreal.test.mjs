import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { ADDED_ITEMS_005, parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// Unreal の規則に、旧 rules から取り込んだ項目が入っている（機能 005 の FR-005）。
const FILE = 'unreal/coding-style.md';
const text = readFileSync(join(PLUGIN_DIR, 'rules', FILE), 'utf8').replace(/\r\n/g, '\n');

for (const id of ['UE1', 'UE2', 'UE3', 'UE4', 'UE5', 'UE6', 'UE7']) {
  const item = ADDED_ITEMS_005[id];
  test(`${id}: 節「${item.heading}」があり、検査の語がすべて入っている`, () => {
    const s = sectionOf(text, item.heading);
    assert.ok(s, `節がない: ${item.heading}`);
    for (const w of item.words) assert.match(s, w, `${id}: 語がない: ${w}`);
  });
}

test('UE1: エンジンの型には、汎用のスマートポインタの規則を適用しない。std:: のスマートポインタは使わない', () => {
  const s = sectionOf(text, 'Memory Management');
  assert.match(s, /does not apply to engine types/i);
  assert.match(s, /`std::` smart pointers/);
});

test('UE1: 取り込んでいない cpp/coding-style.md のスマートポインタの規則を、参照しない', () => {
  assert.doesNotMatch(sectionOf(text, 'Memory Management'), /cpp\/coding-style\.md/);
});

test('UE5: ムーブして保存する引数は、値渡し（cpp の規則）', () => {
  assert.match(sectionOf(text, 'Parameters'), /moved into storage[^.]*by value/i);
});

test('UE5: UObject はポインタで渡す（参照ではない）。それ以外は const T& / T&。F1 は Epic を採用', () => {
  const s = sectionOf(text, 'Parameters');
  assert.match(s, /not by reference/i);
  assert.match(s, /`const AActor\*`/);
  assert.match(s, /`const T&`/);
});

test('UE6: 設計で決まる個数は uint8。広い型は、実行時に増減する値だけ。ループ変数は Num() の戻り型', () => {
  const s = sectionOf(text, 'Integer Types');
  assert.match(s, /255/);
  assert.match(s, /`Num\(\)`/);
  assert.match(s, /INDEX_NONE/);
});

test('UE6: 矛盾が無い。Num() と突き合わせる値・添字は int32、それ以外は uint8（255 超は uint16）。int8 は符号付きと明記', () => {
  const s = sectionOf(text, 'Integer Types');
  assert.match(s, /compared with `TArray::Num\(\)` or used as an index is `int32`/);
  assert.match(s, /`int8` is signed/);
});

test('UE5: 値型は値渡し（cpp の引数の渡し方に従う）', () => {
  assert.match(sectionOf(text, 'Parameters'), /value type included[^.]*`const T&`/i);
  assert.match(sectionOf(text, 'Parameters'), /exception to the by-value rule/i);
});

test('UE1: エンジンの型で、UObject は UPROPERTY と TObjectPtr、それ以外はエンジンのスマートポインタ、と置き換え先を書く', () => {
  assert.match(sectionOf(text, 'Memory Management'), /does not apply to engine types: use /);
});

test('UE: Unreal の経路でも、日本語のコメントと protected はプロジェクトの規則が優先する（FR-007）', () => {
  assert.match(sectionOf(text, 'Comments'), /Japanese comments[^.]*project rule/i);
  assert.match(sectionOf(text, 'Class Layout'), /`protected`[^.]*project rule/i);
});

test('UE3: generated.h は、cpp の Includes の規則（階層とアルファベット順）より優先する', () => {
  assert.match(sectionOf(text, 'Headers'), /order of `cpp\/coding-style\.md` \(Includes\)/);
});

test('UE: UENUM の MAX は UMETA(Hidden) にする', () => {
  assert.match(sectionOf(text, 'Enumerations'), /`MAX`[^.]*`UMETA\(Hidden\)`/);
});

test('UE6: uint8 は定数と設計の値だけ。Num() から来る値は int32 のまま（縮小変換を避ける）', () => {
  assert.match(sectionOf(text, 'Integer Types'), /a value that comes from `Num\(\)` stays `int32`/);
});

test('UE: bool の両方の意味は、@return を省くとき、目的の行に書く', () => {
  assert.match(sectionOf(text, 'Comments'), /`@return`[^.]*purpose line[^.]*`true = \.\.\.`/);
});

test('UE: すべての宣言（private も）に概要コメントを書く。Epic より共通の規則が優先', () => {
  assert.match(sectionOf(text, 'Comments'), /every declaration, private ones included[\s\S]*takes precedence over the Epic standard/i);
});

test('UE5: const のポインタではなく、const を指すポインタ、と書く', () => {
  assert.match(sectionOf(text, 'Parameters'), /pointer to `const`/);
});

test('UE6: タブの添字は int32、設計で決まるタブの数は uint8', () => {
  assert.match(sectionOf(text, 'Integer Types'), /tab index[^.]*`int32`[^.]*number of tabs[^.]*`uint8`/i);
});

test('UE7: 共通の「1 回しか使わない変数」の例外。Epic に従う', () => {
  assert.match(sectionOf(text, 'Local Variables'), /common\/coding-style\.md/);
});

test('TEXT() の規則は、足さない（Epic の要約と重なる）', () => {
  assert.doesNotMatch(text, /TEXT\(/);
});

test('機能 004 の 3 つの節が、先頭に、そのままある', () => {
  assert.match(sectionOf(text, 'Checking Builds'), /disable the unity build/i);
  assert.match(sectionOf(text, 'Algorithms'), /Algo::/);
  assert.match(sectionOf(text, 'Comments'), /takes precedence over the XML format/i);
});

test('description が、契約の案と一致する（FR-010）', () => {
  assert.equal(parseFrontmatter(text).description, 'Project-specific Unreal Engine rules: checking builds with unity build disabled and -stompmalloc, using Algo::, documentation comments, memory management, containers and strings, headers, object creation, parameters, integer types, widgets, and local variables.');
});
