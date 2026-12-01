---
title: Getting Started
description: How to customize this Starlight documentation site.
---

Welcome! This starter template is pre-configured for the Documentation Hub.

## Customizing This Site

1. Edit `site.manifest.json` in this site's root directory to set `title`, `slug`, `description`, and `tags`.
2. Update `astro.config.mjs` to set your site title and sidebar structure.
3. Add Markdown or MDX pages inside `src/content/docs/`.

## Enabling Giscus Comments

Open `src/config/giscus.ts` and fill in your repository's values from [giscus.app](https://giscus.app/) (or provide `GISCUS_REPO`, `GISCUS_REPO_ID`, `GISCUS_CATEGORY`, and `GISCUS_CATEGORY_ID` as environment variables during build).

```ts
export const giscusConfig = {
  repo: 'your-username/your-repo',
  repoId: 'R_kgDO...',
  category: 'Announcements',
  categoryId: 'DIC_kwDO...',
};
```

The footer automatically synchronizes Giscus's `light` and `dark` themes with Starlight's theme switcher.
