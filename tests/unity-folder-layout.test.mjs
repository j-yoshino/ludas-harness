import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR, makeProject, plan, cleanup } from './helpers.mjs';
import { parseFrontmatter, bodyOf, sectionOf, ROUTE_FILES, FOLDER_LAYOUT_HEADINGS, FOLDER_LAYOUT_ITEMS, ASSET_TYPE_FOLDERS } from './okf-helpers.mjs';

after(cleanup);

// unity/folder-layout.md（機能 006）。独自規則のファイル 1 つが、Unity のルートにだけ届き、決めた項目を書いている。
const FILE = 'unity/folder-layout.md';
const PATH = join(PLUGIN_DIR, 'rules', FILE);
const text = () => readFileSync(PATH, 'utf8').replace(/\r\n/g, '\n');
const section = (heading) => sectionOf(text(), heading) ?? '';

// --- 形（spec FR-001、FR-015） ---

test('フロントマターは固定の形で、Rule、paths は Assets/**、sources を持たない（FR-001）', () => {
  assert.ok(existsSync(PATH), `ファイルがない: rules/${FILE}`);
  const fm = parseFrontmatter(text());
  assert.equal(fm.type, 'Rule');
  assert.deepEqual(fm.paths, ['Assets/**']);
  assert.equal(fm.sources, undefined);
  assert.match(fm.description, /^[\x20-\x7e]+$/, 'description は、1 行の英語');
});

test('本文の `##` の見出しは、決めた 6 つで、この順である', () => {
  const body = bodyOf(text()).replace(/```[\s\S]*?```/g, '');
  const headings = [...body.matchAll(/^## (.+)$/gm)].map((m) => m[1].trim());
  assert.deepEqual(headings, FOLDER_LAYOUT_HEADINGS);
  assert.match(body, /^# Unity Folder Layout$/m);
});

test('「公式規約より優先する」の 1 文は、ちょうど 1 つで、Namespaces の節にある（FR-014）', () => {
  const all = text().match(/takes precedence over the official guideline/gi) ?? [];
  assert.equal(all.length, 1);
  assert.match(section('Namespaces'), /this rule takes precedence over the official guideline/i);
});

test('範囲外の語を、規則のファイルが書いていない（Plugins、Editor、Resources、Gizmos、StreamingAssets）', () => {
  const body = text();
  assert.doesNotMatch(body, /\b(?:Plugins|Editor|Resources|Gizmos|StreamingAssets)\b/);
  assert.doesNotMatch(body, /Resources\.Load|UnityEditor/);
});

// --- 届く先（FR-002） ---

test('Unity のルートの導入計画にだけ、このファイルが入る（FR-002）', () => {
  for (const route of Object.keys(ROUTE_FILES)) {
    const paths = plan(makeProject(), route).json.actions.map((a) => a.path);
    assert.equal(paths.includes(FILE), route === 'unity', route);
  }
});

// --- 項目の検査（data-model §1） ---

const itemsOf = (ids) => Object.entries(FOLDER_LAYOUT_ITEMS).filter(([id]) => ids.includes(id));

function checkItems(ids) {
  for (const [id, item] of itemsOf(ids)) {
    test(`${id}: 「${item.heading}」の節に、決めた語がある`, () => {
      const sec = section(item.heading);
      assert.ok(sec, `節がない: ## ${item.heading}`);
      for (const w of item.words) assert.match(sec, w, `${id}: ${w}`);
    });
  }
}

// US1: 制作物と取り込んだもの
checkItems(['FL1', 'FL2', 'FL3', 'FL4']);

// US2: 種類別フォルダ 14 種
test('FL5: 種類別フォルダ 14 種の名前が、`Name`: の形で、1 回ずつ出る（SC-002）', () => {
  const sec = section('Asset Type Folders');
  assert.ok(sec, '節がない: ## Asset Type Folders');
  assert.equal(ASSET_TYPE_FOLDERS.length, 14);
  for (const name of ASSET_TYPE_FOLDERS) {
    const n = sec.split(`- \`${name}\`:`).length - 1;
    assert.equal(n, 1, `\`${name}\`: が ${n} 回`);
  }
});
checkItems(['FL6', 'FL7']);

// US3: Scripts の Core と Presentation
checkItems(['FL8', 'FL9', 'FL10', 'FL11']);

// US4: 機能名のフォルダ
checkItems(['FL12', 'FL13']);

test('FL12: 例のフォルダ構成が、コードブロックにあり、3 つの例（ジャンプの入力、距離の表示、設定の保存）が書かれている', () => {
  const sec = section('Feature Folders');
  const block = /```[^\n]*\n([\s\S]*?)```/.exec(sec)?.[1] ?? '';
  for (const name of ['Core', 'Presentation', 'Player', 'Enemy', 'Background', 'UI', 'Manager']) assert.match(block, new RegExp(`\\b${name}\\b`), name);
  for (const w of [/jump input/i, /distance display/i, /saving settings/i]) assert.match(sec, w, String(w));
  assert.doesNotMatch(block, /\b(?:InGame|Run)\b/, '例の木に、Scene 名やゲームの用語（InGame、Run）を使わない');
});

// US5: 画面ごとの番号
checkItems(['FL14', 'FL15', 'FL16']);

test('FL9: 参照の向きは、Presentation → Core の一方向で、文として書かれている', () => {
  const sec = section('Scripts');
  assert.match(sec, /`Presentation` may reference `Core`/);
  assert.match(sec, /`Core` must not reference `Presentation`/);
  assert.match(sec, /needs Unity[^\n]*goes in `Presentation`[^\n]*does not need Unity goes in `Core`/);
});

test('FL15: Scripts と Scenes は、画面ごとに分けない対象として書かれている', () => {
  assert.match(section('Screens'), /except `Scripts` and `Scenes`/);
});

// US6: 名前空間と公式の要約
checkItems(['FL17', 'FL18', 'FL19']);
