// OKF 化のテストが共有する定数と、フロントマターの読み取り（spec FR-021、contracts §1）。
// 外部パッケージは使わない。YAML の汎用の読み取りは作らず、固定の形だけを読む（research R6）。

const CPP_PATHS = ['**/*.cpp', '**/*.hpp', '**/*.cc', '**/*.hh', '**/*.cxx', '**/*.h', '**/CMakeLists.txt'];
const CS_PATHS = ['**/*.cs', '**/*.csx'];

// 残る 12 ファイル（data-model §1）。paths は、この機能で変えない元の値（FR-010）。
// license は、公式規約の要約の x-ludas-license（contracts のライセンスの値の表）。
export const KEPT_FILES = [
  { file: 'common/coding-style.md', type: 'Rule', paths: undefined },
  { file: 'cpp/coding-style.md', type: 'Rule', paths: CPP_PATHS },
  { file: 'cpp/core-guidelines.md', type: 'Guideline Summary', paths: CPP_PATHS, license: 'Standard C++ Foundation license' },
  { file: 'csharp/coding-style.md', type: 'Rule', paths: CS_PATHS },
  { file: 'csharp/ms-coding-conventions.md', type: 'Guideline Summary', paths: CS_PATHS, license: 'CC BY 4.0' },
  { file: 'csharp/ms-identifier-names.md', type: 'Guideline Summary', paths: CS_PATHS, license: 'CC BY 4.0' },
  { file: 'go/coding-style.md', type: 'Rule', paths: ['**/*.go', '**/go.mod', '**/go.sum'] },
  { file: 'go/google-style.md', type: 'Guideline Summary', paths: ['**/*.go', '**/go.mod'], license: 'CC BY 3.0' },
  { file: 'rust/coding-style.md', type: 'Rule', paths: ['**/*.rs'] },
  { file: 'rust/api-guidelines-naming.md', type: 'Guideline Summary', paths: ['**/*.rs'], license: 'Apache-2.0 OR MIT' },
  { file: 'unity/unity-style.md', type: 'Guideline Summary', paths: ['**/*.cs'], license: 'No licence permitting reproduction was found' },
  { file: 'unreal/epic-coding-standard.md', type: 'Guideline Summary', paths: ['**/*.cpp', '**/*.h', '**/*.hpp', '**/*.Build.cs', '**/*.Target.cs'], license: 'No licence permitting reproduction was found' },
];

// 削除する 21 ファイル（FR-001、contracts §5）
export const DELETED_FILES = [
  ...['git-workflow', 'patterns', 'performance', 'security', 'testing'].map((n) => `common/${n}.md`),
  ...['cpp', 'csharp', 'go', 'rust'].flatMap((d) => ['hooks', 'patterns', 'security', 'testing'].map((n) => `${d}/${n}.md`)),
];

// 8 ルートごとに入るファイル（FR-005 の表）
const f = (...names) => names;
const COMMON = 'common/coding-style.md';
const CPP = f('cpp/coding-style.md', 'cpp/core-guidelines.md');
const CSHARP = f('csharp/coding-style.md', 'csharp/ms-coding-conventions.md', 'csharp/ms-identifier-names.md');
const RUST = f('rust/coding-style.md', 'rust/api-guidelines-naming.md');
const GO = f('go/coding-style.md', 'go/google-style.md');
export const ROUTE_FILES = {
  unity: [COMMON, ...CSHARP, 'unity/unity-style.md'],
  unreal: [COMMON, ...CPP, 'unreal/epic-coding-standard.md'],
  'custom-cpp': [COMMON, ...CPP],
  'server-cpp': [COMMON, ...CPP],
  'custom-rust': [COMMON, ...RUST],
  'server-rust': [COMMON, ...RUST],
  'server-go': [COMMON, ...GO],
  'server-csharp': [COMMON, ...CSHARP],
};

// ECC を名指しする記述（FR-004）。大文字小文字を区別しない。
export const ECC_PATTERN = /\bECC\b|Everything Claude Code|affaan|ecc:|See skill/i;

// 5 つの coding-style.md に残す `##` の見出し（FR-002、contracts §4a）
export const CODING_STYLE_HEADINGS = {
  'common/coding-style.md': ['Source File Format', 'Grouping'],
  'cpp/coding-style.md': ['File Encoding', 'Comments'],
  'csharp/coding-style.md': ['File Encoding', 'Formatting'],
  'go/coding-style.md': ['File Encoding'],
  'rust/coding-style.md': ['File Encoding'],
};

export const ALLOWED_TYPES = ['Rule', 'Guideline Summary'];
export const FORBIDDEN_KEYS = ['generated', 'verified', 'stale_after', 'status', 'tags', 'title', 'resource'];
const KEY_ORDER = ['type', 'description', 'paths', 'sources'];

