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

// 残す節の本文の全文（機能 003 の FR-002: 残す規則の内容は変えない）。この全文を変えるときは、spec の FR-002 を先に直す。
const KEPT_BODY = {
  "common/coding-style.md": "# Coding Style\n\n## Source File Format\n\nApplies to every source file, in every language:\n\n- Use UTF-8. Whether to add a BOM is decided by the language-specific rule (C++ and C# require it; Go and Rust forbid it).\n- End every file with a line break, so that the last line of the file is empty.\n\n## Grouping\n\n- Put a separator comment before each group of related functions and each group of related variables, so that the file reads in labelled sections.\n",
  "cpp/coding-style.md": "# C++ Coding Style\n\n## File Encoding\n\n- Save source files as UTF-8 **with a BOM**. Without it, MSVC and other tools that depend on the system code page can misread non-ASCII comments and string literals and show garbled text.\n\n## Comments\n\n- Write documentation comments in **XML format** (`/// <summary>`, `<param>`, `<returns>`), not in Doxygen format (`@brief`, `@param`, `\\brief`)\n",
  "csharp/coding-style.md": "# C# Coding Style\n\n## File Encoding\n\n- Save source files as UTF-8 **with a BOM**. Without it, Visual Studio and other tools that depend on the system code page can misread non-ASCII text and show garbled text.\n\n## Formatting\n\n- Implement a method whose body is a single expression with `=>` (expression-bodied member)\n\n```csharp\npublic int Area() => width * height;\n```\n",
  "go/coding-style.md": "# Go Coding Style\n\n## File Encoding\n\n- Save source files as UTF-8 **without** a BOM. The toolchain does not need one, and a BOM can break tools that read the file.\n",
  "rust/coding-style.md": "# Rust Coding Style\n\n## File Encoding\n\n- Save source files as UTF-8 **without** a BOM. The toolchain does not need one, and a BOM can break tools that read the file.\n"
};

test('5 つの coding-style.md は、残す規則の全文を、足した節のまえに、そのまま先頭に持つ（FR-002、機能 004 の FR-008。規則の内容を変えない）', () => {
  for (const [file, expected] of Object.entries(KEPT_BODY)) assert.ok(body(file).startsWith(expected), `${file}: 元の本文が先頭にそのままない`);
});
