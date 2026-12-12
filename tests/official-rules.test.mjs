import { test } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { ECC_PATTERN, parseFrontmatter } from './okf-helpers.mjs';

// 公式規約の要約 7ファイル（research R4、contracts/rules-file-formats.md）
const OFFICIAL = [
  { file: 'cpp/core-guidelines.md', engine: false, paths: ['**/*.cpp', '**/*.h'], url: 'https://isocpp.github.io/CppCoreGuidelines/CppCoreGuidelines' },
  { file: 'csharp/ms-identifier-names.md', engine: false, paths: ['**/*.cs'], url: 'https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/identifier-names' },
  { file: 'csharp/ms-coding-conventions.md', engine: false, paths: ['**/*.cs'], url: 'https://learn.microsoft.com/ja-jp/dotnet/csharp/fundamentals/coding-style/coding-conventions' },
  { file: 'unity/unity-style.md', engine: true, paths: ['**/*.cs'], url: 'https://unity.com/ja/how-to/naming-and-code-style-tips-c-scripting-unity' },
  { file: 'unreal/epic-coding-standard.md', engine: true, paths: ['**/*.cpp', '**/*.h', '**/*.Build.cs', '**/*.Target.cs'], url: 'https://dev.epicgames.com/documentation/unreal-engine/epic-cplusplus-coding-standard-for-unreal-engine' },
  { file: 'rust/api-guidelines-naming.md', engine: false, paths: ['**/*.rs'], url: 'https://rust-lang.github.io/api-guidelines/naming.html' },
  { file: 'go/google-style.md', engine: false, paths: ['**/*.go'], url: 'https://google.github.io/styleguide/go/' },
];

const text = (f) => readFileSync(join(PLUGIN_DIR, 'rules', f), 'utf8').replace(/\r\n/g, '\n');
const quote = (t, label) => t.split('\n').find((l) => l.startsWith(`> **${label}**:`));

for (const o of OFFICIAL) {
  test(`${o.file}: 要約のファイルがあり、160行以下である（FR-011、FR-018）`, () => {
    assert.ok(existsSync(join(PLUGIN_DIR, 'rules', o.file)), 'ファイルがない');
    assert.ok(text(o.file).trimEnd().split('\n').length <= 160, '160行を超えている');
  });

  test(`${o.file}: 先頭に paths: と、読み込み条件の glob がある（FR-011）`, () => {
    const t = text(o.file);
    assert.ok(parseFrontmatter(t).paths.length > 0, 'paths がない');
    for (const g of o.paths) assert.ok(t.includes(`"${g}"`), `glob がない: ${g}`);
  });

  test(`${o.file}: 共通の書式規則を拡張する旨の行がある（FR-011）`, () => {
    assert.ok(text(o.file).includes('> This file extends [common/coding-style.md](../common/coding-style.md)'));
  });

  test(`${o.file}: 出典の URL、ライセンス、取得した日、優先順位がある（FR-008、FR-012、FR-018）`, () => {
    const t = text(o.file);
    assert.equal(quote(t, 'Source'), `> **Source**: ${o.url}`);
    assert.ok((quote(t, 'License') ?? '').length > '> **License**: '.length + 3, 'License の行がない、または空');
    assert.match(quote(t, 'Retrieved') ?? '', /^> \*\*Retrieved\*\*: \d{4}-\d{2}-\d{2}/);
    const precedence = quote(t, 'Precedence') ?? '';
    assert.ok(precedence.length > 20, 'Precedence の行がない');
    if (o.engine) assert.match(precedence, /^> \*\*Precedence\*\*: this file >/);
    else assert.match(precedence, /engine-specific rules > this file >/);
  });

  test(`${o.file}: 要約の規則は、すべて末尾に出典の節の引用（括弧）を持つ（FR-014）`, () => {
    // 先頭の frontmatter（paths: の glob の行）は、規則ではないので、数えない
    const t = text(o.file).replace(/^---\n[\s\S]*?\n---\n/, '');
    const body = t.split('\n').filter((l) => !l.startsWith('>'));
    const bullets = [];
    let fenced = false;
    for (const l of body) {
      if (l.startsWith('```')) fenced = !fenced;
      else if (!fenced && /^\s*- /.test(l)) bullets.push(l);
    }
    assert.ok(bullets.length >= 5, `規則の箇条書きが少ない: ${bullets.length}`);
    const bad = bullets.filter((l) => !/\([^()]+\)\s*$/.test(l));
    assert.deepEqual(bad.map((l) => l.trim().slice(0, 50)), []);
  });

  test(`${o.file}: ECC を名指しする記述がない（機能 003 の FR-004）`, () => {
    assert.doesNotMatch(text(o.file), ECC_PATTERN);
  });
}

