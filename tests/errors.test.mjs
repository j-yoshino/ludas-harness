import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { rmSync } from 'node:fs';
import { join } from 'node:path';
import { RULES, MANIFEST, makeProject, makePluginRoot, runCli, plan, apply, exists, cleanup } from './helpers.mjs';

after(cleanup);

// 想定外のエラー（入出力の失敗など）でも、標準出力に JSON を1つ出し、終了コード 1 にする
// （contracts/ludas-rules-cli.md の共通の規則）。スタックトレースは出さない。
function assertJsonError(r) {
  assert.equal(r.code, 1);
  assert.equal(typeof r.json?.error, 'string', `標準出力が JSON でない: ${r.stdout}`);
  assert.doesNotMatch(r.stderr, /\n\s+at .*\(.*\)/, 'スタックトレースが出ている');
}

test('apply の書き込みに失敗しても、JSON の error と終了コード 1 を返し、導入記録は作られない（CHK005）', () => {
  const project = makeProject({ files: { [`${RULES}/common`]: 'これはディレクトリであるべき場所にあるファイル' } });
  const r = apply(project, 'unity', makePluginRoot());
  assertJsonError(r);
  assert.equal(exists(project, MANIFEST), false);
});

test('プラグイン側の設定が読めなくても、JSON の error と終了コード 1 を返す', () => {
  const root = makePluginRoot();
  rmSync(join(root, 'config', 'routes.json'));
  assertJsonError(plan(makeProject(), 'unity', root));
});

test('settings.json が読めないときの merge-deny も、JSON の error と終了コード 1 を返す', () => {
  const project = makeProject({ settings: '{ broken' });
  assertJsonError(runCli(['merge-deny', '--project', project]));
});
