---
title: Giscus Comments
description: How GitHub Discussions comments are embedded and theme-synced in the footer.
---

Every page in this Starlight site renders a custom `Footer.astro` component that wraps Starlight's default footer and appends a **Giscus** discussion thread.

## Configuration

Set your repository's values from [giscus.app](https://giscus.app/) either in `src/config/giscus.ts` or via build-time environment variables:

- `GISCUS_REPO` (e.g., `your-org/your-repo`)
- `GISCUS_REPO_ID`
- `GISCUS_CATEGORY` (e.g., `Announcements`)
- `GISCUS_CATEGORY_ID`

When Starlight's `data-theme` attribute changes between `light` and `dark`, a `MutationObserver` posts a `setConfig` message to the Giscus iframe so the comment widget stays visually synchronized.
