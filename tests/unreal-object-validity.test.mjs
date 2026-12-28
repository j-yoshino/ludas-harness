import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, PLUGIN_DIR } from './helpers.mjs';

// 機能 017: UObject の有効性は IsValid() で判定する。
// 過去の仕様のファイルは読まず、守るべき内容をここに直接書く。
const lf = (p) => readFileSync(p, 'utf8').replace(/\r\n/g, '\n');
const EN = () => lf(join(PLUGIN_DIR, 'rules', 'unreal', 'coding-style.md'));
const JA = () => lf(join(PLUGIN_DIR, 'rules-ja', 'unreal', 'coding-style.md'));
const headings = (t) => [...t.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
const section = (t, name) => {
  const i = t.indexOf(`\n## ${name}\n`);
  assert.ok(i >= 0, `節がない: ${name}`);
  const rest = t.slice(i + 1);
  const next = rest.indexOf('\n## ', 4);
  return next < 0 ? rest : rest.slice(0, next);
};
const has = (s, parts) => { for (const p of parts) assert.ok(s.includes(p), `ない: ${p}`); };
const CODE = 'check(TargetActor != nullptr);\n';
const GOOD = 'check(IsValid(TargetActor));\n';

test('"Object Validity" の節は、"Object Creation" の直後の見出しである（機能 017）', () => {
  const h = headings(EN());
  assert.ok(h.includes('Object Creation'));
  assert.equal(h[h.indexOf('Object Creation') + 1], 'Object Validity');
});

test('英語の rules は、禁じる書き方、理由、check と ensure、インターフェイス、対象外、コード例を持つ（機能 017 の FR-001〜FR-004、FR-011）', () => {
  const s = section(EN(), 'Object Validity');
  has(s, ['`!= nullptr`', '`== nullptr`', '`if (Object)`', '`!Object`', '`Object &&`', '`if (UFoo* Foo = Cast<UFoo>(X); IsValid(Foo))`',
    'non-null, reachable and not pending kill or garbage', '`check`, `ensure` and `ensureAlways`', 'no exception',
    '`IsValid(Interface.GetObject())`', '`IsValid(Cast<UObject>(InterfacePtr))`', 'global function', '`TWeakObjectPtr` or `TSharedPtr`', CODE, GOOD]);
});

test('Memory Management の節は、UPROPERTY のないメンバーが TObjectPtr でも安全でないと書く（機能 017 の FR-012）', () => {
  const s = section(EN(), 'Memory Management');
  has(s, ['in a `UPROPERTY()` member, as `TObjectPtr<T>`', 'raw pointer or `TObjectPtr`, is not safe from garbage collection']);
  assert.ok(!s.includes('field or in a `TObjectPtr<T>`'));
});

test('日本語訳は、同じ節とメモリ管理の文を持ち、Widgets の判定は IsValid() である（機能 017 の FR-007）', () => {
  const t = JA();
  has(section(t, 'オブジェクトの有効性'), ['`!Object`', '`check`、`ensure`、`ensureAlways`', '`IsValid(Interface.GetObject())`', '`IsValid(Cast<UObject>(InterfacePtr))`', 'グローバル関数', CODE, GOOD]);
  has(section(t, 'メモリ管理'), ['生ポインターでも `TObjectPtr` でも GC に対して安全でない']);
  assert.ok(t.includes('使う前に `IsValid()` で判定する。'));
  assert.ok(!t.includes('使う前に `nullptr` を確認する。'));
});

test('CHANGELOG.md の 0.17.0 の項目が、IsValid()、インターフェイス、メモリ管理の直しと、setup の再実行を伝える（機能 017 の FR-008）', () => {
  const log = lf(join(ROOT, 'CHANGELOG.md'));
  const i = log.indexOf('\n## 0.17.0\n');
  assert.ok(i >= 0, '0.17.0 の項目がない');
  const rest = log.slice(i + 1);
  const next = rest.indexOf('\n## ', 4);
  const entry = next < 0 ? rest : rest.slice(0, next);
  has(entry, ['`IsValid()`', 'インターフェイス', '`TObjectPtr`', '/ludas-harness:setup']);
  assert.doesNotMatch(entry, /\bECC\b/);
});
