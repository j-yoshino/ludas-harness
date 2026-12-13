#!/usr/bin/env node
// ludas-harness: rules の導入・更新と、止める設定の追記を、決まった手順で行う。
// 入出力は specs/001-game-dev-harness/contracts/ludas-rules-cli.md に従う。
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MANIFEST_SCHEMA_VERSION = 1;
const COMMANDS = new Set(['check-anvil', 'plan', 'apply', 'merge-deny']);

/** 利用者に伝えるエラー。extra は、JSON の出力にそのまま足す（例: completed）。 */
class CliError extends Error {
  constructor(message, extra = {}) {
    super(message);
    this.extra = extra;
  }
}

function describeError(e) {
  return e instanceof CliError ? e.message : `想定外のエラー: ${e.code ? `${e.code}: ` : ''}${e.message}`;
}

/** 改行を LF にそろえてから SHA-256 を計算する。空白、末尾の改行、BOM の違いはそろえない（FR-017）。 */
export function hashContent(content) {
  const bytes = Buffer.isBuffer(content) ? content : Buffer.from(content, 'utf8');
  const lf = Buffer.from(bytes.toString('latin1').replace(/\r\n/g, '\n'), 'latin1');
  return createHash('sha256').update(lf).digest('hex');
}

export function rulesDirOf(project) {
  return join(project, '.claude', 'rules', 'ludas');
}

export function manifestPath(project) {
  return join(rulesDirOf(project), '.manifest.json');
}

/**
 * 導入記録のキー（rules/ludas からの相対パス）として安全か。
 * 導入記録は、リポジトリに入る（他人が作れる）ので、信頼できないデータとして扱う。
 * `..`、絶対パス、`\`、`:`、`.md` 以外は、決して受け付けない。
 */
export function isSafeRuleKey(key) {
  if (typeof key !== 'string' || !key.endsWith('.md')) return false;
  if (key.includes('\\') || key.includes(':') || key.includes('\0') || key.startsWith('/')) return false;
  return key.split('/').every((seg) => seg !== '' && seg !== '.' && seg !== '..');
}

function assertInside(dir, target) {
  const rel = relative(dir, target);
  if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) throw new CliError(`rules/ludas の外は変更できません: ${target}`);
}

/** パスの種類。シンボリックリンクとディレクトリは 'other'（ハーネスの rules としては扱わない）。 */
function kindOf(p) {
  try {
    return lstatSync(p).isFile() ? 'file' : 'other';
  } catch (e) {
    if (e.code === 'ENOENT' || e.code === 'ENOTDIR') return 'absent';
    throw e;
  }
}

/** 導入記録を読む。ない、壊れている、知らない形式の版のときは、記録なし（null）として扱う（FR-017）。 */
export function readManifest(project) {
  const p = manifestPath(project);
  if (!existsSync(p)) return null;
  try {
    const m = JSON.parse(readFileSync(p, 'utf8').replace(/^﻿/, ''));
    if (m === null || typeof m !== 'object' || m.schemaVersion !== MANIFEST_SCHEMA_VERSION) return null;
    if (m.files === null || typeof m.files !== 'object') return null;
    const files = {};
    for (const [key, hash] of Object.entries(m.files)) if (isSafeRuleKey(key) && typeof hash === 'string') files[key] = hash;
    return { ...m, files };
  } catch {
    return null;
  }
}

function writeManifest(project, root, route, files) {
  const sorted = Object.fromEntries(Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1)));
  const manifest = { schemaVersion: MANIFEST_SCHEMA_VERSION, harnessVersion: harnessVersion(root), route, files: sorted };
  const text = `${JSON.stringify(manifest, null, 2)}\n`;
  const mp = manifestPath(project);
  if (!existsSync(mp) || readFileSync(mp, 'utf8') !== text) {
    mkdirSync(dirname(mp), { recursive: true });
    writeFileSync(mp, text);
  }
}

export function pluginRoot() {
  return process.env.LUDAS_PLUGIN_ROOT || resolve(dirname(fileURLToPath(import.meta.url)), '..');
}

export function loadRoutes(root = pluginRoot()) {
  return JSON.parse(readFileSync(join(root, 'config', 'routes.json'), 'utf8')).routes;
}

function harnessVersion(root) {
  return JSON.parse(readFileSync(join(root, '.claude-plugin', 'plugin.json'), 'utf8')).version;
}

function findRoute(root, routeId) {
  if (!routeId) throw new CliError('--route は必須です');
  const route = loadRoutes(root).find((r) => r.id === routeId);
  if (!route) throw new CliError(`知らないルートです: ${routeId}`);
  return route;
}

function listMarkdown(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return listMarkdown(p, base);
    return name.endsWith('.md') ? [relative(base, p).split(/[\\/]/).join('/')] : [];
  });
}

