// テスト用の補助。外部パッケージは使わない（node の標準モジュールのみ）。
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, existsSync, rmSync, readdirSync, statSync, copyFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname, resolve } from 'node:path';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

export const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const PLUGIN_DIR = join(ROOT, 'plugins', 'ludas-harness');
export const CLI = join(PLUGIN_DIR, 'scripts', 'ludas-rules.mjs');

const created = [];

function tmp(prefix) {
  const dir = mkdtempSync(join(tmpdir(), prefix));
  created.push(dir);
  return dir;
}

export function write(dir, rel, content) {
  const p = join(dir, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, content);
  return p;
}

export function read(dir, rel) {
  return readFileSync(join(dir, rel), 'utf8');
}

export function exists(dir, rel) {
  return existsSync(join(dir, rel));
}

/** ディレクトリ配下のファイルを、相対パス（/ 区切り）の配列で返す。 */
export function listFiles(dir, base = dir) {
  if (!existsSync(dir)) return [];
  const out = [];
  for (const name of readdirSync(dir)) {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) out.push(...listFiles(p, base));
    else out.push(p.slice(base.length + 1).split('\\').join('/'));
  }
  return out.sort();
}

/** 対象プロジェクトの状態を、一時ディレクトリに作る。 */
export function makeProject({ settings, files = {} } = {}) {
  const dir = tmp('ludas-project-');
  if (settings !== undefined) {
    write(dir, '.claude/settings.json', typeof settings === 'string' ? settings : JSON.stringify(settings, null, 2));
  }
  for (const [rel, content] of Object.entries(files)) write(dir, rel, content);
  return dir;
}

export const DEFAULT_RULES = {
  'common/a.md': '# common a\n',
  'common/b.md': '# common b\n',
  'cpp/c.md': '# cpp c\n',
  'csharp/s.md': '# csharp s\n',
  'rust/r.md': '# rust r\n',
  'go/g.md': '# go g\n',
  'unity/u.md': '# unity u\n',
  'unreal/r.md': '# unreal r\n',
};

/** 偽のプラグインの日本語訳。DEFAULT_RULES と 1 対 1 で、内容は訳であることが分かる別の文にする。 */
export const DEFAULT_TRANSLATIONS = Object.fromEntries(
  Object.keys(DEFAULT_RULES).map((k) => [k, `<!-- 訳: ${k} -->\n# 訳 ${k}\n`]),
);

/**
 * 小さな偽のプラグイン置き場を作る（本物の ECC の rules に依存しないテスト用）。
 * routes.json と deny.json は本物をコピーする。rules は渡された内容を使う。
 */
export function makePluginRoot({ rules = DEFAULT_RULES, version = '0.1.0', translations = DEFAULT_TRANSLATIONS } = {}) {
  const dir = tmp('ludas-plugin-');
  mkdirSync(join(dir, 'config'), { recursive: true });
  copyFileSync(join(PLUGIN_DIR, 'config', 'routes.json'), join(dir, 'config', 'routes.json'));
  copyFileSync(join(PLUGIN_DIR, 'config', 'deny.json'), join(dir, 'config', 'deny.json'));
  write(dir, '.claude-plugin/plugin.json', JSON.stringify({ name: 'ludas-harness', version }, null, 2));
  setRules(dir, rules);
  setTranslations(dir, translations);
  return dir;
}

/** 偽のプラグイン置き場の rules を、渡された内容に置き換える。 */
export function setRules(pluginRoot, rules) {
  rmSync(join(pluginRoot, 'rules'), { recursive: true, force: true });
  for (const [rel, content] of Object.entries(rules)) write(pluginRoot, `rules/${rel}`, content);
}

/** 偽のプラグイン置き場の日本語訳（rules-ja/）を、渡された内容に置き換える。 */
export function setTranslations(pluginRoot, translations) {
  rmSync(join(pluginRoot, 'rules-ja'), { recursive: true, force: true });
  for (const [rel, content] of Object.entries(translations)) write(pluginRoot, `rules-ja/${rel}`, content);
}

/** ludas-rules.mjs を子プロセスで実行し、標準出力の JSON を読み取る。 */
export function runCli(args, { pluginRoot } = {}) {
  const env = { ...process.env };
  if (pluginRoot) env.LUDAS_PLUGIN_ROOT = pluginRoot;
  else delete env.LUDAS_PLUGIN_ROOT;
  const r = spawnSync(process.execPath, [CLI, ...args], { encoding: 'utf8', env });
  let json = null;
  try {
    json = JSON.parse(r.stdout);
  } catch {
    json = null;
  }
  return { code: r.status, stdout: r.stdout, stderr: r.stderr, json };
}

/** 作った一時ディレクトリをすべて消す。 */
export function cleanup() {
  while (created.length) rmSync(created.pop(), { recursive: true, force: true });
}

export const RULES = '.claude/rules/ludas';
export const MANIFEST = `${RULES}/.manifest.json`;
export const TRANS = 'docs/ludas-rules-ja';
export const TRANS_MANIFEST = `${TRANS}/.manifest.json`;

export function readJson(dir, rel) {
  return JSON.parse(read(dir, rel));
}

/** apply を実行する（承認つきにするかは extra で渡す）。 */
export function apply(project, route, pluginRoot, extra = []) {
  return runCli(['apply', '--project', project, '--route', route, ...extra], { pluginRoot });
}

export function plan(project, route, pluginRoot) {
  return runCli(['plan', '--project', project, '--route', route], { pluginRoot });
}

/** plan の actions を { パス: 行動 } にする。 */
export function actionsOf(result) {
  return Object.fromEntries(result.json.actions.map((a) => [a.path, a.action]));
}
