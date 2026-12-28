// OKF 化のテストが共有する定数と、フロントマターの読み取り（spec FR-021、contracts §1）。
// 外部パッケージは使わない。YAML の汎用の読み取りは作らず、固定の形だけを読む（research R6）。

const CPP_PATHS = ['**/*.cpp', '**/*.hpp', '**/*.cc', '**/*.hh', '**/*.cxx', '**/*.h', '**/CMakeLists.txt'];
const CS_PATHS = ['**/*.cs', '**/*.csx'];
const UNREAL_PATHS = ['**/*.cpp', '**/*.h', '**/*.hpp', '**/*.Build.cs', '**/*.Target.cs'];

// 残る 15 ファイル（機能 008 で common/japanese-writing.md を足した）（機能 004 で unreal/coding-style.md、機能 006 で unity/folder-layout.md を足した）（data-model §1）。paths は、この機能で変えない元の値（FR-010）。
// license は、公式規約の要約の x-ludas-license（contracts のライセンスの値の表）。
export const KEPT_FILES = [
  { file: 'common/coding-style.md', type: 'Rule', paths: undefined },
  { file: 'common/japanese-writing.md', type: 'Rule', paths: undefined },
  { file: 'cpp/coding-style.md', type: 'Rule', paths: CPP_PATHS },
  { file: 'cpp/core-guidelines.md', type: 'Guideline Summary', paths: CPP_PATHS, license: 'Standard C++ Foundation license' },
  { file: 'csharp/coding-style.md', type: 'Rule', paths: CS_PATHS },
  { file: 'csharp/ms-coding-conventions.md', type: 'Guideline Summary', paths: CS_PATHS, license: 'CC BY 4.0' },
  { file: 'csharp/ms-identifier-names.md', type: 'Guideline Summary', paths: CS_PATHS, license: 'CC BY 4.0' },
  { file: 'go/coding-style.md', type: 'Rule', paths: ['**/*.go', '**/go.mod', '**/go.sum'] },
  { file: 'go/google-style.md', type: 'Guideline Summary', paths: ['**/*.go', '**/go.mod'], license: 'CC BY 3.0' },
  { file: 'rust/coding-style.md', type: 'Rule', paths: ['**/*.rs'] },
  { file: 'rust/api-guidelines-naming.md', type: 'Guideline Summary', paths: ['**/*.rs'], license: 'Apache-2.0 OR MIT' },
  { file: 'unity/folder-layout.md', type: 'Rule', paths: ['Assets/**'] },
  { file: 'unity/unity-style.md', type: 'Guideline Summary', paths: ['**/*.cs'], license: 'No licence permitting reproduction was found' },
  { file: 'unreal/coding-style.md', type: 'Rule', paths: UNREAL_PATHS },
  { file: 'unreal/epic-coding-standard.md', type: 'Guideline Summary', paths: ['**/*.cpp', '**/*.h', '**/*.hpp', '**/*.Build.cs', '**/*.Target.cs'], license: 'No licence permitting reproduction was found' },
];

// 削除する 21 ファイル（FR-001、contracts §5）
export const DELETED_FILES = [
  ...['git-workflow', 'patterns', 'performance', 'security', 'testing'].map((n) => `common/${n}.md`),
  ...['cpp', 'csharp', 'go', 'rust'].flatMap((d) => ['hooks', 'patterns', 'security', 'testing'].map((n) => `${d}/${n}.md`)),
];

// 8 ルートごとに入るファイル（FR-005 の表）
const f = (...names) => names;
const COMMON = f('common/coding-style.md', 'common/japanese-writing.md');
const CPP = f('cpp/coding-style.md', 'cpp/core-guidelines.md');
const CSHARP = f('csharp/coding-style.md', 'csharp/ms-coding-conventions.md', 'csharp/ms-identifier-names.md');
const RUST = f('rust/coding-style.md', 'rust/api-guidelines-naming.md');
const GO = f('go/coding-style.md', 'go/google-style.md');
export const ROUTE_FILES = {
  unity: [...COMMON, ...CSHARP, 'unity/folder-layout.md', 'unity/unity-style.md'],
  unreal: [...COMMON, ...CPP, 'unreal/coding-style.md', 'unreal/epic-coding-standard.md'],
  'custom-cpp': [...COMMON, ...CPP],
  'server-cpp': [...COMMON, ...CPP],
  'custom-rust': [...COMMON, ...RUST],
  'server-rust': [...COMMON, ...RUST],
  'server-go': [...COMMON, ...GO],
  'server-csharp': [...COMMON, ...CSHARP],
};

// ECC を名指しする記述（FR-004）。大文字小文字を区別しない。
export const ECC_PATTERN = /\bECC\b|Everything Claude Code|affaan|ecc:|See skill/i;

