# Contract: 新しい規則のファイル `unity/folder-layout.md` の形

機能 003・004・005 の契約に従う。ここでは、この機能で足すファイルと、変える部分だけを書く。

## 1. ファイルの場所とフロントマター

`plugins/ludas-harness/rules/unity/folder-layout.md`。003 の固定の形で書く（BOM なし、1 行目が `---`）。

```yaml
---
type: Rule
description: "Project-specific Unity rules: where assets and scripts go, the folder layout by asset type and by screen, and namespaces that follow the script folders."
paths:
  - "Assets/**"
---
```

- `description` は、二重引用符、1 行、`"` と `\` を含まない。14 ファイルで重複しない。
- `sources` は持たない（独自規則なので。`coding-style.md` と同じ）。
- `x-ludas-license` など、公式規約の要約だけのキーは、持たない。

## 2. 本文の見出しと順序

`# Unity Folder Layout` のあと、次の `##` の見出しを、この順に置く。

1. `## Own and Imported Assets`
2. `## Asset Type Folders`
3. `## Scripts`
4. `## Feature Folders`
5. `## Screens`
6. `## Namespaces`

## 3. 本文（英語の案）

規則は、英語の箇条書き 1 行 1 文を基本とする。`<ProjectName>` は、プロジェクト名（`@` を除く）。

```markdown
# Unity Folder Layout

## Own and Imported Assets

- Put everything you create (code, scenes, prefabs, images, settings assets) under `Assets/@<ProjectName>/`, and put nothing else there.
- If you do not know `<ProjectName>`, ask the user before you create the folder. Do not invent it.
- Leave imported assets (Asset Store packages, distributed assets, libraries, and plug-ins that are not UPM packages) directly under `Assets/`, in the hierarchy they arrive in, and do not edit them.
- To change an imported asset, copy it under `Assets/@<ProjectName>/` and leave the original in place.
- Keeping own and imported assets apart makes updates, deletions, licence checks and diffs easy.
- The `@` sorts the folder to the top of `Assets/` and sets it apart from the imported folders.

## Asset Type Folders

- Split `Assets/@<ProjectName>/` into the folders below, by asset type.
- `Scenes`: scenes (`.unity`).
- `Scripts`: C# scripts (`.cs`).
- `Prefabs`: prefabs.
- `Animations`: animation clips and Animator Controllers.
- `Materials`: materials.
- `Physics Materials`: physics materials.
- `Fonts`: fonts.
- `Textures`: images.
- `Models`: 3D models (FBX, OBJ and the like).
- `Meshes`: meshes.
- `Particles`: particle systems.
- `Audio`: sound. You may split it into BGM and SE.
- `Shaders`: custom shaders.
- `Data`: settings and data assets, such as ScriptableObjects.
- `Models` and `Meshes` overlap: choose one of them for the project. If the project has not chosen, ask the user before you place the first 3D asset, and create neither until then.
- Create a folder only when you first need it.
- When an asset fits none of these folders, add a new folder for its type in the same way, and create it only when needed.

## Scripts

- Split `Scripts` at the top into `Core` and `Presentation`.
- `Core` does not depend on Unity: its assembly definition has no engine references (`noEngineReferences`).
- `Presentation` depends on Unity and on libraries.
- `Presentation` may reference `Core`. `Core` must not reference `Presentation`, so that `Core` stays testable without Unity.
- Choose between `Core` and `Presentation` by what the code depends on: code that needs Unity (MonoBehaviours, input, UI, scenes) goes in `Presentation`, and code that does not need Unity goes in `Core`. The same feature folder may exist under both.
- Below them, name the folders by feature, not by scene or by game term such as `InGame` or `Run`. An assembly definition can sit under only one folder, so splitting by scene at the top would stop `Core` from being a single assembly.
- Under `UI`, use one child folder per screen or part.
- Do not number the folders under `Scripts`. Namespaces follow the folders, and a namespace cannot start with a digit.

## Feature Folders

- Decide the feature folder by what the code changes.
- Code that changes a thing in the game world goes in a folder named after that thing. For the player it is `Player`, and it covers jump input, the arc, and the hit effect.
- Code that changes a part of the UI goes in `UI/<part>`, such as button handling, the distance display, or a quit confirmation.
- Code that changes none of them and runs the whole game goes in `Manager`, such as progress, screen switching, input-map switching, or saving settings.
- When you are unsure, ask what would disappear if you deleted the code: enemies, the buttons, or the game itself.
- Example for a runner game. Replace `Player`, `Enemy` and `Background` with the things of your own game (for a puzzle game, `Board` and `Piece`). `UI` and `Manager` are common to every game.

    Scripts/
    ├── Core/
    │   ├── Player/
    │   ├── Enemy/
    │   ├── Background/
    │   ├── UI/
    │   └── Manager/
    └── Presentation/
        ├── Player/
        ├── Enemy/
        ├── Background/
        ├── UI/            (one child folder per screen or part: Title, Options, Distance)
        └── Manager/       (child folders: Progress, Navigation, Input, Settings)

## Screens

- Put each scene at `Scenes/<buildIndex>_<Name>/<Name>Scene.unity`, for example `Scenes/0_StartUp/StartUpScene.unity`.
- Use the same number as the scene's `buildIndex` in Build Settings.
- Split every type folder except `Scripts` and `Scenes` by screen with the same number, for example `Prefabs/3_InGame/`.
- Put assets shared by several screens in `<Type>/100_Common/`, for example `Textures/100_Common/`.
- Create a screen folder only when an asset of that type and screen exists.

## Namespaces

- Start the namespace with the project name (without the `@`), and follow the folders below `Assets/@<ProjectName>/Scripts/`. `@` and `Scripts` are not part of the namespace.
- For example, `Assets/@MyGame/Scripts/Core/Player/` uses `MyGame.Core.Player`.
- This is how the namespace rule in `unity/unity-style.md` (mirror the folder structure) applies to this layout.
- Begin the namespace with the project name, as the Unity guide does with `MyGame.AI`; this rule takes precedence over the official guideline in `csharp/ms-identifier-names.md` that asks for reverse domain name notation.
```

