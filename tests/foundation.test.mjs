import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { pathToFileURL } from 'node:url';
import { CLI, PLUGIN_DIR, makeProject, runCli, cleanup } from './helpers.mjs';

after(cleanup);

const lib = await import(pathToFileURL(CLI).href);

// ---- (a) 改行を LF にそろえたハッシュ（research R4）
test('同じ内容は、改行が CRLF でも LF でも同じハッシュになる', () => {
  assert.equal(lib.hashContent('a\r\nb\r\n'), lib.hashContent('a\nb\n'));
});

test('ハッシュは64桁の16進数である', () => {
  assert.match(lib.hashContent('x'), /^[0-9a-f]{64}$/);
});

test('空白だけの違いは、別のハッシュになる（変更とみなす: FR-017）', () => {
  assert.notEqual(lib.hashContent('a\n'), lib.hashContent('a \n'));
});

test('末尾の改行の有無は、別のハッシュになる（変更とみなす: FR-017）', () => {
  assert.notEqual(lib.hashContent('a\n'), lib.hashContent('a'));
});

test('BOM の有無は、別のハッシュになる（変更とみなす: FR-017）', () => {
  assert.notEqual(lib.hashContent('﻿a\n'), lib.hashContent('a\n'));
});

// ---- (b) 導入記録の読み込み（data-model の InstallManifest、FR-017 の判定できない状況）
test('導入記録がなければ null を返す', () => {
  assert.equal(lib.readManifest(makeProject()), null);
});

test('導入記録が壊れていれば null を返す', () => {
  const dir = makeProject({ files: { '.claude/rules/ludas/.manifest.json': '{ broken' } });
  assert.equal(lib.readManifest(dir), null);
});

test('導入記録の形式の版が1以外（知らない新しい版）なら null を返す', () => {
  const dir = makeProject({
    files: { '.claude/rules/ludas/.manifest.json': JSON.stringify({ schemaVersion: 2, route: 'unity', files: {} }) },
  });
  assert.equal(lib.readManifest(dir), null);
});

test('正しい導入記録は、そのまま読み込める', () => {
  const m = { schemaVersion: 1, harnessVersion: '0.1.0', route: 'unity', files: { 'common/a.md': 'abc' } };
  const dir = makeProject({ files: { '.claude/rules/ludas/.manifest.json': JSON.stringify(m) } });
  assert.deepEqual(lib.readManifest(dir), m);
});

// ---- (c) routes.json（data-model の Route）
const routes = JSON.parse(readFileSync(join(PLUGIN_DIR, 'config', 'routes.json'), 'utf8')).routes;
const byId = Object.fromEntries(routes.map((r) => [r.id, r]));

test('ルートは8つだけで、id は決められたとおりである（FR-001）', () => {
  assert.deepEqual(routes.map((r) => r.id).sort(), ['custom-cpp', 'custom-rust', 'server-cpp', 'server-csharp', 'server-go', 'server-rust', 'unity', 'unreal']);
});

test('ルートごとの rules のセットは、data-model の対応どおりである（FR-005）', () => {
  assert.deepEqual(byId.unity.ruleSets, ['common', 'csharp', 'unity']);
  assert.deepEqual(byId.unreal.ruleSets, ['common', 'cpp', 'unreal']);
  assert.deepEqual(byId['custom-cpp'].ruleSets, ['common', 'cpp']);
  assert.deepEqual(byId['custom-rust'].ruleSets, ['common', 'rust']);
  assert.deepEqual(byId['server-go'].ruleSets, ['common', 'go']);
  assert.deepEqual(byId['server-csharp'].ruleSets, ['common', 'csharp']);
  assert.deepEqual(byId['server-cpp'].ruleSets, ['common', 'cpp']);
  assert.deepEqual(byId['server-rust'].ruleSets, ['common', 'rust']);
});

test('rules/ 直下に、7つのセットが実在する（common、cpp、csharp、rust、go、unity、unreal）', () => {
  const dirs = readdirSync(join(PLUGIN_DIR, 'rules')).filter((n) => statSync(join(PLUGIN_DIR, 'rules', n)).isDirectory());
  assert.deepEqual([...dirs].sort(), ['common', 'cpp', 'csharp', 'go', 'rust', 'unity', 'unreal']);
});

test('ルートが指す rules のセットは、rules/ 直下に実在する', () => {
  const dirs = readdirSync(join(PLUGIN_DIR, 'rules')).filter((n) => statSync(join(PLUGIN_DIR, 'rules', n)).isDirectory());
  for (const r of routes) for (const set of r.ruleSets) assert.ok(dirs.includes(set), `${r.id}: ${set}`);
});

test('自作ゲームのルートには Vulkan の告知があり、エンジンのプラグインはない（FR-003・FR-013）', () => {
  for (const id of ['custom-cpp', 'custom-rust']) {
    assert.equal(byId[id].enginePlugin, null);
    assert.ok(byId[id].notices.some((n) => n.includes('Vulkan')), id);
  }
});

test('ゲームサーバーのルートは、エンジンのプラグインも Vulkan の告知も持たない（FR-004）', () => {
  for (const id of ['server-go', 'server-csharp', 'server-cpp', 'server-rust']) {
    assert.equal(byId[id].enginePlugin, null, id);
    assert.deepEqual(byId[id].notices, [], id);
  }
});

test('エンジンのプラグインを持つのは、Unity と Unreal のルートだけである（FR-003）', () => {
  assert.deepEqual(routes.filter((r) => r.enginePlugin).map((r) => r.id).sort(), ['unity', 'unreal']);
  assert.deepEqual(routes.filter((r) => r.notices.some((n) => n.includes('Vulkan'))).map((r) => r.id).sort(), ['custom-cpp', 'custom-rust']);
  assert.equal(byId.unity.enginePlugin.name, 'unity@unity-agent-plugin');
  assert.equal(byId.unity.enginePlugin.marketplaceSource, 'Unity-Technologies/unity-agent-plugin');
  assert.equal(byId.unreal.enginePlugin.name, 'unreal-engine-skills-for-claude-code@claude-plugins-official');
  assert.deepEqual(byId.unity.notices, []);
  assert.deepEqual(byId.unreal.notices, []);
});

// ---- (d) コマンドライン共通（contracts/ludas-rules-cli.md）
test('--project がなければ終了コード 1', () => {
  assert.equal(runCli(['plan', '--route', 'unity']).code, 1);
});

test('--project が存在しないパスなら終了コード 1', () => {
  assert.equal(runCli(['plan', '--project', join(PLUGIN_DIR, 'no-such-dir'), '--route', 'unity']).code, 1);
});

test('知らないコマンドなら終了コード 1', () => {
  assert.equal(runCli(['frobnicate', '--project', makeProject()]).code, 1);
});
