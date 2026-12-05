# JoeDocs

A framework-agnostic, multi-site static documentation and tutorial hub. Independent sub-sites live under `sites/`, declare a lightweight `site.manifest.json`, build in isolation, and merge into a single `dist/` output with a zero-bloat central homepage (`/`) and custom `404.html`.

## Key Features

- **Framework-Agnostic:** Host Astro Starlight, Vite, VitePress, Next.js static exports, React apps, or plain HTML/CSS folders side by side.
- **Automated Discovery & Validation:** `scripts/build.mjs` recursively discovers `site.manifest.json` files, validates required fields and global `slug` uniqueness, injects `SITE_BASE=/<slug>/`, builds each site, and collects outputs into `dist/<slug>/`.
- **Zero-Bloat Central Homepage & 404:** `hub/build-hub.mjs` generates `dist/index.html` (with real-time search, topic filtering, grid/list layout, and light/dark mode) and `dist/404.html` from `hub/manifest.generated.json`.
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
│   ├── joeauth_dev/                # JoeAuth Developer Document (synced from joe-auth-wiki)
│   └── jutl/                       # Official Joe Universe Trading Laws
├── templates/
│   └── starlight-docs/             # Copy-paste template for new Markdown docs
├── dist/                           # Final merged static output (gitignored)
├── package.json
├── CONTRIBUTING.md
└── README.md
```

## Quick Start

Use **Node.js 24.22.1**, pinned in `.node-version` for Cloudflare Workers Builds. The current Astro sites require **Node.js 22.23.4 or newer**.

```sh
# Install root dev dependencies (serves dist/ for local preview)
npm ci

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
  "installCommand": "npm ci",
  "tags": ["docs", "tutorial", "web"],
  "framework": "Astro Starlight",
  "links": [
    { "label": "Getting Started", "path": "guides/getting-started/" }
  ]
}
```

- `buildCommand` defaults to `"npm run build"` (set to `null` or `""` for plain static HTML sites).
- `installCommand` defaults to `"npm ci"` when `package-lock.json` is present, `"npm install"` when only `package.json` is present, or is skipped otherwise.
- Sub-sites receive `SITE_BASE=/<slug>/` (or `/<ROOT_BASE>/<slug>/`), `SITE_SLUG=<slug>`, and `ROOT_BASE` during install and build.

## Deployment & `ROOT_BASE`

- **Cloudflare Workers:** Run `npm run build` from the repository root. The Worker serves the generated `dist/` directory as static assets. Leave `ROOT_BASE` unset or set it to `/` for `docs.joe-univer.se`.
- **Hosting under a subpath:** Set `ROOT_BASE` to the mount path (for example, `/JoeDocs/`) when building. A GitHub Pages deployment would need its own workflow.

See [CONTRIBUTING.md](CONTRIBUTING.md) for step-by-step instructions on adding Markdown, custom framework, and static HTML sub-sites.
