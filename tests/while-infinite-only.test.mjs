import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR } from './helpers.mjs';
import { sectionOf } from './okf-helpers.mjs';

// while は無限ループと break だけで書く規則（機能 018）。
const read = (dir, f) => readFileSync(join(PLUGIN_DIR, dir, f), 'utf8').replace(/\r\n/g, '\n');
const CPP = 'cpp/coding-style.md';
const CS = 'csharp/coding-style.md';
const loops = (file) => sectionOf(read('rules', file), 'Loops') ?? '';
const has = (text, sentence) => assert.ok(text.includes(sentence), `節にない: ${sentence}`);

// 言語ごとに違うのは、無限ループの形、値を取り出す例、範囲のループの名前だけ。
const LANG = {
  [CPP]: { head: 'while (1)', fetch: 'while (std::getline(stream, line))', range: 'range-`for`' },
  [CS]: { head: 'while (true)', fetch: 'while (reader.Read())', range: '`foreach`' },
};

for (const [file, { head, fetch, range }] of Object.entries(LANG)) {
  test(`${file}: 条件つきの while と do ループを書かない（FR-001、FR-004）`, () => {
    const s = loops(file);
    has(s, 'Write every `while` loop in that form.');
    has(s, 'Do not write a `while` with a condition, such as `while (i < count)`, and do not write a `do` loop.');
    has(s, `as \`${head}\``);
    has(s, 'leave with `break` or `return`');
  });

  test(`${file}: 値を取り出すループも例外でなく、本体で取り出して break する（FR-004）`, () => {
    has(loops(file), `such as \`${fetch}\`, is no exception: fetch the value in the body, and leave with \`break\` when that fails.`);
  });

  test(`${file}: do ループの代わりに本体の最後の if と break を使い、continue を使わない（FR-004、FR-011）`, () => {
    const s = loops(file);
    has(s, 'For a body that must run at least once, do not write a `do` loop: put the `if` that leaves with `break` at the end of the body.');
    has(s, 'do not use `continue`, because it skips the check.');
  });

  test(`${file}: 回数や範囲が決まるループは for と ${range} を使い、for (; condition;) にしない（FR-002）`, () => {
    const s = loops(file);
    has(s, `Use \`for\` or ${range} when the count or the range of the loop is known.`);
    has(s, 'Do not turn a loop with a condition into `for (; condition;)`.');
  });
}

test('C++ の Loops: マクロの do { } while (0) は対象外である（FR-012）', () => {
  has(loops(CPP), 'The `do { } while (0)` that wraps the body of a macro is not a loop, and this section does not apply to it.');
});

test('C++ の Loops: すべての while を while (1) と書く規則は、プロジェクトの規則で公式規約に優先する（FR-006）', () => {
  has(loops(CPP), 'Writing every `while` loop as `while (1)`, with no condition and no `do` loop, is a project rule, and it takes precedence over the official guideline wherever they differ.');
});

// 日本語訳（FR-007）。
const loopsJa = (file) => sectionOf(read('rules-ja', file), 'ループ') ?? '';

for (const [file, { head, fetch }] of Object.entries(LANG)) {
  test(`${file} の訳: 条件つきの while と do ループを書かず、代わりの書き方がある（FR-007）`, () => {
    const s = loopsJa(file);
    has(s, '`while` ループは、すべてこの形で書く。');
    has(s, '条件つきの `while` も、`do` ループも書かない。');
    has(s, `\`${head}\``);
    has(s, `\`${fetch}\` のように、条件の中で値を取り出すループも、例外にしない。本体で値を取り出し、失敗したら \`break\` で抜ける。`);
    has(s, '本体を必ず 1 回は実行するときは、`do` ループを書かず、`break` で抜ける `if` を本体の最後に置く。');
    has(s, '`continue` を使わない。');
    has(s, '`for (; condition;)` に置き換えない。');
  });
}

test('C++ の訳: マクロは対象外で、この規則はプロジェクトの規則である（FR-006、FR-012）', () => {
  const s = loopsJa(CPP);
  has(s, 'マクロの本体を包む `do { } while (0)` は、ループではないので、この節の対象外である。');
  has(s, 'すべての `while` ループを `while (1)` と書き、条件つきの `while` と `do` ループを書かないのは、プロジェクトの規則で、公式規約と食い違うところでは、この規則が公式規約に優先する。');
});

test('CHANGELOG.md の 0.18.0 の節が、この規則と反映の方法を伝えている（FR-008）', () => {
  const changelog = readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8').replace(/\r\n/g, '\n');
  const section = changelog.split(/^## /m).find((p) => p.startsWith('0.18.0\n'));
  assert.ok(section, '0.18.0 の節がない');
  for (const s of ['機能 018', '`while (1)`', '`while (true)`', '条件つきの `while` と `do` ループは書きません', '/ludas-harness:setup']) has(section, s);
});