test('要約のファイルは、7つで、出典の URL に重複がない', () => {
  assert.equal(OFFICIAL.length, 7);
  assert.equal(new Set(OFFICIAL.map((o) => o.url)).size, 7);
});

// ---- 引用の中身を、出典ごとの形で検査する（コードレビュー: 「(whatever)」のような、でたらめな引用を通さない）
const bulletsOf = (file) => {
  const t = text(file).replace(/^---\n[\s\S]*?\n---\n/, '');
  const out = [];
  let fenced = false;
  for (const l of t.split('\n')) {
    if (l.startsWith('```')) fenced = !fenced;
    else if (!fenced && !l.startsWith('>') && /^\s*- /.test(l)) out.push(l);
  }
  return out;
};
const citationOf = (l) => /\(([^()]+)\)\s*$/.exec(l)?.[1];
const oneOf = (list) => (c) => list.includes(c);
const CITATION_RULES = {
  'cpp/core-guidelines.md': (c) => c.split(', ').every((x) => /^[A-Z]{1,3}\.\d+$/.test(x)),
  'rust/api-guidelines-naming.md': (c) => /^C-[A-Z-]+$/.test(c),
  'go/google-style.md': (c) => /^(Guide: .+|Decisions: .+ > .+)$/.test(c),
  // 出典のページに実在する見出し（検証済み）。新しい見出しを使うときは、出典で確かめて、ここに足す
  'csharp/ms-identifier-names.md': oneOf(['Naming rules', 'Naming conventions', 'Pascal case', 'Camel case', 'Primary constructor parameters', 'Type parameter naming guidelines']),
  'csharp/ms-coding-conventions.md': oneOf(['Language guidelines', 'String data', 'Constructors and initialization', 'Arrays and collections', 'Delegates', '`try-catch` and `using` statements in exception handling', '`&&` and `||` operators', '`new` operator', 'Event handling', 'Static members', 'LINQ queries', 'Implicitly typed local variables', 'File scoped namespace declarations', 'Place the using directives outside the namespace declaration', 'Style guidelines', 'Comment style', 'Layout conventions']),
  'unity/unity-style.md': oneOf(['識別子名', 'ケーシング用語', 'フィールドと変数', '列挙', 'クラスとインターフェース', 'メソッド', 'イベントとイベントハンドラー', '動詞を使う', 'System.Action を使用する', 'プレフィックスに「On」を付ける', 'プレフィックスと件名、アンダースコア', 'EventArgs は慎重に使用してください', '名前空間', 'プレフィックス', 'コードスタイルのヒントをさらに得る']),
  'unreal/epic-coding-standard.md': oneOf(['クラスの構成', '命名規則', '移植可能な C++ のコード', '標準ライブラリの使用', 'ガイドライン', 'Const を正しく設定する', 'フォーマットの例', 'C++11 とモダン言語の記法', '静的アサート', 'Override と Final', 'Nullptr', 'オート', 'Range-Based for', 'Lambda と匿名関数', '強い型付けの列挙型', 'ムーブ セマンティクス', 'デフォルト メンバー初期化子', '中括弧', 'If - Else', 'タブとインデント', 'Switch 文', '一般的なスタイルの問題', '名前空間', '物理的な依存関係', 'カプセル化']),
};

for (const [file, valid] of Object.entries(CITATION_RULES)) {
  test(`${file}: 引用は、出典ごとの形（ID、見出し）に合っている（FR-014）`, () => {
    const bad = bulletsOf(file).filter((l) => {
      const c = citationOf(l);
      return c === undefined || !valid(c);
    });
    assert.deepEqual(bad.map((l) => l.trim().slice(0, 70)), []);
  });
}

// ---- C# の要約の範囲: 出典は、ドキュメントのサンプル用の規約を含む。製品のコードに当てはめる項目だけを残す（コードレビュー）
test('C# の要約の冒頭に、出典がドキュメントのサンプル用の規約であることを示す注記がある', () => {
  for (const f of ['csharp/ms-identifier-names.md', 'csharp/ms-coding-conventions.md']) {
    assert.match(text(f), /^> \*\*Scope note\*\*:.*(documentation|docs)/m, f);
  }
});

test('C# の要約に、ドキュメントのサンプルだけに当てはまる項目がない', () => {
  const names = bulletsOf('csharp/ms-identifier-names.md').join('\n');
  assert.doesNotMatch(names, /\(Extra naming conventions\)/);
  assert.doesNotMatch(names, /syntax description/i);
  const conv = bulletsOf('csharp/ms-coding-conventions.md').join('\n');
  assert.doesNotMatch(conv, /unsigned types/);
  assert.doesNotMatch(conv, /\/\* \*\//);
});
