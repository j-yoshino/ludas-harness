import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { PLUGIN_DIR } from './helpers.mjs';
import { parseFrontmatter, sectionOf } from './okf-helpers.mjs';

// 規則は散文なので、このテストは、決めた文言（契約 contracts/file-local-helpers-rule-text.md）と構造を見張る。言い換えるときは、契約とこのテストを一緒に直す。
// 無名名前空間を使わない規則（機能 013）: cpp/coding-style.md の節「File-Local Helpers」。data-model §1 の項目 NS1〜NS6。
const FILE = 'cpp/coding-style.md';
const RULES = join(PLUGIN_DIR, 'rules');
const read = (f) => readFileSync(join(RULES, f), 'utf8').replace(/\r\n/g, '\n');
const section = () => sectionOf(read(FILE), 'File-Local Helpers');
const headings = (text) => [...text.matchAll(/^## (.+)$/gm)].map((m) => m[1]);
const bullets = (text) => text.split('\n').filter((l) => l.startsWith('- '));
const codeBlocks = (text) => [...text.matchAll(/^```(\w*)\n([\s\S]*?)^```$/gm)].map((m) => ({ lang: m[1], body: m[2] }));

function listMarkdown(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const p = join(dir, name);
    if (statSync(p).isDirectory()) return listMarkdown(p, base);
    return name.endsWith('.md') ? [p.slice(base.length + 1).split(/[\\/]/).join('/')] : [];
  });
}

// US1: 規則、名前、コード例
test('NS1: 節「File-Local Helpers」が、「Includes」の直後にあり、その次が「Class Layout」である', () => {
  const h = headings(read(FILE));
  const i = h.indexOf('File-Local Helpers');
  assert.ok(i >= 0, '節 File-Local Helpers がない');
  assert.equal(h[i - 1], 'Includes');
  assert.equal(h[i + 1], 'Class Layout');
});

test('NS1: 無名名前空間とファイルスコープの static を使わない。クラスのメンバーの static は対象外', () => {
  const s = section();
  assert.match(s, /Do not use an unnamed namespace \(`namespace \{ \.\.\. \}`\)/);
  assert.match(s, /file-scope `static`/);
  assert.match(s, /only one `\.cpp` file uses/);
  assert.match(s, /A `static` class member is not covered/);
});

test('NS2: 名前は、ファイル名から付ける（例 VisualLobbySceneInfo。Info はプロジェクトが決める。同じ名前のクラスを避ける）', () => {
  const s = section();
  assert.match(s, /namespace named after the file/);
  assert.match(s, /`VisualLobbySceneInfo` for `VisualLobbyScene\.cpp`/);
  assert.match(s, /Make the name from the file name/);
  assert.match(s, /`Info` in the example\) is up to the project/);
  assert.match(s, /same name as the file/);
  assert.match(s, /unique among the `\.cpp` files of the build/);
  assert.match(s, /add the folder or module name/);
});

