---
type: Guideline Summary
description: "Condensed naming and style rules from Unity's C# scripting tips."
paths:
  - "**/*.cs"
sources:
  - resource: "https://unity.com/ja/how-to/naming-and-code-style-tips-c-scripting-unity"
    title: "Unity: Naming and code style tips for C# scripting in Unity"
    x-ludas-license: "No licence permitting reproduction was found"
---
# Unity — C# naming and style tips (condensed)

> This file extends [common/coding-style.md](../common/coding-style.md) with Unity specific content. It applies on top of the C# rules of this project.
> **Source**: https://unity.com/ja/how-to/naming-and-code-style-tips-c-scripting-unity
> **License**: No licence permitting reproduction was found for the source (Unity Technologies). This file is a condensed paraphrase, not a copy.
> **Retrieved**: 2026-11-29
> **Citations**: `(メソッド)` is the section heading on the source page (Japanese).
> **Precedence**: this file > the C# rules of this project (official language rules) > the `coding-style.md` of this set. Where rules conflict, the higher one wins; non-conflicting rules all apply.

## Identifiers and casing
- Keep identifiers to plain ASCII letters and digits; symbols and exotic characters can break Unity tooling (識別子名)
- Use camelCase for locals and parameters, e.g. `maxHealth` (ケーシング用語)
- Use PascalCase for classes, methods and public members, e.g. `PlayerController` (ケーシング用語)
- Snake_case and kebab-case exist as casing styles; kebab-case is common in CSS and is the style suggested for UI Toolkit USS (ケーシング用語)
- Hungarian notation (type encoded in the name) is an old convention and uncommon in Unity development (ケーシング用語)

## Fields and variables
- Name non-bool variables with nouns that say clearly what they hold (フィールドと変数)
- Start bool names with a verb such as `isDead` or `hasKey`, so they read as a yes/no question (フィールドと変数)
- Choose pronounceable, searchable, intention-revealing names; abbreviating costs more than it saves (フィールドと変数)
- One-letter names are acceptable only in loops and math (フィールドと変数)
- Prefer natural word order, e.g. `HorizontalAlignment` rather than `AlignmentHorizontal` (フィールドと変数)
- Prefer a property with a public getter over a public field (フィールドと変数)
- Use PascalCase for public fields and camelCase for private ones (フィールドと変数)
- Consider an underscore or `m_` prefix, or `this.`, to tell private members from locals; many developers skip prefixes (フィールドと変数)
- Prefix constants with `k_` plus PascalCase (for example `k_MaxRetries`) to tell them from variables (フィールドと変数)
- Static variables may take an `s_` prefix; public fields, properties, locals and parameters usually take none (フィールドと変数)
- Apply access modifiers consistently, and state them explicitly where the team standard requires it (フィールドと変数)
- Use `protected` when subclasses must reach a member (フィールドと変数)
- Declare one variable per line (フィールドと変数)
- Drop the class name from member names: `Score` inside `Player`, not `PlayerScore` (フィールドと変数)
- Leave out initialisers that restate defaults, such as `= 0` or `= null` (フィールドと変数)
- Avoid jokey or punning names; they hide the purpose (フィールドと変数)
- Use `var` only when the type is obvious from the right-hand side, per the team style guide (フィールドと変数)

## Enums
- Use PascalCase for enum type names and their values (列挙)
- Name an ordinary enum with a singular noun, with no prefix or suffix (列挙)
- Name a `[Flags]` bitwise enum with a plural noun (列挙)

## Classes and interfaces
- Name classes with a PascalCase noun or noun phrase (クラスとインターフェース)
- Allow one `MonoBehaviour` per file, and name the file after that class (クラスとインターフェース)
- Prefix interfaces with `I` and follow with a capability-describing adjective, e.g. `IDamageable` (クラスとインターフェース)

## Methods
- Start method names with a verb or verb phrase, plus context if needed, e.g. `FindTarget` (メソッド)
- Write parameter names in camelCase (メソッド)
- Name methods that return bool as questions, e.g. `IsGameOver` or `HasStartedTurn` (メソッド)

## Events and handlers
- Name events as verb phrases that state the change (イベントとイベントハンドラー)
- Mark before versus after with a present or past participle, e.g. `OpeningDoor` and `DoorOpened` (動詞を使う)
- Default to `System.Action` for gameplay events instead of defining new delegates (System.Action を使用する)
- Agree as a team whether to use `Action` or `EventHandler`, then stay consistent (System.Action を使用する)
- Raise an event from a method with an `On` prefix, e.g. `OnDoorOpened` (プレフィックスに「On」を付ける)
- Invoke with the null-conditional form so an event with no subscribers is safe (プレフィックスに「On」を付ける)
- Name an observer's handler as subject, underscore, event, e.g. `GameEvents_DoorOpened` (プレフィックスと件名、アンダースコア)
- Create a custom `EventArgs` type only when you must pass extra data (EventArgs は慎重に使用してください)
- When an event needs extra data, derive from `System.EventArgs` or use a custom struct, such as a read-only one (EventArgs は慎重に使用してください)

## Namespaces
- Use namespaces so your types do not collide with others or with asset-store code (名前空間)
- Write namespaces in PascalCase, with no underscores or special symbols (名前空間)
- Add `using` directives at the top of the file instead of repeating the namespace (名前空間)
- Organise sub-namespaces with dots, e.g. `MyGame.AI` and `MyGame.UI` (名前空間)
- Mirror the folder structure in the namespace hierarchy (名前空間)
- Qualify a type with its namespace when two imported namespaces define the same type name (プレフィックス)

## Further formatting
- Follow the team code style guide for general layout beyond these naming rules (コードスタイルのヒントをさらに得る)