// 二重引用符で囲んだ 1 行の値。値の中に " と \ は使えない（contracts §1 の制約 3）。
const QUOTED = /^"([^"\\]*)"$/;

function fail(msg) {
  throw new Error(`フロントマターが固定の形でない: ${msg}`);
}

function unquote(raw, what) {
  const m = QUOTED.exec(raw);
  if (!m) fail(`${what} が、二重引用符で囲んだ 1 行の文字列でない（" と \\ は使えない）: ${raw}`);
  return m[1];
}

// LF にそろえた全文から、先頭の `---` で囲んだ範囲を返す。BOM や先頭の空行は許さない（制約 8）。
function splitFrontmatter(text) {
  const t = text.replace(/\r\n/g, '\n');
  if (t.charCodeAt(0) === 0xfeff) fail('先頭が BOM である');
  if (!t.startsWith('---\n')) fail('先頭の行が、ちょうど --- でない');
  const end = t.indexOf('\n---\n', 3);
  if (end < 0) fail('閉じの --- がない');
  return t.slice(4, end).split('\n');
}

// type/description/paths/sources の固定の形だけを読む。形が外れたら、例外にする。
export function parseFrontmatter(text) {
  const lines = splitFrontmatter(text);
  const out = {};
  const keys = [];
  let i = 0;
  while (i < lines.length) {
    const line = lines[i];
    const m = /^([A-Za-z_][A-Za-z0-9_-]*):(?: (.*))?$/.exec(line);
    if (!m) fail(`トップレベルのキーとして読めない行: ${line}`);
    const [, key, rest] = m;
    if (FORBIDDEN_KEYS.includes(key)) fail(`禁止キー: ${key}`);
    if (!KEY_ORDER.includes(key)) fail(`許されないキー: ${key}`);
    keys.push(key);
    i += 1;
    if (key === 'type') {
      if (rest === undefined || !ALLOWED_TYPES.includes(rest)) fail(`type の値が、${ALLOWED_TYPES.join(' か ')} でない: ${rest}`);
      out.type = rest;
    } else if (key === 'description') {
      if (rest === undefined) fail('description の値がない（複数行は使えない）');
      const v = unquote(rest, 'description');
      if (v.trim() === '') fail('description が空');
      out.description = v;
    } else if (key === 'paths') {
      if (rest !== undefined) fail('paths は、次の行からのリストで書く');
      out.paths = [];
      while (i < lines.length && lines[i].startsWith('  - ')) {
        out.paths.push(unquote(lines[i].slice(4), 'paths の値'));
        i += 1;
      }
      if (out.paths.length === 0) fail('paths が空');
    } else {
      if (rest !== undefined) fail('sources は、次の行からのリストで書く');
      out.sources = [];
      while (i < lines.length && lines[i].startsWith('  - ')) {
        const entry = {};
        const want = ['resource', 'title', 'x-ludas-license'];
        let first = lines[i].slice(4);
        i += 1;
        for (let k = 0; k < want.length; k += 1) {
          const em = /^([A-Za-z0-9_-]+): (.*)$/.exec(first);
          if (!em || em[1] !== want[k]) fail(`sources のキーが ${want.join('、')} の順でない: ${first}`);
          const v = unquote(em[2], `sources の ${want[k]}`);
          if (v.trim() === '') fail(`sources の ${want[k]} が空`);
          entry[want[k]] = v;
          if (k < want.length - 1) {
            if (i >= lines.length || !lines[i].startsWith('    ')) fail('sources のエントリが途中で終わっている');
            first = lines[i].slice(4);
            i += 1;
          }
        }
        out.sources.push(entry);
      }
      if (out.sources.length === 0) fail('sources が空');
    }
  }
  // キーの並び（制約 1）
  const order = keys.map((k) => KEY_ORDER.indexOf(k));
  if (order.some((o, n) => n > 0 && o <= order[n - 1])) fail(`キーの並びが ${KEY_ORDER.join('、')} の順でない: ${keys.join('、')}`);
  if (!out.type) fail('type がない');
  if (!out.description) fail('description がない');
  if (out.type === 'Guideline Summary') {
    if (!out.sources || out.sources.length !== 1) fail('Guideline Summary は sources をちょうど 1 エントリ持つ');
  } else if (out.sources) {
    fail('Rule は sources を持たない');
  }
  return out;
}

// フロントマターを除いた本文（LF）
export function bodyOf(text) {
  const t = text.replace(/\r\n/g, '\n');
  const end = t.indexOf('\n---\n', 3);
  return end < 0 ? t : t.slice(end + 5);
}