test('NS4: cpp のコードブロックが 1 つあり、悪い例（無名名前空間）と良い例（VisualLobbySceneInfo）を含む', () => {
  const b = codeBlocks(section());
  assert.equal(b.length, 1);
  assert.equal(b[0].lang, 'cpp');
  assert.equal(b[0].body.split('MAX_RETRY_COUNT = 3').length - 1, 2);
  assert.match(b[0].body, /^namespace\n\{/m);
  assert.match(b[0].body, /^namespace VisualLobbySceneInfo\n\{/m);
});

test('NS4: 無名名前空間があるのは、節の例のコードブロックの悪い例 1 か所だけである（ほかのコードブロックにはない）', () => {
  for (const f of listMarkdown(RULES)) {
    const blocks = codeBlocks(read(f));
    blocks.forEach((b, i) => {
      const count = (b.body.match(/^\s*namespace\s*(\{|$)/gm) || []).length;
      const isExample = f === FILE && b.body.includes('VisualLobbySceneInfo');
      assert.equal(count, isExample ? 1 : 0, `${f} のコードブロック ${i + 1}: 無名名前空間の数が違う`);
    });
  }
});

test('description が file-local helpers を含み、rules/index.md の一覧の説明文と一致する', () => {
  const d = parseFrontmatter(read(FILE)).description;
  assert.match(d, /includes, file-local helpers, and class layout\.$/);
  const line = read('index.md').split('\n').find((l) => l.includes('(cpp/coding-style.md)'));
  assert.ok(line && line.endsWith(` - ${d}`), 'index.md の C++ の説明文が description と一致しない');
});

// US2: 理由（ビルドを壊さないための規則であること）
test('NS3: ビルドを壊さないための規則で、好みの問題ではない（ユニティビルド、翻訳単位、再定義エラー）', () => {
  const s = section();
  assert.match(s, /not a matter of taste/);
  assert.match(s, /to keep the build from breaking/);
  assert.match(s, /unity build/);
  assert.match(s, /translation unit/);
  assert.match(s, /redefinition error/);
});

test('NS3: あとから突然出る（どちらの作者も触っていないファイルで、ファイルの組み合わせが変わったとき）', () => {
  const s = section();
  assert.match(s, /neither of them touched/);
  assert.match(s, /when the set of files in the unity build changes/);
});

test('NS3: ファイル名から付けた名前は、ビルドの .cpp の中で一意なら衝突しない（ファイル名が一意とは書かない）', () => {
  const s = section();
  assert.match(s, /does not collide as long as it is unique among the `\.cpp` files of the build/);
  assert.doesNotMatch(s, /file name is unique/i);
});

test('NS3: 名前付きの名前空間の関数は外部リンケージを持つので、同じ名前が重なるとリンクのエラーにもなる', () => {
  const s = section();
  assert.match(s, /external linkage/);
  assert.match(s, /unnamed namespace or a `static` function/);
  assert.match(s, /fail at link time/);
});

test('NS3: 箇条書きの順は、規則、名前、理由で、理由はコードブロックの前にある', () => {
  const s = section();
  const b = bullets(s);
  assert.match(b[0], /^- Do not use an unnamed namespace/);
  assert.match(b[1], /^- Make the name from the file name/);
  assert.match(b[2], /^- This is a rule to keep the build from breaking/);
  assert.ok(s.indexOf(b[2]) < s.indexOf('```cpp'), '理由が、コードブロックの前にない');
});

// US3: 公式規約との関係（SF.22、Epic の Private）
test('NS5: 最後から 2 つ目の箇条書きが、SF.22 との食い違いで、この規則が優先すると書く', () => {
  const b = bullets(section());
  const sf = b[b.length - 2];
  assert.match(sf, /C\+\+ Core Guidelines SF\.22/);
  assert.match(sf, /does not mention unity builds/);
  assert.match(sf, /takes precedence over the official guideline/);
});

test('NS6: 最後の箇条書きが、Epic の Private 名前空間との関係を書く', () => {
  const last = bullets(section()).at(-1);
  assert.match(last, /Epic's standard/);
  assert.match(last, /nested `Private` namespace/);
  assert.match(last, /name made from the file name/);
});

test('箇条書きは 5 つで、疑い・推測を示す語（doubt、suspicious）がない（確かめた内容だけを書く）', () => {
  const s = section();
  assert.equal(bullets(s).length, 5);
  assert.doesNotMatch(s, /doubt|suspicious/i);
});

test('FR-009: 公式規約の要約と SOURCE.md に、この節の語がない', () => {
  for (const f of listMarkdown(RULES).filter((x) => /(core-guidelines|epic-coding-standard|SOURCE)/.test(x))) {
    const text = read(f);
    assert.doesNotMatch(text, /File-Local Helpers|VisualLobbySceneInfo/, `${f} が変わっている`);
  }
});

// US4: 日本語訳
const JA = join(PLUGIN_DIR, 'rules-ja', FILE);
const ja = () => readFileSync(JA, 'utf8').replace(/\r\n/g, '\n');
const jaSection = () => {
  const t = ja();
  const i = t.indexOf('## ファイルの中だけの補助\n');
  assert.ok(i >= 0, '訳に、節「ファイルの中だけの補助」がない');
  const rest = t.slice(i + 1);
  const j = rest.indexOf('\n## ');
  return j < 0 ? rest : rest.slice(0, j);
};

test('訳: 節「ファイルの中だけの補助」が、「インクルード」の直後、「クラスの並び」の前にある', () => {
  const h = headings(ja());
  const i = h.indexOf('ファイルの中だけの補助');
  assert.ok(i >= 0);
  assert.equal(h[i - 1], 'インクルード');
  assert.equal(h[i + 1], 'クラスの並び');
});

test('訳: コードブロックが英語と同じで、箇条書きの数も同じ（5）', () => {
  const en = codeBlocks(section());
  const jp = codeBlocks(jaSection());
  assert.equal(jp.length, 1);
  assert.equal(jp[0].body, en[0].body);
  assert.equal(bullets(jaSection()).length, bullets(section()).length);
});

test('訳: 必須の語（無名名前空間、static、VisualLobbySceneInfo、SF.22、Private、ユニティビルド）がある', () => {
  const s = jaSection();
  for (const w of ['無名名前空間', '`static`', 'VisualLobbySceneInfo', 'VisualLobbyScene.cpp', 'SF.22', '`Private`', 'ユニティビルド', '再定義', '一意', '外部リンケージ', 'フォルダー名かモジュール名']) {
    assert.ok(s.includes(w), `訳に ${w} がない`);
  }
  assert.match(s, /公式規約より優先する/);
});
