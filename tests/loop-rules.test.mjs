import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// ループの規則（機能 011）: C++ と C# の coding-style.md の節「Loops」。data-model §1 の項目 LP1〜LP6。
const RULES = join(PLUGIN_DIR, 'rules');
const read = (f) => readFileSync(join(RULES, f), 'utf8').replace(/\r\n/g, '\n');
const CPP = 'cpp/coding-style.md';
const CS = 'csharp/coding-style.md';
// 節 Loops の直前の節。C# は、機能 004 の本文の先頭（1331 文字）を変えないため、Line Breaks in Conditions の後ろに置く。
const PREV = { [CPP]: 'Control Statements', [CS]: 'Line Breaks in Conditions' };

function listMarkdown(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return listMarkdown(p, base);
    return name.endsWith('.md') ? [p.slice(base.length + 1).split(/[\\/]/).join('/')] : [];
  });
}

// ```言語 … ``` のコードブロックを、{ lang, body } の一覧にする。
function codeBlocks(text) {
  return [...text.matchAll(/^```(\w*)\n([\s\S]*?)^```$/gm)].map((m) => ({ lang: m[1], body: m[2] }));
}

const headings = (text) => [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1]);

for (const file of [CPP, CS]) {
  test(`${file}: 節「Loops」が、決めた位置にある（FR-004）`, () => {
    const h = headings(read(file));
    const i = h.indexOf('Loops');
    assert.ok(i >= 0, '節 Loops がない');
    assert.equal(h[i - 1], PREV[file]);
  });

  test(`${file}: description が loops を含み、rules/index.md の一覧の説明文と一致する`, () => {
    const d = parseFrontmatter(read(file)).description;
    assert.match(d, /\bloops\b/);
    assert.ok(read('index.md').includes(`(${file}) - ${d}`), 'index.md の説明文が、description と違う');
  });
}

test('LP1: C++ の Loops は、無限ループを `while (1)` と書き、ほかの書き方を使わないと書く（FR-001）', () => {
  const s = sectionOf(read(CPP), 'Loops');
  assert.ok(s, '節 Loops がない');
  assert.match(s, /`while \(1\)`/);
  assert.match(s, /`while \(true\)`/);
  assert.match(s, /`for \(;;\)`/);
  assert.match(s, /`do` loop/);
  assert.match(s, /One form is easy to search for/);
});

test('LP2: C# の Loops は、無限ループを `while (true)` と書き、ほかの書き方を使わないと書く（FR-002）', () => {
  const s = sectionOf(read(CS), 'Loops');
  assert.ok(s, '節 Loops がない');
  assert.match(s, /`while \(true\)`/);
  assert.match(s, /`for \(;;\)`/);
  assert.match(s, /`do` loop/);
  assert.match(s, /One form is easy to search for/);
});

// 見るのは、コードブロックの中だけである。禁じる書き方の名前は、規則の文（散文）には出てよい。
test('rules/ のコードブロックに、規則が禁じる書き方の無限ループがない（SC-003、FR-009）', () => {
  for (const f of listMarkdown(RULES)) {
    for (const { lang, body } of codeBlocks(read(f))) {
      assert.doesNotMatch(body, /for \(;;\)/, `${f}: for (;;)`);
      assert.doesNotMatch(body, /\}\s*while \((1|true)\);/, `${f}: do { } while`);
      if (lang !== 'csharp') assert.doesNotMatch(body, /while \(true\)/, `${f}: while (true)（C++ など）`);
    }
  }
});

// US2: 抜ける条件の書き場所（LP3、LP4）と、コード例（LP6）。
for (const file of [CPP, CS]) {
  test(`LP3/LP4: ${file} の Loops は、抜ける条件をループの本体に書き、break で抜けると、理由とともに書く（FR-003、FR-005）`, () => {
    const s = sectionOf(read(file), 'Loops');
    assert.ok(s, '節 Loops がない');
    assert.match(s, /in the loop body/);
    assert.match(s, /leave with `break`/);
    assert.match(s, /Do not put it in the `while` condition/);
    assert.match(s, /so that the exit/);
  });

  test(`LP6: ${file} の Loops に、悪い例（条件つきの while）と良い例（if から break で抜ける無限ループ）がある（機能 018 の FR-003）`, () => {
    const blocks = codeBlocks(sectionOf(read(file), 'Loops') ?? '');
    assert.equal(blocks.length, 1, 'コードブロックが 1 つでない');
    const head = file === CPP ? 'while (1)' : 'while (true)';
    const bad = '// Bad\nwhile (!IsFinished())\n{\n    Update();\n}\n';
    const good = `// Good\n${head}\n{\n    if (IsFinished())\n    {\n        break;\n    }\n\n    Update();\n}\n`;
    assert.equal(blocks[0].body, `${bad}\n${good}`);
  });
}

// US3: 公式規約との関係（LP5）。記録は、C++ の規則の行に書く。SOURCE.md と要約は変えない。
test('LP5: C++ の Loops の最後の 4 つの項目に、公式規約との関係（ES.87、ES.77、ES.72、ES.73、この規則が優先すること）がある（FR-006、機能 018 の FR-005）', () => {
  const s = sectionOf(read(CPP), 'Loops');
  assert.ok(s, '節 Loops がない');
  const [es87, es77, , es73] = s.trimEnd().split('\n').slice(-4);
  assert.match(es87, /^- The official guidelines have no rule for how to write an infinite loop\./);
  assert.match(es87, /ES\.87 asks for an explicit comparison/);
  assert.match(es87, /does not mention the literal `1`/);
  assert.match(es77, /^- ES\.77 asks for as few `break` and `continue` as possible/);
  assert.match(es77, /takes precedence over the official guideline/);
  assert.equal(es73, '- The `while` loop of ES.73 in `core-guidelines.md` is also written as `while (1)` with `break`.');
  // 一次資料で確かめられなかった言い回し（レビューの指摘）を、使わない。
  assert.doesNotMatch(s, /doubts|suspicious/);
});

test('C# の Loops と、rules/SOURCE.md に、ES.87 と ES.77 はない（食い違いの記録は C++ の規則の行だけ）', () => {
  assert.doesNotMatch(sectionOf(read(CS), 'Loops') ?? '', /ES\.(87|77)/);
  assert.doesNotMatch(read('SOURCE.md'), /ES\.(87|77)/);
});

// US4: 日本語訳（rules-ja/）。英語と同じ位置に、節「ループ」があり、コードブロックは英語と同じ（FR-008）。
const JA = (f) => readFileSync(join(PLUGIN_DIR, 'rules-ja', f), 'utf8').replace(/\r\n/g, '\n');
const JA_PREV = { [CPP]: '制御構文', [CS]: '条件式の改行' };

for (const file of [CPP, CS]) {
  test(`${file} の訳: 節「ループ」が、英語と同じ位置にあり、コードブロックが英語と同じである`, () => {
    const h = headings(JA(file));
    const i = h.indexOf('ループ');
    assert.ok(i >= 0, '訳に節「ループ」がない');
    assert.equal(h[i - 1], JA_PREV[file]);
    assert.deepEqual(codeBlocks(sectionOf(JA(file), 'ループ')), codeBlocks(sectionOf(read(file), 'Loops')));
  });
}

test('訳: ES.87 と ES.77 は、C++ の「ループ」にだけある', () => {
  assert.match(sectionOf(JA(CPP), 'ループ') ?? '', /ES\.87[\s\S]*ES\.77/);
  assert.doesNotMatch(sectionOf(JA(CS), 'ループ') ?? '', /ES\.(87|77)/);
});
