---
title: Deployment & Giscus
description: Build JoeDocs for Cloudflare Workers, configure subpath hosting, and enable Giscus comments.
---

## Cloudflare Workers Builds

For `docs.joe-univer.se`, build from the repository root with `npm run build`. The build assembles the hub and all sub-sites in `dist/`, which the Worker serves as static assets. Use the Node.js version in `.node-version` and leave `ROOT_BASE` unset or set it to `/`.

## Hosting under `/JoeDocs/`

For a static host that mounts the site at `/JoeDocs/`, set `ROOT_BASE=/JoeDocs/` when building so that:

- Central hub links and `styles.css` resolve under `/JoeDocs/`.
- Every sub-site receives `SITE_BASE=/JoeDocs/<slug>/`.
- Back-to-hub links (`process.env.ROOT_BASE || '/'`) point back to `/JoeDocs/`.

To test the subpath build locally before pushing:

```sh
# macOS / Linux
ROOT_BASE=/JoeDocs/ npm run build

# Windows PowerShell
$env:ROOT_BASE='/JoeDocs/'; npm run build; Remove-Item Env:ROOT_BASE
```

For a root deployment, use `ROOT_BASE=/`, or leave it unset.

## Enabling Giscus comments

Starlight sites created from `templates/starlight-docs/` include a theme-synced Giscus comments component in `src/components/Footer.astro`.

1. Enable **Discussions** in your GitHub repository settings and install the [Giscus GitHub App](https://github.com/apps/giscus).
2. Generate your configuration values at [giscus.app](https://giscus.app/).
3. Either commit the values in `src/config/giscus.ts` or provide them as build-time environment variables:
   - `GISCUS_REPO`
   - `GISCUS_REPO_ID`
   - `GISCUS_CATEGORY`
   - `GISCUS_CATEGORY_ID`

The footer automatically syncs Giscus's `light` and `dark` themes whenever a reader toggles Starlight's theme switcher.
