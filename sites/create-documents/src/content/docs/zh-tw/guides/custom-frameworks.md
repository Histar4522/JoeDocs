---
title: 自訂框架
description: 在 JoeDocs 中託管 Vite、VitePress、Next.js 靜態匯出或純 HTML/CSS 目錄。
---

JoeDocs 與框架無關。只要能夠輸出靜態檔案並在資源路徑中尊重 `SITE_BASE`，任何靜態站點產生器、前端打包工具或純 HTML 目錄皆可使用。

## 打包工具與靜態產生器

將專案放在 `sites/<slug>/`（建議連字號 `-` 而非底線 `_`）。`sites/*` 下的直接子站點參與根 npm 工作區，共用套件會提升至根目錄 `node_modules/`，無需單站點 `npm ci` 或 `package-lock.json`。

將工具的基礎路徑設定為讀取 `process.env.SITE_BASE || '/'`：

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

### Next.js 靜態匯出 (`next.config.mjs`)

```js
const base = (process.env.SITE_BASE || '/').replace(/\/$/, '');

export default {
  output: 'export',
  basePath: base || undefined,
};
```

## 純靜態 HTML 站點

對於僅包含 `index.html`、CSS 與用戶端腳本的零建構目錄：

1. 在 `index.html` 中使用相對路徑（`./styles.css`、`./app.js`）。
2. 在 `site.manifest.json` 中將 `outDir` 設為 `"."`，`buildCommand` 設為 `null`：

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
