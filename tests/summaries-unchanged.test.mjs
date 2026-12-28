import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';

// 公式規約の要約 7 ファイルと Go の coding-style.md は、機能 004 で変えない（spec FR-007、FR-009、SC-003）。
// あとの機能で意図して変えた行は、その行の上の注記に従う。
// 値は、機能 004 の開始時点の、LF にそろえた全文の SHA-256。変えるときは、spec の FR-009 を先に直す。
const SNAPSHOT = {
  // 機能 016 で ES.72、ES.73 と取得した日を意図して変えたため、新しい値にした
  'cpp/core-guidelines.md': '487c9d1a537f66f3782df78377de541f019a5ba92c1873e3d3e33f156e712649',
  'csharp/ms-coding-conventions.md': 'ff88b0a7a5c69122c12aa775f031e3d41a9ea1505447a99ce59222e73102ea93',
  'csharp/ms-identifier-names.md': 'f0315a8a143d6a640d8373d0dee924abfdb28c89364f7a9a51540d8768f514c3',
  'go/google-style.md': 'f170c705e0988092817083d94329c16ed7d5d387e5ebcac41cdba0ca2d9db3a6',
  'rust/api-guidelines-naming.md': '725eb6b76723455e728d1c20e4d3373ec893954023de294553c16c79639073f4',
  'unity/unity-style.md': '71e40dc22644cfed0fd232434c508f09e71eba9b9c442bd63a6bed2362b30640',
  'unreal/epic-coding-standard.md': 'eda34140bbee0f474ba4c358d629f7bd51092a136dde6bbea6822e9a64e222d5',
  'rust/coding-style.md': 'f7f168a563b7210068fcedf89d2a20afa5fc47b0ea8df442c1058a856a940b67'
};

for (const [file, sha] of Object.entries(SNAPSHOT)) {
  test(`${file}: 本文が、機能 004 の開始時点から変わっていない`, () => {
    const lf = readFileSync(join(PLUGIN_DIR, 'rules', file), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(createHash('sha256').update(lf, 'utf8').digest('hex'), sha);
  });
}

// 機能 004 の完了時点の、4 つの coding-style.md の本文（フロントマターを除く、LF にそろえた全文）。
// 機能 005 は、節を後ろに足すだけなので、先頭の N 文字は変わらない（spec FR-009）。値は [長さ, SHA-256]。
const BODY_PREFIX = {
  'go/coding-style.md': [164, 'a3240fefc3d269043ffa5b7197bf79bf7894e751c1c13bccd1d21ef5ca8296ac'],
  'common/coding-style.md': [2970, 'd33f233a74429e5ac47afa60e965041f2a7daa7cc8047e3e0cf2faec9ea28025'],
  'cpp/coding-style.md': [1295, 'e76a57d283fb3fd868dfabf19f01f0920a58fe8caee2eb3d9463fd09f619522f'],
  'csharp/coding-style.md': [1331, 'ce36cd726b715e14aba320ec10ee5ed9440bf36c5d1c3412f368730fb34e66c5'],
  'unreal/coding-style.md': [722, 'c5e6dd7becad97ca762f81910d92e673ec9511b77c86a694e0ec0a6fdabb024f']
};

const bodyOf = (t) => t.replace(/^---\n[\s\S]*?\n---\n/, '');

for (const [file, [length, sha]] of Object.entries(BODY_PREFIX)) {
  test(`${file}: 機能 004 の完了時点の本文が、先頭にそのまま残っている（FR-009）`, () => {
    const lf = readFileSync(join(PLUGIN_DIR, 'rules', file), 'utf8').replace(/\r\n/g, '\n');
    const head = bodyOf(lf).slice(0, length);
    assert.equal(head.length, length, '本文が短くなっている');
    assert.equal(createHash('sha256').update(head, 'utf8').digest('hex'), sha);
  });
}
