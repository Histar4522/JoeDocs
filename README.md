# JoeDocs

A framework-agnostic, multi-site static documentation and tutorial hub. Independent sub-sites live under `sites/`, declare a lightweight `site.manifest.json`, build in isolation, and merge into a single `dist/` output with a zero-bloat central homepage (`/`) and custom `404.html`.

## Key Features

- **Framework-Agnostic:** Host Astro Starlight, Vite, VitePress, Next.js static exports, React apps, or plain HTML/CSS folders side by side.
- **Automated Discovery & Validation:** `scripts/build.mjs` recursively discovers `site.manifest.json` files, validates required fields and global `slug` uniqueness, injects `SITE_BASE=/<slug>/`, builds each site, and collects outputs into `dist/<slug>/`.
- **Zero-Bloat Central Homepage & 404:** `hub/build-hub.mjs` generates `dist/index.html` (with real-time search, topic filtering, grid/list layout, light/dark mode, and automatic i18n across English, Spanish, French, Japanese, Korean, Chinese Simplified, and Chinese Traditional) and `dist/404.html` from `hub/manifest.generated.json`.
- **i18n & Language Fallback:** Sub-sites declare supported BCP 47 `languages` and `fallbackLanguage` in `site.manifest.json`; unsupported language requests fall back with the notice *"This page does not exist in your preferred language."*
- **Reusable Starlight Template:** `templates/starlight-docs/` provides a ready-to-copy Markdown documentation starter with dynamic `SITE_BASE`, an **"All docs"** header link back to `/`, and theme-synced **Giscus** comments.
- **Cloudflare Workers Builds:** Configure the build command as `npm run build` and output directory as `dist` (with `ROOT_BASE=/`).

## Repository Structure

```text
JoeDocs/
├── scripts/build.mjs               # Recursive scanner, validator, builder, and aggregator
├── hub/
│   ├── build-hub.mjs               # Generates dist/index.html & dist/404.html
│   ├── styles.css                  # Responsive light/dark styling
│   └── manifest.generated.json     # Auto-generated during build (gitignored)
├── sites/
│   ├── create-documents/           # Astro Starlight guide: Create Documents in JoeDocs
│   └── joeauth-dev/                # JoeAuth Developer Document (synced from joe-auth-wiki)
├── templates/
│   └── starlight-docs/             # Copy-paste template for new Markdown docs
├── dist/                           # Final merged static output (gitignored)
├── package.json
├── CONTRIBUTING.md
└── README.md
```

## Quick Start

Requires **Node.js 20+**.

```sh
# Install root dev dependencies (serves dist/ for local preview)
npm install

# Build all sub-sites + central homepage + 404 page into dist/
npm run build

# Preview locally using serve
npm run preview
```

## Sub-Site Contract (`site.manifest.json`)

Every sub-site inside `sites/` must include a `site.manifest.json` file:

```json
{
  "title": "Project Alpha Docs",
  "slug": "project-alpha",
  "description": "Guides, API references, and tutorials for Project Alpha.",
  "outDir": "dist",
  "buildCommand": "npm run build",
  "tags": ["docs", "tutorial", "web"],
  "framework": "Astro Starlight",
  "links": [
    { "label": "Getting Started", "path": "guides/getting-started/" }
  ]
}
```

- `buildCommand` defaults to `"npm run build"` (set to `null` or `""` for plain static HTML sites).
- `installCommand` defaults to using the root npm workspace (sharing dependencies from root `node_modules/` with no per-site install). For non-workspace sites, it falls back to `"npm ci"` / `"npm install"` only when dependencies are missing or out of date.
- Sub-sites receive `SITE_BASE=/<slug>/` (or `/<ROOT_BASE>/<slug>/`), `SITE_SLUG=<slug>`, and `ROOT_BASE` during install and build.

## Deployment & `ROOT_BASE`

- **Root domain or `<user>.github.io`:** Leave `ROOT_BASE` unset (defaults to `/`).
- **GitHub Pages project subpath (`https://Histar4522.github.io/JoeDocs/`):** Set `ROOT_BASE=/JoeDocs/` in `.github/workflows/deploy.yml` so all hub links, `styles.css`, and injected `SITE_BASE` values prefix cleanly.

See [CONTRIBUTING.md](CONTRIBUTING.md) for step-by-step instructions on adding Markdown, custom framework, and static HTML sub-sites.
