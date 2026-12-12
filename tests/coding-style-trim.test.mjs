import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { CODING_STYLE_HEADINGS } from './okf-helpers.mjs';

// 5 つの coding-style.md は、ECC の文を除いて、ユーザー自身の規則だけを残す（spec FR-002、contracts §4a）。
const read = (f) => readFileSync(join(PLUGIN_DIR, 'rules', f), 'utf8').replace(/\r\n/g, '\n');
const body = (f) => read(f).replace(/^---\n[\s\S]*?\n---\n/, '');
const headings = (f) => [...body(f).matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
const section = (f, h) => {
  const t = body(f);
  const start = t.indexOf(`## ${h}\n`);
  assert.ok(start >= 0, `${f}: 節がない: ${h}`);
  const rest = t.slice(start);
  const next = rest.slice(3).search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next + 3);
};

for (const [file, want] of Object.entries(CODING_STYLE_HEADINGS)) {
  test(`${file}: ## の見出しは、${want.join('、')} だけである（FR-002）`, () => {
    assert.deepEqual(headings(file), want);
  });

  test(`${file}: 「This file extends」の行がない（ECC の文）（FR-002）`, () => {
    assert.doesNotMatch(read(file), /^> This file extends/m);
  });
}

test('common: 「Source File Format」に UTF-8 と最終行の空行、「Grouping」に区切りコメントの規則がある', () => {
  const sf = section('common/coding-style.md', 'Source File Format');
  assert.match(sf, /UTF-8/);
  assert.match(sf, /last line of the file is empty/);
  assert.match(section('common/coding-style.md', 'Grouping'), /separator comment/);
});

test('C++: 「Comments」に XML 形式（/// <summary>）の規則がある', () => {
  assert.match(section('cpp/coding-style.md', 'Comments'), /\/\/\/ <summary>/);
});

test('C#: 「Formatting」に => の規則とコード例だけがあり、dotnet format と using の行がない', () => {
  const s = section('csharp/coding-style.md', 'Formatting');
  assert.match(s, /`=>`/);
  assert.match(s, /public int Area\(\) => width \* height;/);
  assert.doesNotMatch(s, /dotnet format/);
  assert.doesNotMatch(s, /using/);
});

for (const [file, bom] of [['cpp/coding-style.md', true], ['csharp/coding-style.md', true], ['go/coding-style.md', false], ['rust/coding-style.md', false]]) {
  test(`${file}: 「File Encoding」に UTF-8 と BOM の規則がある（${bom ? 'BOM つき' : 'BOM なし'}）`, () => {
    const s = section(file, 'File Encoding');
    assert.match(s, /UTF-8/);
    assert.match(s, bom ? /with a BOM/ : /without\*\* a BOM/);
  });
}
