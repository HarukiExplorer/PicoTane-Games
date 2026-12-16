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

## Web からの制作依頼

本体の `npm run dev:github` はテンプレートで、`npm run dev:github-ai` はAIで [Make a game](.github/workflows/generate.yml) を起動します。AI モードのみ、このリポジトリの Actions Secrets に `OPENAI_API_KEY` が必要です。

- 依頼IDと実行IDで進捗を管理します。実装とブラウザの自動試遊は読み取り専用ジョブで実行します。
- 別ジョブで検証済みの3ファイルだけを保存します。新しい作品には専用のブランチとPRを作成し、修正は同じPRに追加します。
- PR本文の試遊リンクはコミットを固定しています。既定のリンクを開くには、本体を `npm run dev:github` で起動してください。
- ワークフローから自分のPRを承認する処理はありません。人間のコード所有者が内容を確認します。
- 本体の `npm run github:check` は `check_only` で実際のActionsを起動します。AIやPR作成は使いません。

詳細は [Web と Actions の連携仕様](https://github.com/HarukiExplorer/PicoTane/blob/main/docs/github.md) を参照してください。
