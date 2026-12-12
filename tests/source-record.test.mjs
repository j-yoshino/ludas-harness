import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join, dirname, normalize } from 'node:path';
import { PLUGIN_DIR, listFiles } from './helpers.mjs';
import { KEPT_FILES, DELETED_FILES, ECC_PATTERN } from './okf-helpers.mjs';

// 機能 003: ECC 由来の rules を廃止した。出どころ記録は、公式規約の要約のものだけが残る（FR-001、FR-003）。
const RULES_DIR = join(PLUGIN_DIR, 'rules');
const SOURCE = join(RULES_DIR, 'SOURCE.md');

const source = () => readFileSync(SOURCE, 'utf8').replace(/\r\n/g, '\n');

test('SOURCE.md がある', () => {
  assert.ok(existsSync(SOURCE));
});

test('廃止した 21 ファイルは、rules/ にない（FR-001）', () => {
  assert.equal(DELETED_FILES.length, 21);
  const left = DELETED_FILES.filter((f) => existsSync(join(RULES_DIR, f)));
  assert.deepEqual(left, []);
});

test('残る 12 ファイルが、rules/ にある（FR-001）', () => {
  assert.equal(KEPT_FILES.length, 12);
  const missing = KEPT_FILES.map((k) => k.file).filter((f) => !existsSync(join(RULES_DIR, f)));
  assert.deepEqual(missing, []);
});

test('rules/ の .md は、残る 12 ファイルと、index.md、SOURCE.md の、計 14 ファイルである（SC-002）', () => {
  const mds = listFiles(RULES_DIR).filter((f) => f.endsWith('.md')).sort();
  assert.deepEqual(mds, [...KEPT_FILES.map((k) => k.file), 'index.md', 'SOURCE.md'].sort());
});

test('SOURCE.md に、ECC の記録（コピー元、取り込み一覧、除外、手直し、更新の手順、MIT）がない（FR-003）', () => {
  const text = source();
  for (const h of ['## コピー元', '## 取り込んだファイル', '## 除外したファイル', '## 取り込み時の手直し', '## ECC の新しい版を取り込むとき', '## ライセンス']) {
    assert.ok(!text.includes(h), `ECC の記録の節が残っている: ${h}`);
  }
  assert.doesNotMatch(text, /MIT License|Copyright \(c\)|Permission is hereby granted/);
  assert.doesNotMatch(text, ECC_PATTERN);
});

test('rules の中の相対リンクは、rules の中の実在するファイルを指す（FR-018、CHK016）', () => {
  const bad = [];
  for (const f of listFiles(RULES_DIR).filter((x) => x.endsWith('.md'))) {
    const text = readFileSync(join(RULES_DIR, f), 'utf8');
    for (const m of text.matchAll(/\]\(([^)#\s]+)(?:#[^)]*)?\)/g)) {
      const target = m[1];
      if (/^[a-z][a-z0-9+.-]*:/i.test(target)) continue; // URL
      if (!existsSync(normalize(join(RULES_DIR, dirname(f), target)))) bad.push(`${f} -> ${target}`);
    }
  }
  assert.deepEqual(bad, []);
});

// ---- 公式規約の出どころ記録（機能 002 から引き継ぐ。FR-021、SC-006）
const OFFICIAL_SOURCES = [
  { file: 'cpp/core-guidelines.md', url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines' },
  { file: 'csharp/ms-identifier-names.md', url: 'https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/identifier-names' },
  { file: 'csharp/ms-coding-conventions.md', url: 'https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/coding-conventions' },
  { file: 'unity/unity-style.md', url: 'https://unity.com/ja/how-to/naming-and-code-style-tips-c-scripting-unity' },
  { file: 'unreal/epic-coding-standard.md', url: 'https://dev.epicgames.com/documentation/unreal-engine/epic-cplusplus-coding-standard-for-unreal-engine' },
  { file: 'rust/api-guidelines-naming.md', url: 'https://rust-lang.github.io/api-guidelines/naming.html' },
  { file: 'go/google-style.md', url: 'https://google.github.io/styleguide/go/' },
];

const section = (text, heading) => {
  const start = text.indexOf(heading);
  assert.ok(start >= 0, `節がない: ${heading}`);
  const rest = text.slice(start + heading.length);
  const next = rest.search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next);
};

test('SOURCE.md の「公式規約」の節に、7つの出典の URL、ライセンス、取得した日、要約ファイルがある（FR-021、SC-006）', () => {
  const sec = section(source(), '## 公式規約\n');
  for (const o of OFFICIAL_SOURCES) {
    assert.ok(sec.includes(o.url), `URL がない: ${o.url}`);
    assert.ok(sec.includes(`\`${o.file}\``), `要約ファイルがない: ${o.file}`);
  }
  const rows = sec.split('\n').filter((l) => l.startsWith('|') && l.includes('https://'));
  assert.equal(rows.length, 7);
  for (const r of rows) {
    assert.match(r, /\d{4}-\d{2}-\d{2}/, `取得した日がない: ${r.slice(0, 60)}`);
    assert.match(r, /CC BY|Apache|MIT|ライセンス|licen[cs]e/i, `ライセンスの記述がない: ${r.slice(0, 60)}`);
  }
});

test('SOURCE.md に、「公式規約を見直すとき」の手順がある', () => {
  assert.ok(source().includes('## 公式規約を見直すとき'));
});

test('SOURCE.md に、index.md と SOURCE.md が導入先に入らないことが書かれている（FR-012）', () => {
  assert.match(source(), /index\.md/);
  assert.match(source(), /導入先/);
});
