import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR } from './helpers.mjs';

const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const marketplace = () => readJson(join(ROOT, '.claude-plugin', 'marketplace.json'));
const plugin = () => readJson(join(PLUGIN_DIR, '.claude-plugin', 'plugin.json'));

test('マーケットプレイスの名前と、プラグインの場所が正しい', () => {
  const m = marketplace();
  assert.equal(m.name, 'ludas-marketplace');
  const entry = m.plugins.find((p) => p.name === 'ludas-harness');
  assert.ok(entry);
  assert.equal(entry.source, './plugins/ludas-harness');
  assert.ok(existsSync(join(ROOT, entry.source, '.claude-plugin', 'plugin.json')));
});

test('別マーケットプレイスの依存の許可は、anvil・公式・i-have-adhd だけで、Unity を含まない（FR-003）', () => {
  const allow = marketplace().allowCrossMarketplaceDependenciesOn;
  assert.deepEqual([...allow].sort(), ['anvil-marketplace', 'claude-plugins-official', 'i-have-adhd']);
});

test('プラグインの依存は anvil-harness だけで、Unity・Unreal・ECC を含まない（FR-002・FR-003・FR-007）', () => {
  assert.deepEqual(plugin().dependencies, ['anvil-harness@anvil-marketplace']);
});

test('プラグインの名前と版が決まっている', () => {
  const p = plugin();
  assert.equal(p.name, 'ludas-harness');
  assert.match(p.version, /^\d+\.\d+\.\d+$/);
});

test('プラグインの版は 0.18.0 である（版が上がらないと、導入済みの環境に新しい rules が届かない: 機能 003 の FR-016、機能 004 の FR-014、機能 005 の FR-013、機能 006 の FR-016、機能 009 の FR-014、機能 010 の FR-015、機能 011 の FR-010、機能 012 の FR-011、機能 013 の FR-011、機能 014 の FR-010、機能 015 の FR-008、機能 016 の FR-005、機能 017 の FR-008、機能 018 の FR-008）', () => {
  assert.equal(plugin().version, '0.18.0');
});

test('Codex と Antigravity 用のマニフェストを持たない（FR-014）', () => {
  for (const dir of ['.codex-plugin', '.antigravity-plugin']) {
    assert.equal(existsSync(join(ROOT, dir)), false, `ルートの ${dir}`);
    assert.equal(existsSync(join(PLUGIN_DIR, dir)), false, `プラグインの ${dir}`);
  }
});

test('README が、0.3.0 での rules の廃止と、更新時の旧ファイルの扱いを伝えている（機能 003 の FR-016）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /0\.3\.0/);
  assert.match(readme, /廃止/);
  assert.match(readme, /確認のうえ/);
});

