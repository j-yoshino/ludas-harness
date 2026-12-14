<!-- source: rules/unity/folder-layout.md · source-sha256: 0a05fedbf4d9b62dda0c1a14646fc19419df5cf935d38e33ae24f4413c15fe0a -->
> 英語の rules が正で、これは参考訳です。コード、識別子、ツール名、出典のタイトルは原文のままです。

> 読み込み条件（paths）: `Assets/**`

# Unity のフォルダー構成

## 制作物と取り込んだもの

- 自分で作るもの（コード、シーン、Prefab、画像、設定のアセット）は、すべて `Assets/@<ProjectName>/` の下に置き、それ以外のものは、そこに置かない。
- `<ProjectName>` が分からないときは、フォルダーを作る前に、利用者に確認する。勝手に決めない。
- 取り込んだもの（アセットストアのパッケージ、配布された素材、ライブラリ、UPM のパッケージではないプラグイン）は、取り込まれた階層のまま `Assets/` の直下に置き、手を入れない。
- 取り込んだものを変えたいときは、`Assets/@<ProjectName>/` の下に複製して、元のものは、そのまま残す。
- 制作物と取り込んだものを分けておくと、更新、削除、ライセンスの確認、差分の確認が簡単になる。
- `@` を付けると、フォルダーが `Assets/` の先頭に並び、取り込んだフォルダーと見分けやすくなる。

## 種類別のフォルダー

- `Assets/@<ProjectName>/` を、アセットの種類ごとに、次のフォルダーに分ける。
- `Scenes`: シーン（`.unity`）。
- `Scripts`: C# のスクリプト（`.cs`）。
- `Prefabs`: Prefab。
- `Animations`: アニメーションクリップと Animator Controller。
- `Materials`: マテリアル。
- `Physics Materials`: 物理マテリアル。
- `Fonts`: フォント。
- `Textures`: 画像。
- `Models`: 3D モデル（FBX、OBJ など）。
- `Meshes`: メッシュ。
- `Particles`: パーティクルシステム。
- `Audio`: 音。BGM と SE に分けてもよい。
- `Shaders`: 自作のシェーダー。
- `Data`: 設定やデータのアセット（ScriptableObject など）。
- `Models` と `Meshes` は役割が近い。プロジェクトで、どちらか 1 つに決める。決まっていないときは、最初の 3D アセットを置く前に、利用者に確認し、決まるまでは、どちらも作らない。
- フォルダーは、最初に必要になったときに作る。
- どのフォルダーにも当てはまらないアセットは、同じ形で、その種類の新しいフォルダーを足し、必要になったときに作る。

## Scripts

- `Scripts` の最上位を、`Core` と `Presentation` に分ける。
- `Core` は、Unity に依存しない。assembly definition は、エンジンへの参照を持たない設定（`noEngineReferences`）にする。
- `Presentation` は、Unity と、ライブラリに依存する。
- `Presentation` は `Core` を参照してよい。`Core` は `Presentation` を参照しない。`Core` を、Unity なしでテストできる状態に保つため。
- `Core` か `Presentation` かは、コードが何に依存するかで決める。Unity が必要なコード（MonoBehaviour、入力、UI、シーン）は `Presentation` に置き、必要ないコードは `Core` に置く。同じ機能名のフォルダーが、両方にあってよい。
- その下は、Scene 名や、`InGame`、`Run` のようなゲームの用語ではなく、機能名のフォルダーにする。assembly definition は 1 つのフォルダーの下にしか置けないので、最上位を Scene ごとに分けると、`Core` を 1 つのアセンブリにできなくなる。
- `UI` の下は、画面や部品ごとに子フォルダーを作る。
- `Scripts` の下のフォルダーには、番号をつけない。名前空間はフォルダーに従い、名前空間は数字で始められない。

## 機能名のフォルダー

- 機能名のフォルダーは、そのコードが、何に変化を与えるかで決める。
- ゲームの世界のものに変化を与えるコードは、そのものの名前のフォルダーに置く。プレイヤーなら `Player` で、ジャンプの入力、放物線、被弾の演出を含む。
- UI の部品に変化を与えるコードは、`UI/<部品>` に置く。たとえば、ボタンの操作、距離の表示、終了の確認。
- どれにも変化を与えず、ゲーム全体を動かすコードは、`Manager` に置く。たとえば、進行、画面の切り替え、入力マップの切り替え、設定の保存。
- 迷ったら、そのコードを消したら、何がなくなるかを考える。敵か、ボタンか、ゲームそのものか。
- ランナーゲームの例。`Player`、`Enemy`、`Background` は、ゲームごとに、そのゲームのものの名前に置き換える（パズルゲームなら、`Board` と `Piece`）。`UI` と `Manager` は、どのゲームでも共通である。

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
    ├── UI/            (画面や部品ごとに子フォルダー: Title、Options、Distance)
    └── Manager/       (子フォルダー: Progress、Navigation、Input、Settings)
```

## 画面

- Scene は、`Scenes/<buildIndex>_<Name>/<Name>Scene.unity` に置く。たとえば、`Scenes/0_StartUp/StartUpScene.unity`。
- 番号は、Build Settings の、その Scene の `buildIndex` と同じにする。
- `Scripts` と `Scenes` 以外の種類別フォルダーは、すべて、同じ番号をつけて、画面ごとに分ける。たとえば、`Prefabs/3_InGame/`。
- 複数の画面で使うアセットは、`<Type>/100_Common/` に置く。たとえば、`Textures/100_Common/`。
- 画面のフォルダーは、その種類と画面のアセットがあるときだけ作る。

## 名前空間

- 名前空間は、プロジェクト名（`@` を除く）で始め、`Assets/@<ProjectName>/Scripts/` の下のフォルダーに従う。`@` と `Scripts` は、名前空間に含めない。
- たとえば、`Assets/@MyGame/Scripts/Core/Player/` は、`MyGame.Core.Player` になる。
- これは、`unity/unity-style.md` の名前空間の規則（フォルダーの階層を写す）を、この構成に当てはめたものである。
- 名前空間は、Unity の手引きの `MyGame.AI` のように、プロジェクト名で始める。この規則は、`csharp/ms-identifier-names.md` の、逆ドメイン名表記を求める公式規約より優先する。
