---
title: デプロイと Giscus
description: ROOT_BASE を使用して JoeDocs を GitHub Pages にデプロイし、Giscus コメントを設定します。
---

JoeDocs には `.github/workflows/deploy.yml` の GitHub Actions ワークフローが含まれており、`master` へのプッシュごとにすべてのサブサイトをビルドして `dist/` を GitHub Pages に公開します。

## `/JoeDocs/` 配下でのホスティング（GitHub Pages サブパス）

`https://Histar4522.github.io/JoeDocs/` でホスティングする場合、以下を満たすために `ROOT_BASE` を `/JoeDocs/` に設定する必要があります。

- 中央ハブのリンクと `styles.css` が `/JoeDocs/` 配下で解決されること。
- 各サブサイトに `SITE_BASE=/JoeDocs/<slug>/` が渡されること。
- ハブへの戻りリンク（`process.env.ROOT_BASE || '/'`）が `/JoeDocs/` を指すこと。

`.github/workflows/deploy.yml` は `ROOT_BASE: /JoeDocs/` と `HUB_REPO_URL` を自動的に設定します。プッシュ前にローカルで同じサブパスビルドをテストするには：

```sh
# macOS / Linux
ROOT_BASE=/JoeDocs/ npm run build

# Windows PowerShell
$env:ROOT_BASE='/JoeDocs/'; npm run build; Remove-Item Env:ROOT_BASE
```

カスタムドメインや `<user>.github.io` のルートリポジトリへ移行する場合は、`ROOT_BASE` を `/` に変更してください。

## Giscus コメントの有効化

`templates/starlight-docs/` から作成した Starlight サイトには、`src/components/Footer.astro` にテーマ同期済みの Giscus コメントコンポーネントが含まれています。

1. GitHub リポジトリ設定で **Discussions** を有効にし、[Giscus GitHub App](https://github.com/apps/giscus) をインストールします。
2. [giscus.app](https://giscus.app/) で設定値を生成します。
3. 設定値を `src/config/giscus.ts` にコミットするか、ビルド時の環境変数として指定します。
   - `GISCUS_REPO`
   - `GISCUS_REPO_ID`
   - `GISCUS_CATEGORY`
   - `GISCUS_CATEGORY_ID`

読者が Starlight のテーマを切り替えると、フッターは Giscus の `light` / `dark` テーマを自動的に同期します。