// 5 つの coding-style.md に残す `##` の見出し（FR-002、contracts §4a）
export const CODING_STYLE_HEADINGS = {
  'common/coding-style.md': ['Source File Format', 'Grouping', 'One Responsibility per File', 'Error Reporting', 'Naming', 'Blank Lines', 'Comments', 'Import Order', 'Declaration Order', 'Local Variables', 'Names Fixed by Official Guidelines', 'Separator Format', 'Existing Files'],
  'cpp/coding-style.md': ['File Encoding', 'Comments', 'Parameters', 'Overriding', 'Algorithms', 'Numeric Literals', 'Control Statements', 'Loops', 'Initialization', 'Enumerations', 'Parameter Passing', 'Includes', 'File-Local Helpers', 'Class Layout', 'Feature Groups', 'Naming'],
  'csharp/coding-style.md': ['File Encoding', 'Formatting', 'Parameters', 'Overriding', 'Algorithms', 'Numeric Literals', 'Control Statements', 'Line Breaks in Conditions', 'Loops', 'Using Directives', 'Protected Members', 'Unity Prefixes', 'Comments', 'Expression-Bodied Members'],
  'go/coding-style.md': ['File Encoding', 'Flag Names'],
  'rust/coding-style.md': ['File Encoding', 'Line Breaks in Conditions'],
  'unreal/coding-style.md': ['Checking Builds', 'Algorithms', 'Comments', 'Class Layout', 'Enumerations', 'Memory Management', 'Containers and Strings', 'Headers', 'Object Creation', 'Object Validity', 'Parameters', 'Integer Types', 'Widgets', 'Local Variables'],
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

// 機能 004 で足す独自規則の置き場所と、自動の検査が探す語（data-model §1）。
// 語は、大文字小文字を区別しない正規表現。置き場所は、rules/ からの相対パス。
export const ADDED_ITEMS = {
  C1: { files: ['common/coding-style.md'], heading: 'One Responsibility per File', words: [/one responsibility/i] },
  C2: { files: ['common/coding-style.md'], heading: 'Error Reporting', words: [/assert/i, /\blog/i, /cause/i, /platform/i] },
  C3: { files: ['common/coding-style.md'], heading: 'Naming', words: [/abbreviation/i, /type name/i, /negat/i, /receiver/i, /\bid\b/, /\bmax\b/, /\bmin\b/, /takes precedence over the official/i] },
  C4: { files: ['common/coding-style.md'], heading: 'Blank Lines', words: [/before and after each control statement block/i, /`else`[^\n]*no blank line/i] },
  C5: { files: ['common/coding-style.md'], heading: 'Blank Lines', words: [/declaration/i, /import/i, /enumerator/i] },
  P1: { files: ['cpp/coding-style.md'], heading: 'Parameters', words: [/make a parameter `const`/i, /`const` reference/i] },
  S1: { files: ['csharp/coding-style.md'], heading: 'Parameters', words: [/`in` parameter/i, /`ref`/, /`out`/] },
  P2: { files: ['cpp/coding-style.md'], heading: 'Overriding', words: [/override/, /virtual/] },
  S2: { files: ['csharp/coding-style.md'], heading: 'Overriding', words: [/override/] },
  P3: { files: ['cpp/coding-style.md'], heading: 'Algorithms', words: [/<algorithm>/, /unreal/i] },
  S3: { files: ['csharp/coding-style.md'], heading: 'Algorithms', words: [/LINQ/] },
  P4: { files: ['cpp/coding-style.md'], heading: 'Numeric Literals', words: [/float/i, /`f`/] },
  S4: { files: ['csharp/coding-style.md'], heading: 'Numeric Literals', words: [/float/i, /`f`/] },
  P5: { files: ['cpp/coding-style.md'], heading: 'Control Statements', words: [/always write braces/i] },
  S5: { files: ['csharp/coding-style.md'], heading: 'Control Statements', words: [/always write braces/i] },
  P6: { files: ['cpp/coding-style.md'], heading: 'Control Statements', words: [/enum/i, /switch/i] },
  S6: { files: ['csharp/coding-style.md'], heading: 'Control Statements', words: [/enum/i, /switch/i] },
  P7: { files: ['cpp/coding-style.md'], heading: 'Control Statements', words: [/default/i, /comment/i] },
  S7: { files: ['csharp/coding-style.md'], heading: 'Control Statements', words: [/default/i, /comment/i] },
  O1: { files: ['csharp/coding-style.md', 'rust/coding-style.md'], heading: 'Line Breaks in Conditions', words: [/break before `\|\|` and `&&`/i, /operator starts the new line/i] },
  U1: { files: ['unreal/coding-style.md'], heading: 'Checking Builds', words: [/disable the unity build/i, /with `-stompmalloc`/i] },
  U2: { files: ['unreal/coding-style.md'], heading: 'Algorithms', words: [/Algo::[\s\S]*in place of a hand-written loop/] },
  // 機能 007: Unreal のウィジェットの規則（data-model §1）。見出しはすべて Widgets。
  W1: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/BindWidgetOptional/, /some screens/] },
  W2: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/fails to compile/] },
  W3: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/nullptr/, /Do not use `ensureAlways` or `check`/] },
  W4: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/every screen/] },
  W5: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/meta = \(BindWidget\)/, /meta = \(BindWidgetOptional\)/] },
  W6: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/GetWidgetFromName/, /Transient/] },
  W7: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/serialize/] },
  W8: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/does not apply/, /BindWidgetOptional/] },
  W10: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/must match the name of the member/] },
  // 機能 008: 日本語で書く文章の表記規則（data-model §1）。ファイルは common/japanese-writing.md。
  JW1: { files: ['common/japanese-writing.md'], heading: 'Scope', words: [/comments/, /documents/, /commit messages/, /pull request/, /issues/, /chat/] },
  JW2: { files: ['common/japanese-writing.md'], heading: 'Long Vowel Marks', words: [/`-er`, `-or` or `-ar`/, /in katakana with a long vowel mark/] },
  JW3: { files: ['common/japanese-writing.md'], heading: 'Long Vowel Marks', words: [/コンピューター/, /コンストラクター/] },
  JW4: { files: ['common/japanese-writing.md'], heading: 'Half-Width Spaces', words: [/Put a half-width space between Japanese text \(kana or kanji\) and a half-width letter or digit/] },
  JW5: { files: ['common/japanese-writing.md'], heading: 'Half-Width Spaces', words: [/12 時 00 分 00 秒/, /NuGet パッケージ/] },
  JW6: { files: ['common/japanese-writing.md'], heading: 'Half-Width Spaces', words: [/punctuation/, /bracket/] },
  JW7: { files: ['common/japanese-writing.md'], heading: 'Exceptions', words: [/code blocks/, /identifiers/, /URLs/, /paths/] },
  JW8: { files: ['common/japanese-writing.md'], heading: 'Exceptions', words: [/proper nouns/, /quotations/, /as written/] },
  JW9: { files: ['common/japanese-writing.md'], heading: 'Japanese Comments', words: [/every route/, /takes precedence over the official/, /US English/] },
  W9: { files: ['unreal/coding-style.md'], heading: 'Widgets', words: [/UPROPERTY\(Transient\)/, /naming rules/] },
};

