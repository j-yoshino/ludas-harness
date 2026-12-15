// 更新の確認のテスト用の補助。配布元（GitHub の main）の代わりに、ローカルの HTTP サーバーを立てる。
import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { CLI, PLUGIN_DIR } from './helpers.mjs';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const P = 'plugins/ludas-harness';

/**
 * 偽の配布元を立てる。
 * files: { 'plugins/ludas-harness/rules/common/a.md': '本文', 'README.md': '…', … }（raw のパス → 本文）
 * mode: 'ok'（既定）| 'error'（すべて 500）| 'badjson'（すべて壊れた JSON）| 'treeError'（tree だけ 500）
 * missing: 404 にするパス（raw のパス）の一覧
 */
export async function startOrigin(files, { mode = 'ok', missing = [], truncated = false, extraTree = [], delayMs = 0 } = {}) {
  const server = createServer(async (req, res) => {
    if (delayMs) await new Promise((r) => setTimeout(r, delayMs));
    const url = new URL(req.url, 'http://x');
    if (mode === 'error') {
      res.statusCode = 500;
      return res.end('error');
    }
    if (mode === 'badjson') return res.end('{ 壊れた');
    if (url.pathname === '/tree') {
      if (mode === 'treeError') {
        res.statusCode = 500;
        return res.end('error');
      }
      if (mode === 'badjson') return res.end('{ 壊れた');
      const tree = [...Object.keys(files), ...extraTree].map((path) => ({ path, type: 'blob' }));
      return res.end(JSON.stringify({ tree, truncated }));
    }
    const key = decodeURIComponent(url.pathname.slice(1));
    if (missing.includes(key)) {
      res.statusCode = 404;
      return res.end('not found');
    }
    if (key in files) return res.end(files[key]);
    res.statusCode = 404;
    return res.end('not found');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const base = `http://127.0.0.1:${server.address().port}`;
  return {
    env: { LUDAS_UPDATE_RAW_BASE: base, LUDAS_UPDATE_TREE_URL: `${base}/tree` },
    close: () => new Promise((r) => server.close(r)),
  };
}

/** 閉じたポートを指す環境（接続できない場合）。 */
export const unreachableEnv = { LUDAS_UPDATE_RAW_BASE: 'http://127.0.0.1:1', LUDAS_UPDATE_TREE_URL: 'http://127.0.0.1:1/tree' };

/** CLI を非同期で実行する（同じプロセスのサーバーが、実行中に止まらないようにする）。 */
export function runCliAsync(args, env = {}) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [CLI, ...args], { env: { ...process.env, ...env } });
    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => (stdout += d));
    child.stderr.on('data', (d) => (stderr += d));
    child.on('close', (code) => {
      let json = null;
      try {
        json = JSON.parse(stdout);
      } catch {
        json = null;
      }
      resolve({ code, stdout, stderr, json });
    });
  });
}

/** 配布元の plugin.json の本文を、版だけ変えて作る。 */
export function pluginJson(version) {
  const real = JSON.parse(readFileSync(join(PLUGIN_DIR, '.claude-plugin', 'plugin.json'), 'utf8'));
  return JSON.stringify({ ...real, version });
}

export { P };
