import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR, ROOT } from './helpers.mjs';

// 規則のファイルと訳に、名前の接頭辞（arg、r_、p_、m_ に大文字が続く形）を使った例が無い（機能 005 の FR-006、SC-008）。
export const PREFIX_PATTERN = /\b(?:arg|r_|p_|m_)[A-Z]\w*/g;
export const findPrefixes = (text) => text.match(PREFIX_PATTERN) || [];

test('検査の関数は、接頭辞を含む文字列を検知し、含まない文字列を検知しない', () => {
  for (const bad of ['const int argPlayerId', 'const std::string& r_ArgName', 'AActor* p_ArgTarget', 'VkInstance m_Instance{};']) {
    assert.ok(findPrefixes(bad).length > 0, bad);
  }
  for (const good of ['const int playerId', 'const std::string& name', 'AActor* target', 'VkInstance instance{};', 'the argument list']) {
    assert.deepEqual(findPrefixes(good), [], good);
  }
});

for (const file of ['common', 'cpp', 'csharp', 'go', 'rust', 'unreal'].map((s) => `${s}/coding-style.md`).concat('unity/folder-layout.md')) {
  test(`${file} と訳に、名前の接頭辞を使った例が無い`, () => {
    for (const p of [join(PLUGIN_DIR, 'rules', file), join(ROOT, 'docs', 'rules-ja', file)]) {
      assert.deepEqual(findPrefixes(readFileSync(p, 'utf8')), [], p);
    }
  });
}
