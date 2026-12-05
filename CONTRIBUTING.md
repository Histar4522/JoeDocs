# Contributing to JoeDocs

This repository hosts multiple independent documentation sites, tutorials, and web projects under one domain. Every folder under `sites/` that contains a `site.manifest.json` is automatically discovered, built in isolation, and mounted at `/<slug>/`.

## Before adding or editing documentation

From the repository root, check the current branch and working tree, then fetch the latest upstream changes:

```sh
git status --short --branch
git fetch
git status --short --branch
```

If the branch has no tracking branch, confirm the intended upstream before proceeding. If the working tree is clean and the branch is behind its upstream, update with `git merge --ff-only '@{upstream}'` and run `git status --short --branch` again.

If there are local edits, preserve them and review them before integrating upstream changes. If the branches have diverged or an update would conflict, report the issue and agree on how to reconcile it before editing. Avoid resetting, cleaning, or discarding work to force an update.

For changes to the Joe Universe Trading Laws, see the [JUTL maintenance guide](sites/jutl/README.md). Keep changes local unless a push or publication has been requested.

---

## 1. Quick Start: Adding a Pure Markdown Doc Site (Astro Starlight)

Use the pre-configured Astro Starlight template whenever you want Markdown/MDX docs with built-in search, dark/light mode, an **"All docs"** back-to-hub header link, and Giscus comments.

1. **Copy the starter template** into `sites/<your-slug>/`:
   ```sh
   cp -r templates/starlight-docs sites/my-project-docs
   ```
2. **Edit `sites/my-project-docs/site.manifest.json`**:
   ```json
   {
     "title": "My Project Docs",
     "slug": "my-project-docs",
     "description": "Guides and reference docs for My Project.",
     "outDir": "dist",
     "buildCommand": "npm run build",
     "tags": ["docs", "starlight"],
     "framework": "Astro Starlight",
     "links": [
       { "label": "Getting Started", "path": "guides/getting-started/" }
     ]
   }
   ```
3. **Update `sites/my-project-docs/astro.config.mjs`**:
   - Change `title` and `description` to match your project.
   - Keep `base: process.env.SITE_BASE || '/'` and `trailingSlash: 'always'` intact.
4. **Write your Markdown files** inside `sites/my-project-docs/src/content/docs/`.
   - Use relative links (e.g., `guides/getting-started/`) in hero frontmatter so links automatically resolve under `/<slug>/`.
5. **(Optional) Enable Giscus Comments**:
   - Visit [giscus.app](https://giscus.app/), select your repository & Discussions category, and copy the generated values into `sites/my-project-docs/src/config/giscus.ts` (or pass `GISCUS_REPO`, `GISCUS_REPO_ID`, `GISCUS_CATEGORY`, and `GISCUS_CATEGORY_ID` as CI environment variables).

---

## 2. Adding Any Custom Framework Site

Any static site generator or frontend bundler (Vite, VitePress, Next.js static export, Docusaurus, React, Svelte, etc.) works as long as it follows two rules:

1. **Create `site.manifest.json`** at the root of `sites/<your-site>/`:
   | Field | Required | Description |
   | --- | --- | --- |
   | `title` | Yes | Display title on the central homepage. |
   | `slug` | Yes | Unique URL slug (`^[a-z0-9_-]+$`). Deploys to `/<slug>/`. |
   | `description` | Yes | Short summary shown on the homepage card. |
   | `outDir` | Yes | Relative path to built static output (e.g., `"dist"`, `"build"`, `"out"`). |
   | `buildCommand` | No | Defaults to `"npm run build"`. Set `null` or `""` for plain static HTML. |
   | `installCommand` | No | Defaults to `"npm ci"` (if `package-lock.json` exists), `"npm install"` (if `package.json` exists), or skipped. |
   | `tags` | No | Array of strings used for homepage search/tag filtering. |
   | `framework` | No | Optional badge label on the homepage card. |
   | `links` | No | Optional quick-jump links `[{ "label": "...", "path": "..." }]` relative to `/<slug>/`. |

2. **Read `process.env.SITE_BASE` as your framework's base path** during `npm run build`:
   - **Vite (`vite.config.js`)**:
     ```js
     export default defineConfig({
       base: process.env.SITE_BASE || '/',
     });
     ```
   - **Astro (`astro.config.mjs`)**:
     ```js
     export default defineConfig({
       base: process.env.SITE_BASE || '/',
     });
     ```
   - **VitePress (`.vitepress/config.mjs`)**:
     ```js
     export default {
       base: process.env.SITE_BASE || '/',
     };
     ```
   - **Next.js (`next.config.mjs`)**:
     ```js
     const base = (process.env.SITE_BASE || '/').replace(/\/$/, '');
     export default {
       output: 'export',
       basePath: base || undefined,
     };
     ```

   The root build script injects both `SITE_BASE` (`/<slug>/` or `/<ROOT_BASE>/<slug>/`) and `SITE_SLUG` (`<slug>`).

---

## 3. Adding a Plain Static HTML Site

For pure HTML/CSS/JS folders with no bundler or dependencies:

1. Create `sites/my-static-guide/` with `index.html` and relative asset links (`./styles.css`, `./app.js`).
2. Add `sites/my-static-guide/site.manifest.json`:
   ```json
   {
     "title": "My Static Guide",
     "slug": "my-static-guide",
     "description": "A zero-build static HTML/CSS tutorial.",
     "outDir": ".",
     "buildCommand": null,
     "tags": ["html", "tutorial"],
     "framework": "Static HTML"
   }
   ```
   When `outDir` is `"."`, `scripts/build.mjs` automatically excludes `site.manifest.json`, `package.json`, `package-lock.json`, `node_modules`, and `.git` from the published output.

---

## 4. Testing Locally

Use the Node.js version in `.node-version`. Run the full hub build and preview server from the repository root:

```sh
# 1. Install root dependencies
npm ci

# 2. Build all sub-sites, aggregate manifest, and generate the homepage + 404
npm run build

# 3. Preview dist/ locally
npm run preview
```

Then open the printed local URL (typically `http://localhost:3000`) and verify:
- `/` renders the central JoeDocs index with search and topic filtering.
- `/<your-slug>/` loads your sub-site and all CSS/JS/image assets without 404s in DevTools.
- Quick-links on your card and the **"All docs"** back-link inside your sub-site navigate cleanly.
- Visiting an invalid route such as `/does-not-exist` serves the custom `404.html` page.

### Updating a sub-site lockfile

The hub uses `npm ci` for a sub-site with a committed `package-lock.json`. When updating its lockfile, verify a clean install on Linux so the lockfile includes dependencies needed by Cloudflare Workers Builds. From macOS, you can regenerate the lockfile with Linux package selection by running this in the sub-site directory:

```sh
npm install --package-lock-only --os=linux --cpu=x64 --libc=glibc
```

Review the lockfile diff and run the full hub build before opening a pull request.

### Testing Subpath Hosting (`ROOT_BASE`)

If deploying to a GitHub Pages project site (e.g., `https://Histar4522.github.io/JoeDocs/`), test with `ROOT_BASE`:

```sh
# macOS / Linux
ROOT_BASE=/JoeDocs/ npm run build

# Windows PowerShell
$env:ROOT_BASE='/JoeDocs/'; npm run build; Remove-Item Env:ROOT_BASE
```