/** ルートに必要な、ハーネス側の rules を { 相対パス: 内容(Buffer) } で返す。 */
function harnessFilesFor(root, route) {
  const files = new Map();
  for (const set of route.ruleSets) {
    const dir = join(root, 'rules', set);
    for (const rel of listMarkdown(dir).sort()) files.set(`${set}/${rel}`, readFileSync(join(dir, rel)));
  }
  return files;
}

/**
 * 実行計画を作る。何も書き込まない（data-model の ActionPlan）。
 * 内部の items は、導入記録の更新に使う（出力には含めない）。
 */
export function buildPlan(project, routeId, root = pluginRoot()) {
  const route = findRoute(root, routeId);
  const manifest = readManifest(project);
  const dir = rulesDirOf(project);
  const harness = harnessFilesFor(root, route);
  const items = [];

  for (const [path, content] of harness) {
    const target = join(dir, path);
    const recorded = manifest?.files?.[path];
    const newHash = hashContent(content);
    const kind = kindOf(target);
    let action;
    if (kind === 'absent') action = 'add';
    else if (kind === 'other' || recorded === undefined) action = 'keep-modified'; // 判定できない／ファイルでない: 変更済みとして扱う（FR-017）
    else if (hashContent(readFileSync(target)) !== recorded) action = 'keep-modified';
    else action = recorded === newHash ? 'noop' : 'update';
    items.push({ path, action, content, newHash, recorded });
  }

  // 前のルートだけにあったファイル（導入記録にあり、新しいルートにないもの）
  for (const [path, recorded] of Object.entries(manifest?.files ?? {})) {
    if (harness.has(path)) continue;
    const target = join(dir, path);
    if (kindOf(target) !== 'file') continue; // ない、ディレクトリ、シンボリックリンクは触らない
    const action = hashContent(readFileSync(target)) === recorded ? 'remove' : 'keep-modified';
    items.push({ path, action, outside: true });
  }

  items.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  // ルートを選び直したとき、前のルートのエンジンのプラグイン（取り除かず、残っていることを知らせる: FR-003）
  const previous = manifest?.route && manifest.route !== route.id ? loadRoutes(root).find((r) => r.id === manifest.route) : null;
  return {
    route: route.id,
    previousRoute: manifest?.route ?? null,
    actions: items.map(({ path, action }) => ({ action, path })),
    notices: route.notices,
    enginePlugin: route.enginePlugin,
    previousEnginePlugin: previous?.enginePlugin ?? null,
    requiresApproval: items.some((i) => i.action === 'remove'),
    items,
  };
}

function publicPlan({ items, ...plan }) {
  return plan;
}

function removeEmptyDirs(dir, stopAt) {
  let cur = dir;
  for (;;) {
    const rel = relative(stopAt, cur);
    if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) break;
    if (!existsSync(cur) || readdirSync(cur).length > 0) break;
    rmdirSync(cur);
    cur = dirname(cur);
  }
}

/**
 * 計画を実行する。取り除くものがあるのに承認がなければ、何も書かず 2 を返す（FR-016）。
 * 導入記録は、ファイルを1つ書く（取り除く）たびに更新する。途中で失敗しても、書けた分は記録に残り、
 * 原因を直して再実行すれば、続きから入る。失敗したときは、完了した分を error と一緒に返す。
 */
export function applyPlan(project, routeId, { approveRemoval = false } = {}, root = pluginRoot()) {
  const plan = buildPlan(project, routeId, root);
  if (plan.requiresApproval && !approveRemoval) return { code: 2, payload: { ...publicPlan(plan), applied: false } };

  const dir = rulesDirOf(project);
  const previous = readManifest(project);
  const files = { ...(previous?.files ?? {}) };
  const interimRoute = previous?.route ?? plan.route;
  const completed = [];
  try {
    for (const item of plan.items) {
      const target = join(dir, item.path);
      assertInside(dir, target);
      if (item.action === 'add' || item.action === 'update') {
        mkdirSync(dirname(target), { recursive: true });
        writeFileSync(target, item.content);
        files[item.path] = item.newHash;
      } else if (item.action === 'remove') {
        unlinkSync(target);
        removeEmptyDirs(dirname(target), dir);
        delete files[item.path];
      } else continue;
      writeManifest(project, root, interimRoute, files);
      completed.push({ action: item.action, path: item.path });
    }

    // 最後に、新しいルートの記録にそろえる。新しいルートの対象ではないものは記録から外す
    const finalFiles = {};
    for (const item of plan.items) {
      if (item.outside) continue;
      if (item.action === 'keep-modified') {
        if (item.recorded !== undefined) finalFiles[item.path] = item.recorded; // 変更済み: 元のハッシュのまま
      } else finalFiles[item.path] = item.newHash;
    }
    writeManifest(project, root, plan.route, finalFiles);
  } catch (e) {
    const error = e instanceof CliError ? e : new CliError(describeError(e));
    error.extra = { ...error.extra, completed };
    throw error;
  }
  return { code: 0, payload: { ...publicPlan(plan), applied: true } };
}

