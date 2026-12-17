import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// 既存のファイルの改行コードと BOM を変えない規則（機能 012）: common/coding-style.md の節「Existing Files」。
// data-model §1 の項目 EL1〜EL7。
const FILE = 'common/coding-style.md';
const RULES = join(PLUGIN_DIR, 'rules');
const read = (f) => readFileSync(join(RULES, f), 'utf8').replace(/\r\n/g, '\n');
const section = () => sectionOf(read(FILE), 'Existing Files');
const headings = (text) => [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
const bullets = (text) => text.split('\n').filter((l) => l.startsWith('- '));

// US1: 規則、理由、手段ごとの違い、新しいファイルは対象外
test('EL1: 節「Existing Files」が、「Separator Format」の直後にある（最後の節であることは見張らない）', () => {
  const h = headings(read(FILE));
  const i = h.indexOf('Existing Files');
  assert.ok(i >= 0, '節 Existing Files がない');
  assert.equal(h[i - 1], 'Separator Format');
});

test('EL2: 改行コードと BOM を、変えない（CRLF を LF にせず、BOM を落とさない）', () => {
  const s = section();
  assert.match(s, /Keep the line ending and the BOM/);
  assert.match(s, /Do not change CRLF to LF/);
  assert.match(s, /do not drop the BOM/);
});

test('EL3: 理由として、行単位の差分で管理するところでは、ファイル全体が変更になることを書く', () => {
  const s = section();
  assert.match(s, /Perforce/);
  assert.match(s, /`p4 diff -ds`/);
  assert.match(s, /whole file/);
});

test('EL4: 手段ごとの違い: Edit は保ち、sed -i などの Bash と Write は CRLF を LF に変え、Write は BOM も落とす', () => {
  const s = section();
  assert.match(s, /`Edit`, which keeps both the CRLF and the BOM/);
  assert.match(s, /`sed -i`/);
  assert.match(s, /`Write` over an existing file/);
  assert.match(s, /`Write` also drops the BOM/);
});

test('EL7: 新しいファイルは対象外で、BOM は言語ごとの規則に従う', () => {
  const s = section();
  assert.match(s, /A new file is not covered by this rule/);
  assert.match(s, /BOM follows the rule of its language/);
});

test('節の導入は、対象が「変更するときにすでにあるファイル」であることを書く（EL1）', () => {
  assert.match(section(), /every file that already exists when you change it/);
});

test('description が existing files で終わり、rules/index.md の一覧の説明文と一致する', () => {
  const d = parseFrontmatter(read(FILE)).description;
  assert.match(d, /local variables, and existing files\.$/);
  const line = read('index.md').split('\n').find((l) => l.includes('(common/coding-style.md)'));
  assert.ok(line && line.endsWith(` - ${d}`), 'index.md の common の説明文が description と一致しない');
});

// US2: スクリプトでしか書き換えられないときの、事前の確認と、事後の検出
const codeBlocks = (text) => [...text.matchAll(/^```(\w*)\n([\s\S]*?)^```$/gm)].map((m) => ({ lang: m[1], body: m[2] }));

test('EL5: スクリプトでしか書き換えられないときは、始める前に利用者に確認する', () => {
  const s = section();
  assert.match(s, /When only a script can change the file/);
  assert.match(s, /ask the user before you start/);
});

test('EL6: 検出の bash のコードブロックが 1 つあり、wc -c と tr -d \'\\r\' を含む', () => {
  const blocks = codeBlocks(section());
  assert.equal(blocks.length, 1);
  assert.equal(blocks[0].lang, 'bash');
  assert.match(blocks[0].body, /wc -c/);
  assert.match(blocks[0].body, /tr -d '\\r'/);
});

test('EL6: コードブロックのあとに、結果の読み方（0 なら LF になっている。CRLF に戻す）がある', () => {
  const s = section();
  const after = s.slice(s.indexOf('```', s.indexOf('```') + 3));
  assert.match(after, /For a file that was CRLF, a result of 0/);
  assert.match(after, /the file became LF/);
  assert.match(after, /Restore the CRLF/);
});

test('箇条書きの順: 規則、理由、手段、確認、検出の導入、読み方、新しいファイル（契約の順）', () => {
  const b = bullets(section());
  assert.equal(b.length, 7);
  const keys = [/^- Keep the line ending/, /Perforce/, /^- Change the file with `Edit`/, /^- When only a script/, /^- After the script/, /^- For a file that was CRLF/, /^- A new file/];
  keys.forEach((re, i) => assert.match(b[i], re, `箇条書き ${i + 1} 番目`));
});

// US3: 日本語訳（rules-ja/）。英語と同じ位置に節「既存のファイル」があり、コードブロックは英語と同じ（FR-010）。
const JA = readFileSync(join(PLUGIN_DIR, 'rules-ja', FILE), 'utf8').replace(/\r\n/g, '\n');

test('訳: 節「既存のファイル」が、「区切りの形式」の訳の直後にある', () => {
  const h = headings(JA);
  const i = h.indexOf('既存のファイル');
  assert.ok(i >= 0, '節「既存のファイル」がない');
  assert.equal(h[i - 1], '区切りの形式');
  assert.equal(i, headings(read(FILE)).indexOf('Existing Files'));
});

test('訳: コードブロックが、英語と同じである', () => {
  const ja = codeBlocks(sectionOf(JA, '既存のファイル'));
  assert.equal(ja.length, 1);
  assert.deepEqual(ja, codeBlocks(section()));
});

test('訳: 規則、理由、手段、検出の語がある（Perforce、p4 diff -ds、Edit、sed -i、Write、BOM、CRLF）', () => {
  const s = sectionOf(JA, '既存のファイル');
  for (const w of ['Perforce', '`p4 diff -ds`', '`Edit`', '`sed -i`', '`Write`', 'BOM', 'CRLF']) assert.ok(s.includes(w), w);
  assert.equal(bullets(s).length, bullets(section()).length);
});
