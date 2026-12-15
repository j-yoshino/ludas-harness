import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR, listFiles } from './helpers.mjs';
import { ECC_PATTERN } from './okf-helpers.mjs';

// ECC を名指しする記述は、プラグイン、日本語訳、README に残さない（spec FR-004、SC-001）。
// GLOSSARY.md、docs/adr/、specs/ は、保守のための決定の記録なので、範囲に含めない。
const scoped = () => {
  const files = [];
  for (const f of listFiles(PLUGIN_DIR)) files.push(join(PLUGIN_DIR, f));
  for (const f of listFiles(join(PLUGIN_DIR, 'rules-ja'))) files.push(join(PLUGIN_DIR, 'rules-ja', f));
  files.push(join(ROOT, 'README.md'));
  return files;
};

test('plugins/（rules-ja/ を含む）、README.md に、ECC を名指しする記述がない（FR-004、SC-001）', () => {
  const hits = [];
  for (const p of scoped()) {
    if (!existsSync(p)) continue;
    readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
      if (ECC_PATTERN.test(line)) hits.push(`${p.slice(ROOT.length + 1)}:${i + 1}: ${line.trim().slice(0, 60)}`);
    });
  }
  assert.deepEqual(hits, []);
});

test('確認の範囲に、プラグイン、日本語訳、README が含まれている（範囲が空にならない）', () => {
  const files = scoped().map((p) => p.slice(ROOT.length + 1).split('\\').join('/'));
  assert.ok(files.some((f) => f.startsWith('plugins/ludas-harness/rules/')));
  assert.ok(files.some((f) => f.startsWith('plugins/ludas-harness/rules-ja/')));
  assert.ok(files.includes('README.md'));
});
