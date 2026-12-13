import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';

// 公式規約の要約 7 ファイルと Go の coding-style.md は、機能 004 で変えない（spec FR-007、FR-009、SC-003）。
// 値は、機能 004 の開始時点の、LF にそろえた全文の SHA-256。変えるときは、spec の FR-009 を先に直す。
const SNAPSHOT = {
  'cpp/core-guidelines.md': '69ee763778c90b7d943ae200042f99bdff4d89d43f5d54306f75528cec440e22',
  'csharp/ms-coding-conventions.md': 'ff88b0a7a5c69122c12aa775f031e3d41a9ea1505447a99ce59222e73102ea93',
  'csharp/ms-identifier-names.md': 'f0315a8a143d6a640d8373d0dee924abfdb28c89364f7a9a51540d8768f514c3',
  'go/google-style.md': 'f170c705e0988092817083d94329c16ed7d5d387e5ebcac41cdba0ca2d9db3a6',
  'rust/api-guidelines-naming.md': '725eb6b76723455e728d1c20e4d3373ec893954023de294553c16c79639073f4',
  'unity/unity-style.md': '71e40dc22644cfed0fd232434c508f09e71eba9b9c442bd63a6bed2362b30640',
  'unreal/epic-coding-standard.md': 'eda34140bbee0f474ba4c358d629f7bd51092a136dde6bbea6822e9a64e222d5',
  'go/coding-style.md': 'db4e335dde8bd084729140cf0f13c35ddfacd023e94db51297c8348f8ca5541c'
};

for (const [file, sha] of Object.entries(SNAPSHOT)) {
  test(`${file}: 本文が、機能 004 の開始時点から変わっていない`, () => {
    const lf = readFileSync(join(PLUGIN_DIR, 'rules', file), 'utf8').replace(/\r\n/g, '\n');
    assert.equal(createHash('sha256').update(lf, 'utf8').digest('hex'), sha);
  });
}
