# ECC は rules だけを取り込み、`ecc@ecc` プラグインは入れない

> 置き換え済み: ECC 由来の rules は廃止した（[ADR-0004](0004-drop-ecc-rules-adopt-okf.md)）。

ECC のプラグイン `ecc@ecc` は、全言語のスキル・エージェント・コマンド・フックをまとめて入れる。plan・tdd・review 系のものは、anvil-harness の開発フロー（工程ごとに使うスキルを固定している）と重なる。言語で絞れるのは rules（`common`、`cpp`、`csharp`、`rust`）だけなので、rules だけをコピーして取り込む。言語別スキルが必要になったら、個別に追加する。また、rules は今後このハーネス側で変えていく前提なので、ECC の更新に自動で追従するプラグインの形は取らない。

## Considered Options

- **`ecc@ecc` プラグイン全部**: 導入は簡単だが、フローの二重化と、対象外の言語（C++・C#・Rust 以外）が入る。プラグイン内のスキルに `permissions.deny` が効くかは未確認。

## Consequences

- ECC の更新は自動で届かない。コピー元のタグとコミットを `SOURCE.md` に記録し、手動で更新する。
- フックやコマンドなど、rules 以外の ECC の機能は使えない。
