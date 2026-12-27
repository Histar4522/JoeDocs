---
title: Sub-Site Manifest
description: Reference for site.manifest.json fields, slug validation, and injected environment variables.
---

Every sub-site inside `sites/` is registered by placing a `site.manifest.json` file at its root. During `npm run build`, `scripts/build.mjs` scans `sites/` recursively, validates all manifests before building, and aggregates them into `hub/manifest.generated.json`.

## Manifest fields

| Field | Required | Type | Default | Description |
| --- | --- | --- | --- | --- |
| `title` | Yes | `string` | — | Display title shown on the JoeDocs card. |
| `slug` | Yes | `string` | — | Globally unique URL segment (`^[a-z0-9_-]+$`; prefer `-` over `_`). |
| `description` | Yes | `string` | — | Concise summary displayed on the JoeDocs index. |
| `outDir` | Yes | `string` | — | Relative build output folder inside the sub-site (`dist`, `build`, `out`, or `.`). |
| `buildCommand` | No | `string \| null` | `"npm run build"` | Command run to produce `outDir`. Use `null` or `""` for plain static HTML. |
| `installCommand` | No | `string \| null` | Auto-detected | Skipped for root npm workspace sites (`sites/*`, which share root `node_modules/`); for standalone sites, runs `npm ci` / `npm install` only when dependencies are missing or outdated. |
| `tags` | No | `string[]` | `[]` | Topic chips used for search and filtering in JoeDocs. |
| `framework` | No | `string \| null` | `null` | Optional framework label indexed for search. |
| `icon` | No | `string \| null` | `"file-text"` | Built-in icon name (`book`, `file-text`, `compass`, `code`, `terminal`, `layers`, `rocket`, `box`, `globe`, `shield`, `wrench`) or relative/URL image path for the card icon. |
| `languages` | No | `string[]` | `[fallbackLanguage]` | BCP 47 language tags supported by this documentation site (e.g. `["en", "zh-CN"]`). |
| `fallbackLanguage` | No | `string` | `"en"` (or `languages[0]`) | BCP 47 fallback language tag shown when a visitor's preferred language is unsupported. Must be included in `languages`. |
| `links` | No | `{ label, path }[]` | `[]` | Quick-jump links rendered on the card, resolved relative to `/<slug>/`. |

## Slug and path rules

- Slugs (and sub-site folder names) must match `^[a-z0-9_-]+$` and be unique across the entire `sites/` tree. Prefer hyphens (`-`) over underscores (`_`) — e.g., `my-project-docs` rather than `my_project_docs`.
- `outDir` must resolve inside the sub-site folder (path traversal outside the sub-site is rejected).
- When `outDir` is `"."`, `scripts/build.mjs` excludes `site.manifest.json`, `package.json`, `package-lock.json`, `node_modules`, `.git`, and `.DS_Store` from `dist/<slug>/`.

## Shared workspace dependencies

JoeDocs configures `"workspaces": ["sites/*"]` in the root `package.json` so all sub-sites reuse shared packages (such as `astro` and `@astrojs/starlight`) from the root `node_modules/` and single root `package-lock.json`.

- Leave `installCommand` omitted and avoid creating per-site `package-lock.json` files for sites under `sites/*`.
- During `npm run build`, `scripts/build.mjs` skips per-site `npm ci` when workspace dependencies are already installed, and runs `npm install` once at the root only if a workspace package is missing.
- For nested/standalone sites outside `sites/*`, `scripts/build.mjs` falls back to `npm ci` / `npm install` only when `node_modules` is missing or older than `package-lock.json`.

## Injected environment variables

During both `installCommand` and `buildCommand`, each sub-site receives:

- `ROOT_BASE`: Normalized root path (`/` or `/JoeDocs/`).
- `SITE_BASE`: Full mounted subpath for the sub-site (`/<slug>/` or `/JoeDocs/<slug>/`).
- `SITE_SLUG`: The validated `slug` string.
