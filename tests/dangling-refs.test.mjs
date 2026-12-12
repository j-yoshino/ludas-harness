import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR, listFiles } from './helpers.mjs';
import { KEPT_FILES } from './okf-helpers.mjs';

// 削除した rules のファイル名を、残るファイルや文書が参照していない（spec FR-006）。
const DELETED_NAME = /\b(git-workflow|patterns|performance|security|testing|hooks)\.md\b/;

const targets = () => {
  const t = KEPT_FILES.map((k) => join(PLUGIN_DIR, 'rules', k.file));
  t.push(join(PLUGIN_DIR, 'rules', 'index.md'), join(PLUGIN_DIR, 'rules', 'SOURCE.md'));
  for (const f of listFiles(join(ROOT, 'docs', 'rules-ja'))) t.push(join(ROOT, 'docs', 'rules-ja', f));
  t.push(join(ROOT, 'README.md'), join(PLUGIN_DIR, 'skills', 'setup', 'SKILL.md'));
  return t;
};

test('残る rules、index.md、SOURCE.md、訳、README、導入手順の案内が、削除したファイルを参照しない（FR-006）', () => {
  const hits = [];
  for (const p of targets()) {
    if (!existsSync(p)) continue;
    readFileSync(p, 'utf8').split('\n').forEach((line, i) => {
      if (DELETED_NAME.test(line)) hits.push(`${p.slice(ROOT.length + 1)}:${i + 1}: ${line.trim().slice(0, 70)}`);
    });
  }
  assert.deepEqual(hits, []);
});
