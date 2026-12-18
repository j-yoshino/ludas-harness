#!/usr/bin/env node
// ludas-harness: rules の導入・更新と、止める設定の追記を、決まった手順で行う。
// 入出力は specs/001-game-dev-harness/contracts/ludas-rules-cli.md に従う。
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, realpathSync, rmdirSync, statSync, unlinkSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const MANIFEST_SCHEMA_VERSION = 1;
const COMMANDS = new Set(['check-anvil', 'check-translations', 'check-update', 'plan', 'apply', 'merge-deny']);
const UPDATE_RAW_BASE = 'https://raw.githubusercontent.com/j-yoshino/ludas-harness/main';
const UPDATE_TREE_URL = 'https://api.github.com/repos/j-yoshino/ludas-harness/git/trees/main?recursive=1';
const UPDATE_TIMEOUT_MS = 10000;
const PLUGIN_PATH = 'plugins/ludas-harness';
const TRANSLATIONS_DIR_NAME = 'docs/ludas-rules-ja';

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

/** 日本語訳の導入先。.claude/rules/ の外に置く（二重に読み込まれないようにする）。 */
export function translationsDirOf(project) {
  return join(project, 'docs', 'ludas-rules-ja');
}

export function translationsManifestPath(project) {
  return join(translationsDirOf(project), '.manifest.json');
}

/** 導入の対象。rules と日本語訳は、置き場所と元の場所と記録が違うだけで、同じ規則で扱う。 */
const TARGETS = {
  rules: { source: 'rules', dir: rulesDirOf, manifest: manifestPath, label: 'rules/ludas' },
  translations: { source: 'rules-ja', dir: translationsDirOf, manifest: translationsManifestPath, label: TRANSLATIONS_DIR_NAME },
};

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

function assertInside(dir, target, label = 'rules/ludas') {
  const rel = relative(dir, target);
  if (rel === '' || rel.startsWith('..') || isAbsolute(rel)) throw new CliError(`${label} の外は変更できません: ${target}`);
}

/**
 * 導入先の置き場所が、リンク（シンボリックリンク、ジャンクション）をたどって、プロジェクトの外に出ないことを確かめる。
 * リポジトリに他人が置いたリンクで、プロジェクトの外へ書いたり、外のファイルを消したりしないため。
 * 置き場所がまだないときは、存在する一番近い親の実体で調べる。
 */
