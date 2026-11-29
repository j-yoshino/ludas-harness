import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR, makeProject, runCli, listFiles, cleanup } from './helpers.mjs';

after(cleanup);

const DENY = JSON.parse(readFileSync(join(PLUGIN_DIR, 'config', 'deny.json'), 'utf8')).deny;
const GOOD = {
  settings: { enabledPlugins: { 'anvil-harness@anvil-marketplace': true }, permissions: { deny: DENY } },
  files: { '.specify/memory/constitution.md': '# c\n' },
};
const check = (project) => runCli(['check-anvil', '--project', project]);

test('3つがすべて満たされていれば、ok: true で missing が空（US3 の2）', () => {
  const r = check(makeProject(GOOD));
  assert.equal(r.code, 0);
  assert.equal(r.json.ok, true);
  assert.deepEqual(r.json.missing, []);
});

test('enabledPlugins に anvil-harness がなければ、不足に入る', () => {
  const r = check(makeProject({ ...GOOD, settings: { permissions: { deny: DENY } } }));
  assert.equal(r.code, 0);
  assert.equal(r.json.ok, false);
  assert.equal(r.json.missing.length, 1);
  assert.match(r.json.missing[0], /anvil-harness@anvil-marketplace/);
});

test('anvil-harness が false（無効）でも、不足に入る', () => {
  const r = check(makeProject({ ...GOOD, settings: { enabledPlugins: { 'anvil-harness@anvil-marketplace': false }, permissions: { deny: DENY } } }));
  assert.equal(r.json.ok, false);
});

test('.specify/ がなければ、不足に入る', () => {
  const r = check(makeProject({ settings: GOOD.settings }));
  assert.equal(r.json.ok, false);
  assert.equal(r.json.missing.length, 1);
  assert.match(r.json.missing[0], /\.specify\//);
});

test('permissions.deny に項目が欠けていれば、欠けた項目ごとに不足に入る', () => {
  const r = check(makeProject({ ...GOOD, settings: { enabledPlugins: GOOD.settings.enabledPlugins, permissions: { deny: DENY.slice(2) } } }));
  assert.equal(r.json.ok, false);
  assert.equal(r.json.missing.length, 2);
  assert.ok(r.json.missing.some((m) => m.includes(DENY[0])));
  assert.ok(r.json.missing.some((m) => m.includes(DENY[1])));
});

test('settings.json がなければ、3つの不足がすべて出る（US3 の1）', () => {
  const r = check(makeProject());
  assert.equal(r.json.ok, false);
  assert.ok(r.json.missing.length >= 3);
});

test('settings.json が壊れていても、終了コード 0 で、不足として報告する', () => {
  const r = check(makeProject({ ...GOOD, settings: '{ broken' }));
  assert.equal(r.code, 0);
  assert.equal(r.json.ok, false);
});

test('何も書き込まない（FR-010）', () => {
  const project = makeProject();
  check(project);
  assert.deepEqual(listFiles(project), []);
});
