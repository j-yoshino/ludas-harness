import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { ADDED_ITEMS, parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// 日本語で書く文章の表記規則（common/japanese-writing.md）（機能 008）。項目 JW1〜JW9 は data-model §1。
const FILE = 'common/japanese-writing.md';
const read = (f) => readFileSync(join(PLUGIN_DIR, 'rules', f), 'utf8').replace(/\r\n/g, '\n');
const text = () => read(FILE);

test('common/japanese-writing.md がある', () => {
  assert.ok(existsSync(join(PLUGIN_DIR, 'rules', FILE)));
});

test('フロントマターは type: Rule と description だけで、paths も sources もない（機能 003 の FR-010）', () => {
  const fm = parseFrontmatter(text());
  assert.equal(fm.type, 'Rule');
  assert.match(fm.description, /^Project-specific rules for text written in Japanese/);
  assert.equal(fm.paths, undefined);
  assert.equal(fm.sources, undefined);
});

for (const id of ['JW1', 'JW2', 'JW3', 'JW4', 'JW5', 'JW6', 'JW7', 'JW8', 'JW9']) {
  const item = ADDED_ITEMS[id];
  test(`${id}: 節「${item.heading}」があり、検査の語がすべて入っている`, () => {
    const s = sectionOf(text(), item.heading);
    assert.ok(s, `節がない: ${item.heading}`);
    for (const w of item.words) assert.match(s, w, `${id}: 語がない: ${w}`);
  });
}

test('FR-003: 対象の 6 種は、Scope の 1 つの文に、そろって書かれている', () => {
  const s = sectionOf(text(), 'Scope');
  assert.match(s, /comments in source code, documents \([^)]*\), commit messages, pull request descriptions, issues, and messages in chat/);
});

test('FR-002: 句読点とかっこの隣には、半角スペースを入れない', () => {
  assert.match(sectionOf(text(), 'Half-Width Spaces'), /Do not put a space next to a full-width punctuation mark or bracket/);
});

test('FR-009: 例外は、コード類と、固有名詞・公式の用語・引用の 2 つ', () => {
  const s = sectionOf(text(), 'Exceptions');
  assert.match(s, /do not apply to code blocks, identifiers, URLs and paths/);
  assert.match(s, /Keep proper nouns, official terms and quotations as written/);
});

test('FR-006（機能 007 から続く）: 例の中に、名前の接頭辞（arg、r_、p_、m_）がない', () => {
  assert.doesNotMatch(text(), /\b(arg[A-Z]\w*|r_\w+|p_\w+|m_\w+)\b/);
});

test('FR-004: 長音と半角スペースの規則は、common/coding-style.md の Comments 節に、重複して残っていない', () => {
  const s = sectionOf(read('common/coding-style.md'), 'Comments');
  assert.ok(s, '節がない: Comments');
  assert.doesNotMatch(s, /half-width space/i);
  assert.doesNotMatch(s, /long vowel/i);
  assert.doesNotMatch(s, /Japanese/);
});

for (const file of ['unreal/coding-style.md', 'csharp/coding-style.md']) {
  test(`FR-006: ${file} の Comments は、日本語のコメントの規則として、common/japanese-writing.md を指す`, () => {
    const s = sectionOf(read(file), 'Comments');
    const line = s.split("\n").find((l) => /Japanese comments/.test(l));
    assert.ok(line, "日本語のコメントに触れる行がない");
    assert.match(line, /`common\/japanese-writing\.md`/);
    assert.doesNotMatch(line, /`common\/coding-style\.md`/);
  });
}

test('訳: common/japanese-writing.md の訳が、英語と同じ構造（見出し 5、箇条書き 7）で、例の語をそのまま持つ', () => {
  const ja = readFileSync(join(PLUGIN_DIR, '..', '..', 'docs', 'rules-ja', FILE), 'utf8').replace(/\r\n/g, '\n');
  const en = text();
  const count = (t, re) => (t.match(re) || []).length;
  assert.equal(count(ja, /^## /gm), count(en, /^## /gm));
  assert.equal(count(ja, /^- /gm), count(en, /^- /gm));
  assert.equal(count(en, /^## /gm), 5);
  assert.equal(count(en, /^- /gm), 7);
  for (const w of ['コンピューター', 'コンストラクター', '12 時 00 分 00 秒', 'NuGet パッケージ', '-er', '-or', '-ar']) assert.ok(ja.includes(w), '訳に語がない: ' + w);
});

test('逆の形を禁じる: 長音符を付けない、半角スペースを入れない、とは書かれていない（レビュー指摘 3）', () => {
  const t = text();
  assert.doesNotMatch(t, /without a long vowel mark/);
  assert.doesNotMatch(t, /Do not put a half-width space/);
});

test('訳: 長音符と半角スペースの規則の主要な語を、そのまま持つ（訳だけを逆に直すと失敗する。レビュー指摘 7）', () => {
  const ja = readFileSync(join(PLUGIN_DIR, '..', '..', 'docs', 'rules-ja', FILE), 'utf8').replace(/\r\n/g, '\n');
  assert.match(ja, /長音符を付けて書く/);
  assert.match(ja, /日本語の文字（かなと漢字）と、半角の英数字の間に、半角スペースを入れる/);
  assert.doesNotMatch(ja, /長音符を付けない/);
});

// レビュー指摘 6: 既存の訳（docs/rules-ja）にも、同じ規則を適用する。語尾が -er、-or、-ar の語は、長音符を付けて書く。
const NO_LONG_MARK = ['アクセサ', 'イテレータ', 'コンストラクタ', 'デストラクタ', 'コンテナ', 'コンパイラ', 'ポインタ', 'パラメータ', 'フォルダ', 'レシーバ', 'ユーザ', 'サーバ', 'ヘッダ', 'ハンドラ', 'ビルダ', 'ワーカ', 'ブラウザ', 'マネージャ', 'カウンタ', 'フィルタ', 'ローダ', 'エディタ'];
function jaFiles(dir) {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? jaFiles(join(dir, e.name)) : e.name.endsWith('.md') ? [join(dir, e.name)] : []));
}

test('訳（docs/rules-ja）と README に、長音符のない -er、-or、-ar の語が残っていない（レビュー指摘 6）', () => {
  const repo = join(PLUGIN_DIR, '..', '..');
  const root = join(repo, 'docs', 'rules-ja');
  const re = new RegExp(`(${NO_LONG_MARK.join('|')})(?![ァ-ヶー])`, 'g');
  const bad = [];
  for (const file of [...jaFiles(root), join(repo, 'README.md')]) {
    const t = readFileSync(file, 'utf8');
    for (const m of t.matchAll(re)) bad.push(`${file.slice(repo.length + 1)}: ${m[0]}`);
  }
  assert.deepEqual(bad, []);
});
