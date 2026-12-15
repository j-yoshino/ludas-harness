#!/usr/bin/env node
// rules の日本語訳の、有無と鮮度を確かめる開発用ツール（プラグインには同梱しない）。
//   node tools/rules-ja.mjs check [--root <リポジトリのルート>]
//   node tools/rules-ja.mjs stamp <セット>/<ファイル名> [--root <リポジトリのルート>]
// 訳の1行目は、英語版（改行を LF にそろえた SHA-256）を指す: contracts/rules-file-formats.md
import { existsSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { hashContent } from '../plugins/ludas-harness/scripts/ludas-rules.mjs';

const NOTE = '英語の rules が正で、これは参考訳です';

function listMarkdown(dir, base = dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return listMarkdown(p, base);
    return name.endsWith('.md') ? [p.slice(base.length + 1).split(/[\\/]/).join('/')] : [];
  });
}

function paths(root) {
  return { rulesDir: join(root, 'plugins', 'ludas-harness', 'rules'), jaDir: join(root, 'plugins', 'ludas-harness', 'rules-ja') };
}

function expectedHeader(rulesDir, rel) {
  return `<!-- source: rules/${rel} · source-sha256: ${hashContent(readFileSync(join(rulesDir, rel)))} -->`;
}

/** 問題の一覧を返す。空なら、すべて最新。 */
export function check(root) {
  const { rulesDir, jaDir } = paths(root);
  const english = listMarkdown(rulesDir).filter((f) => f !== 'SOURCE.md' && f !== 'index.md').sort(); // rules/ 直下の出どころ記録と OKF のバンドルルートは訳の対象外（サブディレクトリの同名ファイルは対象）
  // root が違う、または rules が1つもないときに、「最新」と言わない（誤った成功を防ぐ）
  if (english.length === 0) return { problems: [`rules が見つからない: ${rulesDir}（--root が違うおそれがある）`], count: 0 };
  const problems = [];
  for (const f of english) {
    const p = join(jaDir, f);
    if (!existsSync(p)) {
      problems.push(`訳がない: plugins/ludas-harness/rules-ja/${f}`);
      continue;
    }
    const lines = readFileSync(p, 'utf8').replace(/^\uFEFF/, '').replace(/\r\n/g, '\n').split('\n'); // stamp は BOM を保つので、check も受け入れる
    const expected = expectedHeader(rulesDir, f);
    if (lines[0] !== expected) problems.push(`訳が古い、または1行目の形が違う: plugins/ludas-harness/rules-ja/${f}\n    期待する1行目: ${expected}`);
    else if (!(lines[1] ?? '').includes(NOTE)) problems.push(`2行目に注記がない: plugins/ludas-harness/rules-ja/${f}`);
  }
  for (const f of listMarkdown(jaDir)) {
    if (!english.includes(f)) problems.push(`対応する英語版がない訳: plugins/ludas-harness/rules-ja/${f}`);
  }
  return { problems, count: english.length };
}

/** 訳の1行目だけを、現在の英語版のハッシュに書き換える。 */
export function stamp(root, target) {
  // バックスラッシュ区切りは / に直す。.. や絶対パス、.md 以外は受け付けない
  const rel = target.replace(/\\/g, '/');
  const segments = rel.split('/');
  if (!rel.endsWith('.md') || /^([A-Za-z]:|\/)/.test(rel) || segments.some((s) => s === '' || s === '.' || s === '..')) {
    throw new Error(`対象が正しくない（<セット>/<ファイル名>.md の形で指定する）: ${target}`);
  }
  const { rulesDir, jaDir } = paths(root);
  if (!existsSync(join(rulesDir, rel))) throw new Error(`英語版がない: rules/${rel}`);
  const p = join(jaDir, rel);
  if (!existsSync(p)) throw new Error(`訳がない: plugins/ludas-harness/rules-ja/${rel}`);
  const raw = readFileSync(p, 'utf8');
  const bom = raw.startsWith('\uFEFF') ? '\uFEFF' : ''; // 先頭の BOM は保つ
  const body = raw.slice(bom.length);
  const m = body.match(/^[^\r\n]*/);
  writeFileSync(p, bom + expectedHeader(rulesDir, rel) + body.slice(m[0].length));
}

function main(argv) {
  const rest = [...argv];
  const take = (name) => {
    const i = rest.indexOf(name);
    if (i === -1) return undefined;
    const [, value] = rest.splice(i, 2);
    if (value === undefined || value.startsWith('--')) throw new Error(`${name} に値がありません`);
    return value;
  };
  let root;
  try {
    root = resolve(take('--root') ?? resolve(dirname(fileURLToPath(import.meta.url)), '..'));
  } catch (e) {
    console.error(e.message);
    return 1;
  }
  const [command, target] = rest;
  if (command === 'check') {
    const { problems, count } = check(root);
    if (problems.length === 0) {
      console.log(`すべて最新です（${count}ファイル）`);
      return 0;
    }
    console.log(`${problems.length}件の問題があります:\n- ${problems.join('\n- ')}`);
    return 1;
  }
  if (command === 'stamp' && target) {
    try {
      stamp(root, target);
      console.log(`更新しました: plugins/ludas-harness/rules-ja/${target}`);
      return 0;
    } catch (e) {
      console.error(e.message);
      return 1;
    }
  }
  console.error('使い方: node tools/rules-ja.mjs check | stamp <セット>/<ファイル名> [--root <ディレクトリ>]');
  return 1;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