注: 木構造のコードは、実際のファイルでは、コードブロック（` ``` `）で囲む。この契約の中では、入れ子を避けて、字下げで示した。

## 4. 追加する規則の約束

- 見出しの数と順序は、§2 のとおり（6 つ）。
- 「公式規約より優先する」と書く規則は、1 か所（`Namespaces` の最後の 1 文）。書き方は、`this rule takes precedence over the official guideline` を含む 1 文。
- 種類別フォルダ 14 種の名前が、`Asset Type Folders` に、1 回ずつ、`` `Name`: `` の形で出る（SC-002）。
- `Scenes` は、`Screens` で、画面ごとの形を持つので、`Asset Type Folders` では、「シーン」とだけ書く。
- 名前の接頭辞（`arg`、`r_`、`p_`、`m_`）を使った例を、書かない（機能 005 から続く決まり）。

## 5. 変える、ほかのファイル

| ファイル | 変更 |
|----------|------|
| `rules/index.md` | `# unity` の節に、新しいファイルへのリンクと `description` を足す（ファイル名の順: `folder-layout.md`、`unity-style.md`）。計 14 ファイル |
| `rules/SOURCE.md` | 3 行目の、「5 つの `coding-style.md`」の文を、実態に合わせて直す（research R7 の G2） |
| `.claude-plugin/plugin.json` | 版 0.6.0 |
| `README.md` | 0.6.0 の段落 |

範囲外（規則に書かない）: `Resources`、`Plugins`、`Editor`、`Editor Default Resources`、`Gizmos`、`StreamingAssets`（利用者の判断。spec の Clarifications）。

変えないもの: 公式の要約 7 件、既存の 6 つの `coding-style.md`、`routes.json`、`ludas-rules.mjs`、`tools/rules-ja.mjs`、`config/deny.json`、`skills/setup`、`specs/001`〜`specs/005`。

## 6. 日本語訳

- `docs/rules-ja/unity/folder-layout.md` を、英語の構造に合わせて訳す。見出し、箇条書き、コードブロックの数を、英語と合わせる。
- 先頭の注記（「読み込み条件（paths）」）は、`` `Assets/**` `` にする。
- 1 行目のハッシュは、`node tools/rules-ja.mjs stamp unity/folder-layout.md` で書く。
