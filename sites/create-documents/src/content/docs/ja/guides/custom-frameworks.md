---
title: カスタムフレームワーク
description: Vite、VitePress、Next.js 静的エクスポート、またはプレーンな HTML/CSS フォルダを JoeDocs でホスティングします。
---

JoeDocs はフレームワーク非依存です。静的ファイルを出力し、アセットパスで `SITE_BASE` を尊重する限り、任意の静的サイトジェネレータ、フロントエンドバンドラー、またはプレーン HTML フォルダを利用できます。

## バンドラーと静的サイトジェネレータ

プロジェクトを `sites/<slug>/` に配置します（アンダースコア `_` よりハイフン `-` を推奨）。`sites/*` 直下のサブサイトはルート npm ワークスペースに参加するため、共有パッケージはサイトごとの `npm ci` や `package-lock.json` なしでルート `node_modules/` に配置されます。

ベースパスとして `process.env.SITE_BASE || '/'` を読み込むように設定します。

### Vite (`vite.config.js`)

```js
import { defineConfig } from 'vite';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
});
```

### Astro (`astro.config.mjs`)

```js
import { defineConfig } from 'astro/config';

export default defineConfig({
  base: process.env.SITE_BASE || '/',
});
```

### VitePress (`.vitepress/config.mjs`)

```js
export default {
  base: process.env.SITE_BASE || '/',
};
```

### Next.js 静的エクスポート (`next.config.mjs`)

```js
const base = (process.env.SITE_BASE || '/').replace(/\/$/, '');

export default {
  output: 'export',
  basePath: base || undefined,
};
```

## プレーンな静的 HTML サイト

`index.html`、CSS、クライアントスクリプトのみのビルド不要なフォルダの場合：

1. `index.html` 内で相対パス（`./styles.css`、`./app.js`）を使用します。
2. `site.manifest.json` で `outDir` を `"."`、`buildCommand` を `null` に設定します。

```json
{
  "title": "My Static Guide",
  "slug": "my-static-guide",
  "description": "Zero-build interactive HTML and CSS documentation.",
  "outDir": ".",
  "buildCommand": null,
  "tags": ["html", "tutorial"],
  "framework": "Static HTML"
}
```
