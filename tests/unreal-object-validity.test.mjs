import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR } from './helpers.mjs';

// 機能 017: UObject の有効性は IsValid() で判定する（specs/017-unreal-isvalid-rule/contracts/rules-text.md）
const lf = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const contract = lf(join(ROOT, 'specs', '017-unreal-isvalid-rule', 'contracts', 'rules-text.md'));
// 契約の中の、4 つのバッククォートで囲んだ n 番目の文章（0 = 英語、1 = 日本語）
const block = (n) => [...contract.matchAll(/^````markdown\n([\s\S]*?)\n````$/gm)][n][1];

test('英語の rules は、契約の "Object Validity" の節を、"Object Creation" の次に持つ（機能 017 の FR-001〜FR-004）', () => {
  const t = lf(join(PLUGIN_DIR, 'rules', 'unreal', 'coding-style.md'));
  assert.ok(t.includes(`${block(0)}\n\n## Parameters\n`));
  assert.ok(t.indexOf('## Object Creation\n') < t.indexOf('## Object Validity\n'));
});

test('日本語訳は、契約の「オブジェクトの有効性」の節と、Widgets の IsValid() の判定を持つ（機能 017 の FR-007）', () => {
  const t = lf(join(PLUGIN_DIR, 'rules-ja', 'unreal', 'coding-style.md'));
  assert.ok(t.includes(`${block(1)}\n\n## 引数\n`));
  assert.ok(t.includes('使う前に `IsValid()` で判定する。'));
  assert.ok(!t.includes('使う前に `nullptr` を確認する。'));
});

test('CHANGELOG.md の 0.17.0 の項目が、IsValid() の判定と、setup の再実行で反映されることを伝える（機能 017 の FR-008）', () => {
  const log = lf(join(ROOT, 'CHANGELOG.md'));
  const i = log.indexOf('\n## 0.17.0\n');
  assert.ok(i >= 0, '0.17.0 の項目がない');
  const rest = log.slice(i + 1);
  const next = rest.indexOf('\n## ', 4);
  const entry = next < 0 ? rest : rest.slice(0, next);
  assert.ok(entry.includes('`IsValid()`'));
  assert.ok(entry.includes('/ludas-harness:setup'));
  assert.doesNotMatch(entry, /\bECC\b/);
});
