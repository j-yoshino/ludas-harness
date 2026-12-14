---
type: Rule
description: "Project-specific Unity rules: where assets and scripts go, the folder layout by asset type and by screen, and namespaces that follow the script folders."
paths:
  - "Assets/**"
---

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

```text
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
```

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