// 項目 ID ごとの、置き場所の期待値と、導入計画に入るルートは、ROUTE_FILES から求める。

// `## <heading>` の節の本文を返す（次の `## ` の直前まで）。節が無いときは undefined。
export function sectionOf(text, heading) {
  const t = text.replace(/\r\n/g, '\n');
  const start = t.indexOf(`\n## ${heading}\n`);
  if (start < 0) return undefined;
  const rest = t.slice(start + 1);
  const next = rest.slice(3).search(/\n## /);
  return next === -1 ? rest : rest.slice(0, next + 3);
}

// 機能 005 で足す項目の置き場所と、自動の検査が探す語（data-model §1）。語は、大文字小文字を区別しない正規表現。
export const ADDED_ITEMS_005 = {
  CM1: { file: 'common/coding-style.md', heading: 'Comments', words: [/plain/i, /\bwhy\b/i] },
  CM2: { file: 'common/coding-style.md', heading: 'Comments', words: [/one-line summary/i, /callers/i, /declaration/i] },
  CM3: { file: 'common/coding-style.md', heading: 'Comments', words: [/TODO:/, /NOTE:/] },
  CM4: { file: 'common/coding-style.md', heading: 'Comments', words: [/true = /, /false = /] },
  CM5: { file: 'common/coding-style.md', heading: 'Comments', words: [/change history/i, /commented-out/i] },
  // CM6（日本語のコメント）は、機能 008 で common/japanese-writing.md の JW9 に移した。
  LA1: { file: 'common/coding-style.md', heading: 'Import Order', words: [/alphabetical/i] },
  LA2: { file: 'common/coding-style.md', heading: 'Declaration Order', words: [/abstraction/i, /pair/i, /insert/i] },
  LA3: { file: 'common/coding-style.md', heading: 'Local Variables', words: [/used once/i, /Unreal Engine/] },
  CP1: { file: 'cpp/coding-style.md', heading: 'Initialization', words: [/`\{\}`/, /`=`/, /takes precedence over the official/i] },
  CP2: { file: 'cpp/coding-style.md', heading: 'Enumerations', words: [/`MAX`/] },
  CP3: { file: 'cpp/coding-style.md', heading: 'Parameter Passing', words: [/`const T`/, /`const T&`/, /moved/i] },
  CP4: { file: 'cpp/coding-style.md', heading: 'Includes', words: [/own header/i, /shallow/i] },
  CP5: { file: 'cpp/coding-style.md', heading: 'Class Layout', words: [/`public:`/, /`protected`/, /takes precedence over the official/i] },
  CP6: { file: 'cpp/coding-style.md', heading: 'Feature Groups', words: [/\/\/---/] },
  CS1: { file: 'csharp/coding-style.md', heading: 'Using Directives', words: [/Import Order/, /`using`/] },
  CS2: { file: 'csharp/coding-style.md', heading: 'Protected Members', words: [/`protected`/, /takes precedence over the official/i] },
  UE1: { file: 'unreal/coding-style.md', heading: 'Memory Management', words: [/TObjectPtr/, /TWeakObjectPtr/, /TUniquePtr/] },
  UE2: { file: 'unreal/coding-style.md', heading: 'Containers and Strings', words: [/TArray/, /FString/, /FName/, /FText/] },
  UE3: { file: 'unreal/coding-style.md', heading: 'Headers', words: [/generated\.h/, /last/i] },
  UE4: { file: 'unreal/coding-style.md', heading: 'Object Creation', words: [/NewObject/, /delete/] },
  UE5: { file: 'unreal/coding-style.md', heading: 'Parameters', words: [/UObject/, /pointer to `const`/i] },
  UE6: { file: 'unreal/coding-style.md', heading: 'Integer Types', words: [/`uint8`/, /smallest/i] },
  UE7: { file: 'unreal/coding-style.md', heading: 'Local Variables', words: [/`const` intermediate/i, /Epic/] },
};

// 機能 006 で足す unity/folder-layout.md の、`##` の見出しと順序（contracts §2）。
export const FOLDER_LAYOUT_HEADINGS = ['Own and Imported Assets', 'Asset Type Folders', 'Scripts', 'Feature Folders', 'Screens', 'Namespaces'];

// 機能 006 で足す項目の、節の見出しと、自動の検査が探す語（data-model §1）。語は、大文字小文字を区別しない正規表現。
export const FOLDER_LAYOUT_ITEMS = {
  FL1: { heading: 'Own and Imported Assets', words: [/Assets\/@<ProjectName>\//, /nothing else/i] },
  FL2: { heading: 'Own and Imported Assets', words: [/ask the user/i, /<ProjectName>/] },
  FL3: { heading: 'Own and Imported Assets', words: [/imported/i, /do not edit/i] },
  FL4: { heading: 'Own and Imported Assets', words: [/sorts/i, /licence/i] },
  FL6: { heading: 'Asset Type Folders', words: [/choose one/i, /ask the user/i] },
  FL7: { heading: 'Asset Type Folders', words: [/only when you first need it/i] },
  FL8: { heading: 'Scripts', words: [/`Core`/, /`Presentation`/, /noEngineReferences/] },
  FL9: { heading: 'Scripts', words: [/may reference/i, /must not reference/i] },
  FL10: { heading: 'Scripts', words: [/by feature/i, /child folder/i] },
  FL11: { heading: 'Scripts', words: [/do not number/i, /digit/i] },
  FL12: { heading: 'Feature Folders', words: [/what the code changes/i, /UI\//, /Manager/, /disappear/i] },
  FL13: { heading: 'Feature Folders', words: [/Replace/, /common to every game/i] },
  FL14: { heading: 'Screens', words: [/Scenes\/<buildIndex>_<Name>\//, /buildIndex/] },
  FL15: { heading: 'Screens', words: [/Prefabs\/3_InGame\//] },
  FL16: { heading: 'Screens', words: [/100_Common/] },
  FL17: { heading: 'Namespaces', words: [/MyGame\.Core\.Player/, /without the/i] },
  FL18: { heading: 'Namespaces', words: [/unity\/unity-style\.md/] },
  FL19: { heading: 'Namespaces', words: [/takes precedence over the official/i, /reverse domain/i] },
};

// 種類別フォルダ 14 種（FL5。data-model §1）。`Asset Type Folders` に、`Name`: の形で、1 回ずつ出る。
export const ASSET_TYPE_FOLDERS = ['Scenes', 'Scripts', 'Prefabs', 'Animations', 'Materials', 'Physics Materials', 'Fonts', 'Textures', 'Models', 'Meshes', 'Particles', 'Audio', 'Shaders', 'Data'];
