import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR, makeProject, plan, apply, listFiles, RULES, cleanup } from './helpers.mjs';
import { ROUTE_FILES } from './okf-helpers.mjs';

after(cleanup);

// 本物の rules を使い、8 ルートで入るファイルを確かめる（spec FR-005、FR-012、SC-004）。
// 既存の plan-apply.test.mjs は偽の rules を使うので、本物のファイルの組み合わせは、ここで確かめる。
const routes = JSON.parse(readFileSync(join(PLUGIN_DIR, 'config', 'routes.json'), 'utf8')).routes;

test('routes.json の 8 ルートが、期待の一覧と同じ ID である', () => {
  assert.deepEqual(routes.map((r) => r.id).sort(), Object.keys(ROUTE_FILES).sort());
});

for (const [route, files] of Object.entries(ROUTE_FILES)) {
  test(`${route}: plan は、期待の ${files.length} ファイルだけを add にする（FR-005）`, () => {
    const r = plan(makeProject(), route);
    assert.equal(r.code, 0);
    assert.deepEqual(r.json.actions.map((a) => a.path).sort(), [...files].sort());
    assert.ok(r.json.actions.every((a) => a.action === 'add'));
    assert.equal(r.json.requiresApproval, false);
  });

  test(`${route}: index.md と SOURCE.md は、plan にも導入先にも入らない（FR-012）`, () => {
    const p = plan(makeProject(), route);
    assert.ok(!p.json.actions.some((a) => a.path === 'index.md' || a.path === 'SOURCE.md' || a.path.endsWith('/index.md')));
    const project = makeProject();
    const a = apply(project, route);
    assert.equal(a.code, 0);
    const installed = listFiles(join(project, RULES)).filter((f) => f !== '.manifest.json');
    assert.deepEqual(installed.sort(), [...files].sort());
  });
}
