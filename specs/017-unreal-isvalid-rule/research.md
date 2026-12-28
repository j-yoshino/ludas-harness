# Research: `UObject` の有効性の判定

## R1. `IsValid()` の定義（公式）

- **Decision**: 規則の理由は「`IsValid()` は、`nullptr` でなく、到達可能で、破棄予定でもゴミでもないときだけ true を返す。`nullptr` との比較は、破棄を指示されたオブジェクトを通す」と書く。
- **Rationale**: 公式の API リファレンス（https://dev.epicgames.com/documentation/en-us/unreal-engine/API/Runtime/CoreUObject/IsValid 、UE 5.9）の説明は "Return true if the object is usable: non-null, reachable and not pending kill or garbage"（2026-12-28 に、サブエージェントが取得して確認）。
- **書かないこと**: GC の前に参照がいつ `nullptr` になるかは、書かない。公式の Unreal Object Handling のページは、破棄された Actor と Component の参照（反映対象のもの）が自動で `nullptr` になると述べるが、UE4 時代の文が残るページで、UE5 の挙動は確認できていない。規則は、この挙動に依存しない。

## R1a. レビューの指摘で確かめたこと

- Object Pointers のページ（UE 5.9）は、"`TObjectPtr` is only garbage collection safe if it is marked as a `UPROPERTY`" と述べる。
- Interfaces のページは、`TScriptInterface` からオブジェクトを取り出すには `GetObject` を使うと述べる。インターフェイスのポインターを `UObject` 派生のクラス（例は `AActor`）へ `Cast` する例がある。`Cast<UObject>` の例そのものはない。
- どちらも 2026-12-28 に、サブエージェントが取得して確認した。

## R2. 影響するテスト

見出し 1 つと Widgets の文を仮に変えて `npm test` を実行した（実行後に元へ戻した）。746 件成功、5 件失敗。

- `tests/added-rules-unreal.test.mjs` の W3: `nullptr` の確認を期待している。`IsValid()` に直す。
- `tests/okf-helpers.mjs` の見出しの一覧: `Object Validity` を足す。
- 日本語訳のテスト 3 件（ハッシュ 2 件と、見出し、箇条書き、コードブロックの数の一致）: 訳を直して stamp すれば通る。

## R3. 置き場所

- **Decision**: 新しい節 "Object Validity" を、"Object Creation" の次に置く。
- **Alternatives considered**: "Memory Management" に足す → 持ち方の規則と混ざる。

## R4. 版と更新の伝え方

版を 0.17.0 にし、README と CHANGELOG.md に同じ要約を足す。更新の確認の仕組みは変えない。