function assertRealInside(project, dir, label) {
  let existing = dir;
  while (!existsSync(existing) && dirname(existing) !== existing) existing = dirname(existing);
  const rel = relative(realpathSync(project), realpathSync(existing));
  if (rel.startsWith('..') || isAbsolute(rel)) throw new CliError(`${label} が、プロジェクトの外を指すリンクを通っているので、止めました: ${dir}`);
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
function readManifestAt(p) {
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

export function readManifest(project) {
  return readManifestAt(manifestPath(project));
}

/** 日本語訳の導入記録。rules の導入記録とは別のファイルで、形は同じ。 */
export function readTranslationsManifest(project) {
  return readManifestAt(translationsManifestPath(project));
}

function writeManifestAt(mp, root, route, files) {
  const sorted = Object.fromEntries(Object.entries(files).sort(([a], [b]) => (a < b ? -1 : 1)));
  const manifest = { schemaVersion: MANIFEST_SCHEMA_VERSION, harnessVersion: harnessVersion(root), route, files: sorted };
  const text = `${JSON.stringify(manifest, null, 2)}\n`;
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

/** ルートに必要な、ハーネス側のファイル（rules または訳）を { 相対パス: 内容(Buffer) } で返す。 */
function harnessFilesFor(root, route, target) {
  const files = new Map();
  for (const set of route.ruleSets) {
    const dir = join(root, target.source, set);
    for (const rel of listMarkdown(dir).sort()) files.set(`${set}/${rel}`, readFileSync(join(dir, rel)));
  }
  return files;
}

/**
 * 1 つの対象（rules または訳）について、行動の一覧を作る。何も書き込まない。
 * enabled が false のときは、入れるものがないとして扱う（導入記録にあるものは、取り除く候補になる）。
 */
function planTarget(project, root, route, target, enabled) {
  const manifest = readManifestAt(target.manifest(project));
  const dir = target.dir(project);
  const harness = enabled ? harnessFilesFor(root, route, target) : new Map();
  const items = [];

  for (const [path, content] of harness) {
    const file = join(dir, path);
    const recorded = manifest?.files?.[path];
    const newHash = hashContent(content);
    const kind = kindOf(file);
    let action;
    if (kind === 'absent') action = 'add';
    else if (kind === 'other') action = 'keep-modified'; // ファイルでない: 変更済みとして扱う（FR-017）
    else if (hashContent(readFileSync(file)) === newHash) action = 'noop'; // すでに新しい内容。書いた直後に止まって、記録だけが遅れた場合も、ここで記録に載る
    else if (recorded === undefined) action = 'keep-modified'; // 判定できない: 変更済みとして扱う（FR-017）
    else if (hashContent(readFileSync(file)) !== recorded) action = 'keep-modified';
    else action = 'update';
    items.push({ path, action, content, newHash, recorded });
  }

  // 前のルートだけにあったファイル（導入記録にあり、新しいルートにないもの）
  for (const [path, recorded] of Object.entries(manifest?.files ?? {})) {
    if (harness.has(path)) continue;
    const file = join(dir, path);
    if (kindOf(file) !== 'file') continue; // ない、ディレクトリ、シンボリックリンクは触らない
    const action = hashContent(readFileSync(file)) === recorded ? 'remove' : 'keep-modified';
    items.push({ path, action, outside: true });
  }

  items.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  return { manifest, dir, items };
}

/**
 * 実行計画を作る。何も書き込まない（data-model の ActionPlan）。
 * 内部の items は、導入記録の更新に使う（出力には含めない）。
 * 訳（translations）は、希望したとき、または訳の導入記録があるときだけ、計画に含める。
 */
export function buildPlan(project, routeId, root = pluginRoot(), { translations = false } = {}) {
  const route = findRoute(root, routeId);
  const { manifest, items } = planTarget(project, root, route, TARGETS.rules, true);
  // ルートを選び直したとき、前のルートのエンジンのプラグイン（取り除かず、残っていることを知らせる: FR-003）
  const previous = manifest?.route && manifest.route !== route.id ? loadRoutes(root).find((r) => r.id === manifest.route) : null;

  const plan = {
    route: route.id,
    previousRoute: manifest?.route ?? null,
    actions: items.map(({ path, action }) => ({ action, path })),
    notices: route.notices,
    enginePlugin: route.enginePlugin,
    previousEnginePlugin: previous?.enginePlugin ?? null,
    requiresApproval: items.some((i) => i.action === 'remove'),
    items,
  };

  // 訳: 希望したとき、または訳の導入記録があるとき（希望しなければ、変更していない訳を取り除く計画になる）
  if (translations || readTranslationsManifest(project) !== null) {
    const t = planTarget(project, root, route, TARGETS.translations, translations);
    plan.translations = {
      requested: translations,
      dir: TRANSLATIONS_DIR_NAME,
      actions: t.items.map(({ path, action }) => ({ action, path })),
      items: t.items,
    };
    plan.requiresApproval = plan.requiresApproval || t.items.some((i) => i.action === 'remove');
  }
  return plan;
}

function publicPlan({ items, translations, ...plan }) {
  if (!translations) return plan;
  const { items: _items, ...publicTranslations } = translations;
  return { ...plan, translations: publicTranslations };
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
 * 1 つの対象の行動を実行する。導入記録は、ファイルを 1 つ書く（取り除く）たびに更新する。
 * 最後に、新しいルートの記録にそろえる。新しいルートの対象ではないものは、記録から外す。
 */
function applyTarget(project, root, route, target, planned, completed, translation) {
  const dir = planned.dir;
  const mp = target.manifest(project);
  const files = { ...(planned.manifest?.files ?? {}) };
  const interimRoute = planned.manifest?.route ?? route.id;
  const record = (item) => completed.push({ action: item.action, path: item.path, ...(translation ? { translation: true } : {}) });
  for (const item of planned.items) {
    const file = join(dir, item.path);
    assertInside(dir, file, target.label);
    if (item.action === 'add' || item.action === 'update') {
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, item.content);
      files[item.path] = item.newHash;
    } else if (item.action === 'remove') {
      unlinkSync(file);
      removeEmptyDirs(dirname(file), dir);
      delete files[item.path];
    } else continue;
    writeManifestAt(mp, root, interimRoute, files);
    record(item);
  }

  const finalFiles = {};
  for (const item of planned.items) {
    if (item.outside) continue;
    if (item.action === 'keep-modified') {
      if (item.recorded !== undefined) finalFiles[item.path] = item.recorded; // 変更済み: 元のハッシュのまま
    } else finalFiles[item.path] = item.newHash;
  }
  if (translation && Object.keys(finalFiles).length === 0) {
    // 訳が1件も残らない: 導入記録と、空になった置き場所を取り除く（利用者のファイルが残るときは、置き場所を残す）
    if (existsSync(mp)) unlinkSync(mp);
    removeEmptyDirs(dir, join(project, 'docs'));
  } else writeManifestAt(mp, root, route.id, finalFiles);
}

/**
 * 計画を実行する。取り除くものがあるのに承認がなければ、何も書かず 2 を返す（FR-016）。
 * 途中で失敗しても、書けた分は記録に残り、原因を直して再実行すれば、続きから入る。
 * 失敗したときは、完了した分（rules と訳）を error と一緒に返す。
 */
export function applyPlan(project, routeId, { approveRemoval = false, translations = false } = {}, root = pluginRoot()) {
  const plan = buildPlan(project, routeId, root, { translations });
  if (plan.requiresApproval && !approveRemoval) return { code: 2, payload: { ...publicPlan(plan), applied: false } };

  const route = findRoute(root, routeId);
  const completed = [];
  try {
    // 何かを書く前に、置き場所がプロジェクトの外へ出ないことを確かめる（rules と訳の両方）
    assertRealInside(project, rulesDirOf(project), TARGETS.rules.label);
    if (plan.translations) assertRealInside(project, translationsDirOf(project), TARGETS.translations.label);
    applyTarget(project, root, route, TARGETS.rules, { dir: rulesDirOf(project), manifest: readManifest(project), items: plan.items }, completed, false);
    if (plan.translations) {
      const planned = { dir: translationsDirOf(project), manifest: readTranslationsManifest(project), items: plan.translations.items };
      applyTarget(project, root, route, TARGETS.translations, planned, completed, true);
    }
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

/** 外れた項目: 以前の一覧にあって、いまの一覧にない項目。deny.json の removed（なければ空）。配列でなければ、一覧の誤りとして止める。 */
function loadRemoved(root = pluginRoot()) {
  const removed = JSON.parse(readFileSync(join(root, 'config', 'deny.json'), 'utf8')).removed ?? [];
  if (!Array.isArray(removed)) throw new CliError('deny.json の removed が配列ではありません');
  return removed;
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

/**
 * permissions.deny に、止めるスキルを足りない分だけ足し、外れた項目（removed）だけを外す。
 * それ以外の既存の設定は消さない（機能 009 の FR-009。外れた項目を外すのは、機能 015）。
 */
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
  const gone = new Set(loadRemoved(root));
  const overlap = wanted.filter((d) => gone.has(d));
  if (overlap.length > 0) throw new CliError(`deny.json の deny と removed に同じ項目があります: ${overlap.join(', ')}`);
  const removed = [...new Set((current ?? []).filter((d) => gone.has(d)))];
  const kept = (current ?? []).filter((d) => !gone.has(d));
  const have = new Set(kept);
  const added = wanted.filter((d) => !have.has(d));
  const result = { added, alreadyPresent: wanted.length - added.length, removed };
  if (added.length === 0 && removed.length === 0 && settings !== null) return result; // 足すものも外すものもなければ、ファイルに触れない（機能 009 の FR-012）
  next.permissions = { ...(permissions ?? {}), deny: [...kept, ...added] };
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

/** x.y.z を [x, y, z]（数）にする。この形でなければ null。 */
function parseVersion(v) {
  const m = typeof v === 'string' ? /^(\d+)\.(\d+)\.(\d+)$/.exec(v) : null;
  return m ? m.slice(1).map(Number) : null;
}

/** 版を数として比べる（0.10.0 は 0.9.0 より新しい）。どちらかが x.y.z でなければ null。 */
export function compareVersions(a, b) {
  const pa = parseVersion(a);
  const pb = parseVersion(b);
  if (!pa || !pb) return null;
  for (let i = 0; i < 3; i++) if (pa[i] !== pb[i]) return pa[i] > pb[i] ? 1 : -1;
  return 0;
}

/** 配布元から、バイト列のまま読む（BOM を落とさない）。10 秒で打ち切る。200 以外は失敗。 */
async function fetchBytes(url) {
  let res;
  try {
    res = await fetch(url, { signal: AbortSignal.timeout(UPDATE_TIMEOUT_MS), headers: { 'User-Agent': 'ludas-harness-check-update' } });
    if (!res.ok) throw new Error(`HTTP ${res.status}: ${url}`);
    return Buffer.from(await res.arrayBuffer());
  } catch (e) {
    if (e?.name === 'TimeoutError' || e?.name === 'AbortError') throw new Error(`${UPDATE_TIMEOUT_MS / 1000} 秒以内に応答がありませんでした`);
    throw e;
  }
}

async function fetchText(url) {
  return (await fetchBytes(url)).toString('utf8').replace(/^\uFEFF/, '');
}

const TRANSLATIONS_NOTE = '日本語訳は、setup で希望すれば導入できます';

/** CHANGELOG.md から、`## x.y.z` の見出しごとの項目（次の `## ` の手前まで）を { 版: 本文 } で取り出す。 */
function changelogEntries(changelog) {
  const out = new Map();
  const parts = changelog.replace(/\r\n/g, '\n').split(/^## (\d+\.\d+\.\d+)[ \t]*$/m); // [前置き, 版, 本文, 版, 本文, …]
  for (let i = 1; i < parts.length; i += 2) out.set(parts[i], parts[i + 1].split(/^## /m)[0].trim());
  return out;
}

/** 導入先の版より新しく、最新の版以下の版の要約を、新しい順に返す。最新の版に項目がなければ、text は null。 */
function summariesBetween(changelog, installedVersion, latestVersion) {
  const found = changelogEntries(changelog);
  const versions = [...found.keys()].filter((v) => compareVersions(v, installedVersion) > 0 && compareVersions(v, latestVersion) <= 0);
  if (!found.has(latestVersion)) versions.push(latestVersion);
  return versions.sort((a, b) => compareVersions(b, a)).map((version) => ({ version, text: found.get(version) ?? null }));
}

/** 最新のファイルの一覧（tree）から、ルートのセットに入る .md を { 相対パス: 本文 } で取得する。 */
async function fetchLatestFiles(rawBase, treePaths, subdir, ruleSets) {
  const prefix = `${PLUGIN_PATH}/${subdir}/`;
  const keys = treePaths
    .filter((p) => p.startsWith(prefix) && p.endsWith('.md'))
    .map((p) => p.slice(prefix.length))
    .filter((k) => isSafeRuleKey(k) && ruleSets.includes(k.split('/')[0]))
    .sort();
  const texts = await Promise.all(keys.map((k) => fetchBytes(`${rawBase}/${prefix}${k.split('/').map(encodeURIComponent).join('/')}`)));
  return new Map(keys.map((k, i) => [k, texts[i]]));
}

/** 導入記録の指紋と、最新のファイルを比べ、変わるもの（add / update / remove）と、導入先で変更済みかを返す。 */
function diffAgainstLatest(manifest, dir, latest) {
  const changes = [];
  for (const [path, text] of latest) {
    const recorded = manifest.files[path];
    const newHash = hashContent(text);
    const file = join(dir, path);
    const kind = kindOf(file);
    const localHash = kind === 'file' ? hashContent(readFileSync(file)) : null;
    if (recorded === undefined) {
      if (localHash === newHash) continue; // すでに最新と同じ内容
      changes.push({ path, change: 'add', modified: kind !== 'absent' });
    } else if (recorded !== newHash) {
      if (localHash === newHash) continue; // 導入先が、すでに最新と同じ内容（更新しても何も変わらない）
      // 導入先にないファイルは、setup では置き直される（add と同じ）
      if (kind === 'absent') changes.push({ path, change: 'add', modified: false });
      else changes.push({ path, change: 'update', modified: kind === 'other' || localHash !== recorded });
    }
  }
  for (const [path, recorded] of Object.entries(manifest.files)) {
    if (latest.has(path)) continue;
    const file = join(dir, path);
    const kind = kindOf(file);
    if (kind === 'absent') continue; // もう導入先にない
    changes.push({ path, change: 'remove', modified: kind === 'other' || hashContent(readFileSync(file)) !== recorded });
  }
  return changes.sort((a, b) => (a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

/**
 * 導入先の版と、配布元の最新の版を比べる。何も書き込まない（FR-006）。
 * 取得できないときは、手元の別の版を代わりに使わず、unavailable と理由を返す（FR-012）。
 */
export async function checkUpdate(project) {
  const manifest = readManifest(project);
  if (manifest === null) {
    return { status: 'unknown', reason: '導入記録がない、または読めないため、導入先の版を判定できません。先に setup を実行してください', installedVersion: null, latestVersion: null, route: null };
  }
  const installedVersion = manifest.harnessVersion ?? null;
  const route = manifest.route ?? null;
  if (parseVersion(installedVersion) === null) {
    return { status: 'unknown', reason: `導入記録の版が x.y.z の形ではないため、判定できません: ${installedVersion}`, installedVersion, latestVersion: null, route };
  }
  const rawBase = process.env.LUDAS_UPDATE_RAW_BASE || UPDATE_RAW_BASE;
  let latestVersion;
  try {
    latestVersion = JSON.parse(await fetchText(`${rawBase}/${PLUGIN_PATH}/.claude-plugin/plugin.json`)).version;
    if (parseVersion(latestVersion) === null) throw new Error('最新の版が x.y.z の形ではありません');
  } catch (e) {
    return { status: 'unavailable', reason: `最新の版を確認できませんでした: ${e.cause?.code ?? e.message}`, installedVersion, latestVersion: null, route };
  }
  const order = compareVersions(installedVersion, latestVersion);
  const status = order < 0 ? 'outdated' : order === 0 ? 'current' : 'ahead';
  const result = { status, installedVersion, latestVersion, route };
  if (status !== 'outdated') return { ...result, changes: [], summaries: [] };

  // 更新があるとき: 変わるファイルと、版ごとの要約を調べる（読むだけ）
  const treeUrl = process.env.LUDAS_UPDATE_TREE_URL || UPDATE_TREE_URL;
  // 要約は補助の情報なので、取得できなくても、変更の一覧は出す
  let summaries = [];
  let summariesReason = null;
  try {
    summaries = summariesBetween(await fetchText(`${rawBase}/CHANGELOG.md`), installedVersion, latestVersion);
  } catch (e) {
    summariesReason = `版ごとの要約（CHANGELOG.md）を取得できませんでした: ${e.cause?.code ?? e.message}`;
  }
  const withReason = (r, reason) => (reason || summariesReason ? { ...r, reason: [reason, summariesReason].filter(Boolean).join('。') } : r);
  try {
    const routesDoc = JSON.parse(await fetchText(`${rawBase}/${PLUGIN_PATH}/config/routes.json`));
    const translationsManifest = readTranslationsManifest(project);
    const translations = translationsManifest === null ? { installed: false, note: TRANSLATIONS_NOTE } : { installed: true };
    const latestRoute = routesDoc.routes.find((r) => r.id === route);
    if (!latestRoute) {
      return withReason({ ...result, changes: null, summaries, translations }, `導入先のルートが、最新の版にありません: ${route}`);
    }
    const treeJson = JSON.parse(await fetchText(treeUrl));
    if (treeJson.truncated === true) throw new Error('ファイルの一覧が途中までしか取得できませんでした');
    const treePaths = (treeJson.tree ?? []).filter((t) => t.type === 'blob').map((t) => t.path);
    const changes = diffAgainstLatest(manifest, rulesDirOf(project), await fetchLatestFiles(rawBase, treePaths, 'rules', latestRoute.ruleSets));
    if (translations.installed) {
      translations.changes = diffAgainstLatest(translationsManifest, translationsDirOf(project), await fetchLatestFiles(rawBase, treePaths, 'rules-ja', latestRoute.ruleSets));
    }
    return withReason({ ...result, changes, summaries, translations });
  } catch (e) {
    return withReason({ ...result, changes: null, summaries }, `変更の一覧を取得できませんでした: ${e.cause?.code ?? e.message}`);
  }
}

function parseArgs(argv) {
  const [command, ...rest] = argv;
  const options = {};
  for (let i = 0; i < rest.length; i++) {
    const arg = rest[i];
    if (arg === '--approve-removal') options.approveRemoval = true;
    else if (arg === '--translations') options.translations = true;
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
    if (command === 'check-update') {
      return checkUpdate(options.project).then((r) => emit(r), (e) => emit({ error: describeError(e) }, 1));
    }
    if (command === 'check-translations') return emit({ installed: readTranslationsManifest(options.project) !== null });
    if (command === 'plan') return emit(publicPlan(buildPlan(options.project, options.route, pluginRoot(), { translations: options.translations === true })));
    if (command === 'apply') {
      const { code, payload } = applyPlan(options.project, options.route, { approveRemoval: options.approveRemoval, translations: options.translations === true });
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
