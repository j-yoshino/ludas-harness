# Contract: 節 Widgets の本文の案

`unreal/coding-style.md` の `## Integer Types` の後に、次を足す（英語が正。訳は `docs/rules-ja`）。

````markdown
## Widgets

- In a parent class of a widget blueprint (WBP) that several screens share, bind a widget with `meta = (BindWidgetOptional)` when some screens have it and others do not. `meta = (BindWidget)` fails to compile the WBP of any screen that has no widget of that name, and so that screen can no longer use the parent class.
- A `BindWidgetOptional` member is `nullptr` on a screen that has no such widget. Check it for `nullptr` before you use it. Do not use `ensureAlways` or `check` for it: a missing widget is expected on those screens, so it is not an error.
- Keep `meta = (BindWidget)` for a widget that every screen has.
- With `BindWidget` and `BindWidgetOptional`, the name of the widget in the WBP must match the name of the member.
- Mark a member that you fetch yourself (for example with `GetWidgetFromName`) and keep in a field with `UPROPERTY(Transient)`. You fill it at run time, so the engine must not serialize this reference. This follows the rule above to hold a `UObject` in a `UPROPERTY`. This does not apply to a member bound with `BindWidget` or `BindWidgetOptional`, because the engine fills those.
- The member names below only show the rules: follow the naming rules of each project.

```cpp
// Every screen has it. A screen without it fails to compile.
UPROPERTY(meta = (BindWidget))
TObjectPtr<UTextBlock> TitleText;

// Some screens have it. It is nullptr on a screen without it.
UPROPERTY(meta = (BindWidgetOptional))
TObjectPtr<UButton> CloseButton;

// Fetched with GetWidgetFromName. Not serialized.
UPROPERTY(Transient)
TObjectPtr<UWidget> CachedWidget;
```
````

実装のとき、marker（data-model §1）が文面に含まれるよう、語を合わせる（例: 「some screens」「fails to compile」「every screen」「serialize」「must match the name of the member」「does not apply」「naming rules」）。`description` は、「…, headers, object creation, parameters, integer types, widgets, and local variables.」とする。
