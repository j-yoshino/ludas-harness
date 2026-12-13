import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { sectionOf } from './okf-helpers.mjs';

// Go の要約の中の食い違い（アンダースコアの禁止と、フラグ名の snake_case）を、規則のファイルで解く。
test('Go: フラグ名は snake_case で、アンダースコアの禁止の例外', () => {
  const text = readFileSync(join(PLUGIN_DIR, 'rules', 'go/coding-style.md'), 'utf8').replace(/\r\n/g, '\n');
  const s = sectionOf(text, 'Flag Names');
  assert.match(s, /snake_case/);
  assert.match(s, /exception to the ban on underscores/i);
});
