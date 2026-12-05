---
title: Custom Frameworks
description: Host Vite, VitePress, Next.js static exports, or plain HTML/CSS folders inside JoeDocs.
---

JoeDocs is framework-agnostic. Any static site generator, frontend bundler, or plain HTML folder works as long as it outputs static files and respects `SITE_BASE` for asset paths.

## Bundlers and static generators

Place your project in `sites/<slug>/` (prefer hyphens `-` over underscores `_`). Sub-sites directly under `sites/*` participate in the root npm workspace, so shared packages are hoisted into the root `node_modules/` without per-site `npm ci` or `package-lock.json`.

Configure your tool to read `process.env.SITE_BASE || '/'` as its base path:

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

### Next.js static export (`next.config.mjs`)

```js
const base = (process.env.SITE_BASE || '/').replace(/\/$/, '');

export default {
  output: 'export',
  basePath: base || undefined,
};
```

## Plain static HTML sites

For zero-build folders containing `index.html`, CSS, and client-side scripts:

1. Use relative paths (`./styles.css`, `./app.js`) inside `index.html`.
2. Set `outDir` to `"."` and `buildCommand` to `null` in `site.manifest.json`:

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
