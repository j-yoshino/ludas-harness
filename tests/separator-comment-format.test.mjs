import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { sectionOf } from './okf-helpers.mjs';

// 規則は散文なので、このテストは、決めた文言（契約 contracts/separator-rule-text.md）と構造を見張る。言い換えるときは、契約とこのテストを一緒に直す。
// 区切りコメントの形式（機能 014）: common の「Separator Format」と、cpp の「Feature Groups」。data-model §1 の項目 SF1〜SF6。
const RULES = join(PLUGIN_DIR, 'rules');
const read = (f) => readFileSync(join(RULES, f), 'utf8').replace(/\r\n/g, '\n');
const COMMON = 'common/coding-style.md';
const CPP = 'cpp/coding-style.md';
const common = () => sectionOf(read(COMMON), 'Separator Format');
const cpp = () => sectionOf(read(CPP), 'Feature Groups');
const bullets = (text) => text.split('\n').filter((l) => l.startsWith('- '));
const codeBlocks = (text) => [...text.matchAll(/^```(\w*)\n([\s\S]*?)^```$/gm)].map((m) => ({ lang: m[1], body: m[2] }));

function listMarkdown(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return listMarkdown(p, base);
    return name.endsWith('.md') ? [p.slice(base.length + 1).split(/[\\/]/).join('/')] : [];
  });
}

// US1: 新しい形
test('SF1: common の「Separator Format」が、実際の例 //---< Screen >--- で形を示し、<name> の記号を使わない', () => {
  const s = common();
  assert.match(s, /`\/\/---< Screen >---` in every language/);
  assert.match(s, /Write `<` and `>` as they are/);
  assert.match(s, /only the name \(`Screen` in the example\) is the name of the group/);
  assert.doesNotMatch(s, /<name>/);
});

test('SF4: cpp の「Feature Groups」の本文が //---< Screen >--- で、common の形（Separator Format）に従い、<name> を使わない', () => {
  const s = cpp();
  assert.match(s, /Put a separator comment `\/\/---< Screen >---` \(the form of `common\/coding-style\.md`, Separator Format\)/);
  assert.doesNotMatch(s, /<name>/);
});

test('SF5: ハイフンは // の直後と > の直後に 3 本ずつ、< と名前、名前と > の間に半角スペースを 1 つずつ', () => {
  assert.match(cpp(), /three hyphens after `\/\/` and three after `>`, and one half-width space between `<` and the name and between the name and `>`/);
});

test('SF6: 例のコードの区切りが //---< Screen >--- と //---< Inventory >--- で、古い形がない', () => {
  const b = codeBlocks(cpp());
  assert.equal(b.length, 1);
  assert.match(b[0].body, /^ {4}\/\/---< Screen >---$/m);
  assert.match(b[0].body, /^ {4}\/\/---< Inventory >---$/m);
  assert.doesNotMatch(b[0].body, /\/\/--- /);
});

// US2: 理由（見分けやすさだけ。検索のしやすさは書かない）
test('SF2: 2 つ目の行が、名前の始まりと終わりが分かり、罫線のコメントと見分けが付く、という理由を書く', () => {
  const b = bullets(common());
  assert.match(b[1], /^- The `<` and `>` show where the name starts and ends/);
  assert.match(b[1], /ruled line comment such as `\/\/------`/);
});

test('SF2: 検索のしやすさは、理由に書かない', () => {
  assert.doesNotMatch(common(), /search|grep|find/i);
});

// US3: 既存の古い形を、この規則のためだけには書き直さない
test('SF3: 3 つ目の行が、古い形を書き直さず、新しく書くときと変更するときは新しい形にする、と書く。箇条書きは 3 つ', () => {
  const b = bullets(common());
  assert.equal(b.length, 3);
  assert.match(b[2], /^- Do not rewrite an existing separator in the old form \(`\/\/--- Screen ---`\) only for this rule/);
  assert.match(b[2], /Use the new form for a separator you write or change/);
});

test('SF6: rules/ に置き換えの記号つきの古い形（//--- <）はなく、古い形 //--- は、common の「書き直さない」の 1 行だけ', () => {
  const hits = [];
  for (const f of listMarkdown(RULES)) {
    read(f).split('\n').forEach((line, i) => {
      assert.doesNotMatch(line, /\/\/--- </, `${f}:${i + 1} に置き換えの記号つきの古い形がある`);
      if (/\/\/--- /.test(line)) hits.push(`${f}:${i + 1}`);
    });
  }
  assert.equal(hits.length, 1, `古い形が ${hits.join(', ')} にある`);
  assert.match(hits[0], /^common\/coding-style\.md:/);
});

test('FR-008: 公式規約の要約と SOURCE.md に、新しい区切りの形がない', () => {
  for (const f of listMarkdown(RULES).filter((x) => /(core-guidelines|epic-coding-standard|SOURCE)/.test(x))) {
    assert.doesNotMatch(read(f), /\/\/---</, `${f} が変わっている`);
  }
});

// US4: 日本語訳
const ja = (f) => readFileSync(join(PLUGIN_DIR, 'rules-ja', f), 'utf8').replace(/\r\n/g, '\n');
const jaSection = (f, heading) => {
  const t = ja(f);
  const i = t.indexOf(`## ${heading}\n`);
  assert.ok(i >= 0, `訳に、節「${heading}」がない`);
  const rest = t.slice(i + 1);
  const j = rest.indexOf('\n## ');
  return j < 0 ? rest : rest.slice(0, j);
};

test('訳 SF1〜SF3: common の「区切りの形式」が、新しい形、書く文字、罫線との見分け、書き直さない旨を、3 つの行で書く', () => {
  const s = jaSection(COMMON, '区切りの形式');
  const b = bullets(s);
  assert.equal(b.length, 3);
  assert.match(b[0], /`\/\/---< Screen >---`/);
  assert.match(b[0], /そのまま書く/);
  assert.match(b[1], /罫線のコメント/);
  assert.match(b[2], /書き直さない/);
  assert.doesNotMatch(s, /<名前>/);
});

test('訳 SF4〜SF6: cpp の「機能グループ」が、新しい形、common の形に従うこと、> の直後のハイフンを書き、例のコードが英語と同じ', () => {
  const s = jaSection(CPP, '機能グループ');
  assert.match(s, /区切りコメント `\/\/---< Screen >---`（`common\/coding-style\.md` の区切りの形式のとおり）/);
  assert.match(s, /`\/\/` の直後と `>` の直後に、ちょうど 3 本ずつ/);
  assert.doesNotMatch(s, /<名前>/);
  const jp = codeBlocks(s);
  const en = codeBlocks(cpp());
  assert.equal(jp.length, 1);
  assert.equal(jp[0].body, en[0].body);
});

test('訳: rules-ja/ に、置き換えの記号つきの古い形（//--- <）はなく、古い形 //--- は、common の「書き直さない」の 1 行だけ', () => {
  const hits = [];
  const base = join(PLUGIN_DIR, 'rules-ja');
  for (const f of listMarkdown(base)) {
    ja(f).split('\n').forEach((line, i) => {
      assert.doesNotMatch(line, /\/\/--- </, `${f}:${i + 1}`);
      if (/\/\/--- /.test(line)) hits.push(`${f}:${i + 1}`);
    });
  }
  assert.equal(hits.length, 1, `古い形が ${hits.join(', ')} にある`);
  assert.match(hits[0], /^common\/coding-style\.md:/);
});