function loadDeny(root = pluginRoot()) {
  return JSON.parse(readFileSync(join(root, 'config', 'deny.json'), 'utf8')).deny;
}

function settingsPathOf(project) {
  return join(project, '.claude', 'settings.json');
}

/** 対象プロジェクトの settings.json を読む。ないときは null、読めないときは例外。BOM は取り除く。 */
function readSettings(project) {
  const p = settingsPathOf(project);
  if (!existsSync(p)) return null;
  try {
    const s = JSON.parse(readFileSync(p, 'utf8').replace(/^﻿/, ''));
    if (s === null || typeof s !== 'object' || Array.isArray(s)) throw new Error('オブジェクトではありません');
    return s;
  } catch (e) {
    throw new CliError(`${p} を JSON として読めません: ${e.message}`);
  }
}

/** permissions.deny に、止めるスキルを足りない分だけ足す（和集合。既存の設定は消さない: FR-009）。 */
export function mergeDeny(project, root = pluginRoot()) {
  const settings = readSettings(project);
  const next = settings ?? {};
  const permissions = next.permissions;
  if (permissions !== undefined && (permissions === null || typeof permissions !== 'object' || Array.isArray(permissions))) {
    throw new CliError('permissions がオブジェクトではありません');
  }
  const current = permissions?.deny;
  if (current !== undefined && !Array.isArray(current)) throw new CliError('permissions.deny が配列ではありません');
  const wanted = loadDeny(root);
  const have = new Set(current ?? []);
  const added = wanted.filter((d) => !have.has(d));
  const result = { added, alreadyPresent: wanted.length - added.length };
  if (added.length === 0 && settings !== null) return result; // 足すものがなければ、ファイルに触れない（FR-012）
  next.permissions = { ...(permissions ?? {}), deny: [...(current ?? []), ...added] };
  mkdirSync(dirname(settingsPathOf(project)), { recursive: true });
  writeFileSync(settingsPathOf(project), `${JSON.stringify(next, null, 2)}\n`);
  return result;
}

/**
 * anvil-harness の導入手順が済んでいるかを調べる。何も書き込まない（FR-010、research R8）。
 * 見るのは、対象プロジェクトの .claude/settings.json だけ（settings.local.json やユーザー設定は見ない）。
 */
export function checkAnvil(project, root = pluginRoot()) {
  const missing = [];
  let settings = null;
  let unreadable = null;
  try {
    settings = readSettings(project);
  } catch (e) {
    unreadable = e.message;
  }
  if (unreadable) {
    missing.push(unreadable); // 読めないものは、「ない」とは言わない
  } else {
    if (settings?.enabledPlugins?.['anvil-harness@anvil-marketplace'] !== true) {
      missing.push('enabledPlugins に anvil-harness@anvil-marketplace がない（または有効になっていない）');
    }
    const deny = Array.isArray(settings?.permissions?.deny) ? settings.permissions.deny : [];
    for (const d of loadDeny(root)) if (!deny.includes(d)) missing.push(`permissions.deny に ${d} がない`);
  }
  if (!existsSync(join(project, '.specify')) || !statSync(join(project, '.specify')).isDirectory()) {
    missing.push('.specify/ がない');
  }
  return { ok: missing.length === 0, missing };
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const options = {};
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--approve-removal') options.approveRemoval = true;
    else if (arg === '--project' || arg === '--route') {
      const value = rest[++i];
      if (value === undefined || value.startsWith('--')) throw new CliError(`${arg} に値がありません`);
      options[arg.slice(2)] = value;
    } else throw new CliError(`知らない引数です: ${arg}`);
  }
  return { command, options };
}

function emit(payload, code = 0) {
  process.stdout.write(`${JSON.stringify(payload, null, 2)}\n`);
  process.exitCode = code;
}

export function main(argv = process.argv.slice(2)) {
  try {
    const { command, options } = parseArgs(argv);
    if (!COMMANDS.has(command)) throw new CliError(`知らないコマンドです: ${command ?? '(なし)'}`);
    if (!options.project) throw new CliError('--project は必須です');
    if (!existsSync(options.project) || !statSync(options.project).isDirectory()) {
      throw new CliError(`--project のパスが存在しません: ${options.project}`);
    }
    if (command === 'plan') return emit(publicPlan(buildPlan(options.project, options.route)));
    if (command === 'apply') {
      const { code, payload } = applyPlan(options.project, options.route, { approveRemoval: options.approveRemoval });
      return emit(payload, code);
    }
    if (command === 'merge-deny') return emit(mergeDeny(options.project));
    return emit(checkAnvil(options.project));
  } catch (e) {
    // 想定外のエラー（入出力の失敗など）も、スタックトレースではなく JSON で返す
    emit({ error: describeError(e), ...(e.extra ?? {}) }, 1);
  }
}

if (process.argv[1] && pathToFileURL(resolve(process.argv[1])).href === import.meta.url) main();
