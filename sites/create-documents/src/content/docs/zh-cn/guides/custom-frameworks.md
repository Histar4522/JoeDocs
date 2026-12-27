---
title: 自定义框架
description: 在 JoeDocs 中托管 Vite、VitePress、Next.js 静态导出或纯 HTML/CSS 目录。
---

JoeDocs 与框架无关。只要能够输出静态文件并在资源路径中尊重 `SITE_BASE`，任何静态站点生成器、前端打包工具或纯 HTML 目录都可以使用。

## 打包工具与静态生成器

将项目放在 `sites/<slug>/`（推荐连字符 `-` 而非下划线 `_`）。`sites/*` 下的直接子站点参与根 npm 工作区，共享包会提升至根目录 `node_modules/`，无需单站点 `npm ci` 或 `package-lock.json`。

将工具的基础路径配置为读取 `process.env.SITE_BASE || '/'`：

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

### Next.js 静态导出 (`next.config.mjs`)

```js
const base = (process.env.SITE_BASE || '/').replace(/\/$/, '');

export default {
  output: 'export',
  basePath: base || undefined,
};
```

## 纯静态 HTML 站点

对于仅包含 `index.html`、CSS 和客户端脚本的零构建目录：

1. 在 `index.html` 中使用相对路径（`./styles.css`、`./app.js`）。
2. 在 `site.manifest.json` 中将 `outDir` 设为 `"."`，`buildCommand` 设为 `null`：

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
