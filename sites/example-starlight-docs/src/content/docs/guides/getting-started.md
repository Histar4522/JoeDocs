---
title: Getting Started
description: How Example Starlight Docs integrates with the multi-site Documentation Hub.
---

This sample site demonstrates how an **Astro Starlight** documentation project runs inside the multi-site hub.

## How Subpath Mounting Works

During the root build (`npm run build`), `scripts/build.mjs` reads `site.manifest.json` and runs Astro with:

```sh
SITE_BASE=/example-starlight-docs/
SITE_SLUG=example-starlight-docs
```

Inside `astro.config.mjs`, Starlight reads `process.env.SITE_BASE || '/'`:

```js
export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
});
```

That ensures every stylesheet, script bundle, and navigation link works seamlessly under `/example-starlight-docs/` (or `/<ROOT_BASE>/example-starlight-docs/` when `ROOT_BASE` is set).
