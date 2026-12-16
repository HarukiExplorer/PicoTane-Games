# PicoTane Games

[PicoTane](https://github.com/HarukiExplorer/PicoTane) のゲームを収録しています。Webアプリ本体のコードやCloudflareの認証情報はここに置きません。

## 作品を試す

1. [本体の開発手順](https://github.com/HarukiExplorer/PicoTane#readme)に従い、ローカルのPicoTaneを起動します。
2. 公開作品は一覧から選べます。新しい作品はPRに記載の試遊リンクから、対象のコミットを確認します。
3. 動作、内容、コードをレビューします。承認された作品が `main` にマージされると、公開一覧に反映されます。

## 作品の構成

作品ごとに `games/<id>/game.json`、`game.js`、`cover.webp` を配置します。ゲーム内の操作や描画については[ゲームAPI](https://github.com/HarukiExplorer/PicoTane/blob/main/docs/game-api.md)を参照してください。

```sh
node .github/verify.mjs
```

Node.js 24 でファイル形式とサイズ、メタデータ、構文を検査します。ゲームのプログラムをNode.jsで実行しないでください。

## 運用

- `main` はPRと必須チェック `verify` で保護します。ゲームディレクトリは [CODEOWNERS](.github/CODEOWNERS) によるレビュー対象です。
- `games/<24桁の作品ID>` からの自動作成PRは、該当作品の3ファイルだけを変更できます。
- DependabotでGitHub Actionsの更新を毎週確認します。リポジトリにnpmパッケージはありません。
- 初期作品の表紙と制作記録は [ARTWORK.md](ARTWORK.md) にあります。
