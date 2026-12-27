---
title: クイックスタート
description: Astro Starlight テンプレートを使用して JoeDocs に新しいドキュメントサイトを作成・公開します。
---

JoeDocs は `sites/` 内の `site.manifest.json` を含む各フォルダを自動検出し、個別にビルドして `/<slug>/` にマウントします。

## 1. Starlight スターターテンプレートをコピー

`templates/starlight-docs/` を `sites/` 配下の新しいディレクトリ（プロジェクトの URL スラッグ名。アンダースコア `_` よりハイフン `-` を推奨、例: `my-project-docs`）にコピーします。

```sh
cp -r templates/starlight-docs sites/my-project-docs
```

`sites/` 直下のすべてのサブディレクトリはルートの npm ワークスペース（`"workspaces": ["sites/*"]`）で依存関係を共有します。サイトごとの `package-lock.json` はコミットしないでください。テンプレートの `astro` と `@astrojs/starlight` はルートの `node_modules/` から共有されています。サイトの `package.json` に新しい依存関係を追加した場合は、リポジトリルートで一度 `npm install` を実行してください（未インストールの場合は `npm run build` が自動で実行します）。

## 2. `site.manifest.json` を設定

`sites/my-project-docs/site.manifest.json` にサイトのメタデータを記述します。

```json
{
  "title": "My Project Docs",
  "slug": "my-project-docs",
  "description": "Guides, API references, and tutorials for My Project.",
  "outDir": "dist",
  "buildCommand": "npm run build",
  "tags": ["docs", "starlight", "markdown"],
  "framework": "Astro Starlight",
  "links": [
    { "label": "Getting Started", "path": "guides/getting-started/" }
  ]
}
```

## 3. `astro.config.mjs` を更新

`sites/my-project-docs/astro.config.mjs` を開き、`base: process.env.SITE_BASE || '/'` と `trailingSlash: 'always'` をそのまま維持した上で、`title`、`description`、`sidebar` を設定します。

```js
export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'My Project Docs',
      description: 'Guides and references for My Project.',
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
    }),
  ],
});
```

## 4. Markdown / MDX ページを作成

`sites/my-project-docs/src/content/docs/` にページを追加します。ヒーローアクションや Markdown リンクには相対パス（例: `guides/getting-started/`）を使用し、どの `SITE_BASE` でも正しく解決されるようにしてください。

## 5. ローカルでビルド・プレビュー

リポジトリルートから次を実行します。

```sh
npm run build
npm run preview
```

表示されたローカル URL を開き、以下を確認します。

- `/` に新しい **JoeDocs** カードが表示され、検索とトピックフィルタが動作すること。
- `/<your-slug>/` でスタイル・スクリプト・アセットがすべて読み込まれること。
- 上部ナビゲーションバーの **All docs** から JoeDocs インデックスに戻れること。