test('README が、0.4.0 での独自のコーディング規則の追加を伝えている（機能 004 の FR-014）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /0\.4\.0/);
  assert.match(readme, /コーディング規則/);
  assert.match(readme, /004/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.5.0 での旧 rules の取り込みを伝えている（機能 005 の FR-013）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /0\.5\.0/);
  assert.match(readme, /旧 rules/);
  assert.match(readme, /005/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.6.0 での Unity のフォルダ構成の規則の追加を伝えている（機能 006 の FR-016）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /0\.6\.0/);
  assert.match(readme, /フォルダー構成/);
  assert.match(readme, /006/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.7.0 での Unreal のウィジェットの規則の追加を伝えている（機能 007 の FR-009）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /0\.7\.0/);
  assert.match(readme, /ウィジェット/);
  assert.match(readme, /007/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.8.0 での日本語の表記規則の追加を伝えている（機能 008 の FR-011）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /0\.8\.0/);
  assert.match(readme, /長音/);
  assert.match(readme, /008/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.9.0 での日本語訳の導入（希望したときだけ、導入先の docs/ludas-rules-ja/ に入る）を伝えている（機能 009 の FR-013）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /0\.9\.0/);
  assert.match(readme, /009/);
  assert.match(readme, /docs\/ludas-rules-ja/);
  assert.match(readme, /希望したときだけ/);
  assert.match(readme, /英語の rules が正/);
  assert.match(readme, /\.claude\/rules\/ludas\//);
  assert.doesNotMatch(readme, /訳は、導入先には入りません/);
  assert.doesNotMatch(readme, /docs\/rules-ja/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.10.0 での更新の確認（/ludas-harness:check-update、読むだけ）を伝えている（機能 010 の FR-014）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /`0\.10\.0` では、/);
  assert.match(readme, /\/ludas-harness:check-update/);
  assert.match(readme, /010/);
  assert.match(readme, /読むだけ/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.12.0 での、既存のファイルの改行コードと BOM を変えない規則（common に置く。CRLF、BOM、検出）を伝えている（機能 012 の FR-012）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /`0\.12\.0` では、/);
  assert.match(readme, /012/);
  assert.match(readme, /改行コード/);
  assert.match(readme, /BOM/);
  assert.match(readme, /CRLF/);
  assert.match(readme, /`common`/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.13.0 での、無名名前空間とファイルスコープの static を使わない規則（cpp に置く。ユニティビルド、ファイル名から付けた名前空間、SF.22）を伝えている（機能 013 の FR-012）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /`0\.13\.0` では、/);
  assert.match(readme, /013/);
  assert.match(readme, /無名名前空間/);
  assert.match(readme, /ユニティビルド/);
  assert.match(readme, /SF\.22/);
  assert.match(readme, /`cpp`/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.14.0 での、区切りコメントの形式（`//---< Screen >---`。common と cpp に置く。見分けやすさ、既存のコードは直さない）を伝えている（機能 014 の FR-011）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /`0\.14\.0` では、/);
  assert.match(readme, /機能 014/);
  assert.match(readme, /区切りコメント/);
  assert.match(readme, /`\/\/---< Screen >---`/);
  assert.match(readme, /`common`/);
  assert.match(readme, /`cpp`/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.15.0 での、止める対象の一覧の見直し（anvil-harness 0.6.0 に合わせる。外れた 1 件を setup が外す）を伝えている（機能 015 の FR-009）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /`0\.15\.0` では、/);
  assert.match(readme, /機能 015/);
  assert.match(readme, /`Skill\(speckit-taskstoissues\)`/);
  assert.match(readme, /0\.6\.0/);
  assert.match(readme, /`\/ludas-harness:setup`/);
  assert.match(readme, /同じ文字列を、ユーザーが自分で足していた場合も、外れます/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.16.0 での、for と while の使い分けの 2 行（ES.72、ES.73）を伝えている（機能 016 の FR-005）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /`0\.16\.0` では、/);
  assert.match(readme, /機能 016/);
  assert.match(readme, /ES\.72、ES\.73/);
  assert.match(readme, /無限ループを `while \(1\)` と書く規則は、変わりません/);
  assert.match(readme, /この規則が ES\.72 より優先します/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('README が、0.17.0 での、UObject の有効性を IsValid() で判定する規則を伝えている（機能 017 の FR-008）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  const para = readme.split('\n\n').find((p) => p.startsWith('`0.17.0` では、'));
  assert.ok(para, '0.17.0 の段落がない');
  for (const s of ['機能 017', '`IsValid()` で判定します', '`BindWidgetOptional`', 'インターフェイス', '`TObjectPtr`', '/ludas-harness:setup']) assert.ok(para.includes(s), s);
  assert.doesNotMatch(para, /\bECC\b/);
});

test('README が、0.18.0 での、while を無限ループと break だけで書く規則を伝えている（機能 018 の FR-008）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  const para = readme.split('\n\n').find((p) => p.startsWith('`0.18.0` では、'));
  assert.ok(para, '0.18.0 の段落がない');
  for (const s of ['機能 018', '`while (1)`', '`while (true)`', '条件つきの `while` と `do` ループは書きません', '更新を書けるときは `for`', '/ludas-harness:setup']) assert.ok(para.includes(s), s);
  assert.doesNotMatch(para, /\bECC\b/);
});

test('README が、0.11.0 でのループの書き方の規則（C++ は while (1)、C# は while (true)、抜ける条件はループの本体に書いて break）を伝えている（機能 011 の FR-011）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /`0\.11\.0` では、/);
  assert.match(readme, /ループ/);
  assert.match(readme, /011/);
  assert.match(readme, /`while \(1\)`/);
  assert.match(readme, /`while \(true\)`/);
  assert.match(readme, /`break`/);
  assert.doesNotMatch(readme, /\bECC\b/);
});

test('CHANGELOG.md に、現在の版と、README に段落がある版（0.3.0 以降）のすべての項目が、新しい順にある（機能 010 の FR-014）', () => {
  const changelog = readFileSync(join(ROOT, 'CHANGELOG.md'), 'utf8').replace(/\r\n/g, '\n');
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8').replace(/\r\n/g, '\n');
  const entries = [...changelog.matchAll(/^## (\d+\.\d+\.\d+)$/gm)].map((m) => m[1]);
  const num = (v) => v.split('.').map(Number);
  const cmp = (a, b) => { for (let i = 0; i < 3; i++) if (num(a)[i] !== num(b)[i]) return num(a)[i] - num(b)[i]; return 0; };
  assert.ok(entries.includes(plugin().version), '現在の版の項目がない');
  for (const m of readme.matchAll(/^`(\d+\.\d+\.\d+)` では、/gm)) assert.ok(entries.includes(m[1]), `${m[1]} の項目がない`);
  assert.deepEqual(entries, [...entries].sort((a, b) => cmp(b, a)), '新しい順に並んでいない');
  assert.equal(new Set(entries).size, entries.length, '同じ版の項目が重複している');
  assert.doesNotMatch(changelog, /\bECC\b/);
});

test('README が、CHANGELOG.md の説明（版ごとの要約。更新の確認が使う）を持つ（機能 010）', () => {
  const readme = readFileSync(join(ROOT, 'README.md'), 'utf8');
  assert.match(readme, /CHANGELOG\.md/);
});
