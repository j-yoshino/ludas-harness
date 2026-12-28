import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR } from './helpers.mjs';
import { sectionOf } from './okf-helpers.mjs';

// while は無限ループと break だけで書く規則（機能 018）。
const read = (dir, f) => readFileSync(join(PLUGIN_DIR, dir, f), 'utf8').replace(/\r\n/g, '\n');
const CPP = 'cpp/coding-style.md';
const CS = 'csharp/coding-style.md';
const loops = (file) => sectionOf(read('rules', file), 'Loops') ?? '';
const has = (text, sentence) => assert.ok(text.includes(sentence), `節にない: ${sentence}`);

// 言語ごとに違うのは、無限ループの形、値を取り出す例、範囲のループの名前、リストのたどり方だけ。
const LANG = {
  [CPP]: { head: 'while (1)', fetch: 'while (std::getline(stream, line))', range: 'range-`for`', rangeJa: '範囲 `for`', next: 'the `next` pointers', nextJa: '`next` ポインター' },
  [CS]: { head: 'while (true)', fetch: 'while (reader.Read())', range: '`foreach`', rangeJa: '`foreach`', next: 'the `Next` references', nextJa: '`Next` の参照' },
};

for (const [file, { head, fetch, range, next }] of Object.entries(LANG)) {
  test(`${file}: 条件つきの while と do ループを書かない（FR-001、FR-004）`, () => {
    const s = loops(file);
    has(s, `Write every \`while\` loop as \`${head}\`, including an infinite loop`);
    has(s, 'a `while` with a condition, such as `while (i < count)`, or a `do` loop');
    has(s, 'leave with `break` or `return`');
  });

  test(`${file}: 値を取り出すループも例外でなく、本体で取り出して break する（FR-004）`, () => {
    has(loops(file), `A loop that reads from a stream or a reader, or fetches a value in its condition, such as \`${fetch}\`, is no exception: write it as \`${head}\`, not as a \`for\`, fetch the value in the body, and leave with \`break\` when that fails.`);
  });

  test(`${file}: do ループの代わりに本体の最後の if と break を使い、continue を使わない（FR-004、FR-011）`, () => {
    const s = loops(file);
    has(s, 'For a body that must run at least once, put the `if` that leaves with `break` at the end of the body.');
    has(s, 'do not use `continue`, because it skips the check.');
  });

  test(`${file}: 範囲は ${range}、初期化と条件と更新を書けるループは for を使い、更新のない for を書かない（FR-002）`, () => {
    const s = loops(file);
    has(s, `Use ${range} to visit each element of a range.`);
    has(s, `Use \`for\` when the initialization, the condition and the update of one loop variable can all be written in its three parts, as when counting or when following ${next} of a list.`);
    has(s, `Otherwise write \`${head}\`.`);
    has(s, 'Do not write a `for` that has a condition and no update, such as `for (; condition;)`.');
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

for (const [file, { head, fetch, rangeJa, nextJa }] of Object.entries(LANG)) {
  test(`${file} の訳: 条件つきの while と do ループを書かず、代わりの書き方がある（FR-007）`, () => {
    const s = loopsJa(file);
    has(s, `\`while\` ループは、すべて \`${head}\` と書く。`);
    has(s, '`while (i < count)` のような条件つきの `while`、`do` ループは書かず');
    has(s, `\`${fetch}\` のように条件の中で値を取り出すループも、例外にしない。\`for\` ではなく \`${head}\` で書き、本体で値を取り出し、失敗したら \`break\` で抜ける。`);
    has(s, '本体を必ず 1 回は実行するときは、`break` で抜ける `if` を本体の最後に置く。');
    has(s, '`break` か `return` で抜ける。');
    has(s, '`continue` を使わない。');
    has(s, `範囲の要素を順にたどるときは、${rangeJa} を使う。`);
    has(s, `リストの ${nextJa}をたどる`);
    has(s, '`for (; condition;)` のような、条件があって更新のない `for` は書かない。');
  });
}

test('C++ の訳: ES.73 の while も while (1) と break で書く（FR-005、FR-007）', () => {
  has(loopsJa(CPP), '- `core-guidelines.md` の ES.73 の `while` ループも、`while (1)` と `break` で書く。');
});

// コード例の確認。悪い例（// Bad から // Good まで）を除いて、条件つきの while と do を探す。
const forbidden = (body) => {
  const rest = body.replace(/\/\/ Bad[\s\S]*?(?=\/\/ Good|$)/g, '');
  return /\bwhile\s*\((?!(1|true)\))/.test(rest) || /\bdo\s*\{/.test(rest);
};

test('コード例の確認が、条件つきの while と do を見つけ、悪い例は除く', () => {
  assert.ok(forbidden('while (i < count)\n{\n}\n'));
  assert.ok(forbidden('do\n{\n} while (1);\n'));
  assert.ok(forbidden('// Bad\nx();\n// Good\nwhile (ok)\n{\n}\n'));
  assert.ok(!forbidden('// Bad\nwhile (ok)\n{\n}\n// Good\nwhile (1)\n{\n}\n'));
});

test('rules/cpp と rules/csharp のコード例に、悪い例のほかの条件つきの while と do がない（FR-001、FR-004）', () => {
  for (const dir of ['cpp', 'csharp']) {
    for (const f of readdirSync(join(PLUGIN_DIR, 'rules', dir)).filter((n) => n.endsWith('.md'))) {
      for (const m of read('rules', `${dir}/${f}`).matchAll(/^```\w*\n([\s\S]*?)^```$/gm)) {
        assert.ok(!forbidden(m[1]), `${dir}/${f}: ${m[1]}`);
      }
    }
  }
});

test('C++ の訳: マクロは対象外で、この規則はプロジェクトの規則である（FR-006、FR-012）', () => {
  const s = loopsJa(CPP);
  has(s, 'マクロの本体を包む `do { } while (0)` は、ループではないので、この節の対象外である。');
  has(s, 'すべての `while` ループを `while (1)` と書き、条件つきの `while` と `do` ループを書かないのは、プロジェクトの規則で、公式規約と食い違うところでは、この規則が公式規約に優先する。');
});

test('CHANGELOG.md の 0.18.0 の節が、この規則と反映の方法を伝えている（FR-008）', () => {
  const changelog = readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8').replace(/\r\n/g, '\n');
  const section = changelog.split(/^## /m).find((p) => p.startsWith('0.18.0\n'));
  assert.ok(section, '0.18.0 の節がない');
  for (const s of ['機能 018', '`while (1)`', '`while (true)`', '条件つきの `while` と `do` ループは書きません', '更新を書けるときは `for`', '/ludas-harness:setup']) has(section, s);
});
