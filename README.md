# Multi-Site Documentation Hub

A framework-agnostic, multi-site static documentation and tutorial hub. Independent sub-sites live under `sites/`, declare a lightweight `site.manifest.json`, build in isolation, and merge into a single `dist/` output with a zero-bloat central homepage (`/`) and custom `404.html`.

## Key Features

- **Framework-Agnostic:** Host Astro Starlight, Vite, VitePress, Next.js static exports, React apps, or plain HTML/CSS folders side by side.
- **Automated Discovery & Validation:** `scripts/build.mjs` recursively discovers `site.manifest.json` files, validates required fields and global `slug` uniqueness, injects `SITE_BASE=/<slug>/`, builds each site, and collects outputs into `dist/<slug>/`.
- **Zero-Bloat Central Homepage & 404:** `hub/build-hub.mjs` generates `dist/index.html` (with real-time search, tag filtering, quick-links, and light/dark mode) and `dist/404.html` from `hub/manifest.generated.json`.
- **Reusable Starlight Template:** `templates/starlight-docs/` provides a ready-to-copy Markdown documentation starter with dynamic `SITE_BASE`, an **"All Docs"** header link back to `/`, and theme-synced **Giscus** comments.
- **Automated CI/CD:** `.github/workflows/deploy.yml` builds and deploys `dist/` to GitHub Pages on pushes to `master`.

## Repository Structure

```text
docs-hub/
├── .github/workflows/deploy.yml    # Builds & deploys to GitHub Pages on push to master
├── scripts/build.mjs               # Recursive scanner, validator, builder, and aggregator
├── hub/
│   ├── build-hub.mjs               # Generates dist/index.html & dist/404.html
│   ├── styles.css                  # Responsive light/dark styling
│   └── manifest.generated.json     # Auto-generated during build (gitignored)
├── sites/
│   ├── example-starlight-docs/     # Sample 1: Astro Starlight Markdown docs + Giscus
│   └── example-custom-page/        # Sample 2: Vite interactive subpath demo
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

- **Root domain or `<user>.github.io`:** Leave `ROOT_BASE` unset (defaults to `/`).
- **GitHub Pages project subpath (`https://<user>.github.io/<repo>/`):** Set `ROOT_BASE=/<repo>/` in `.github/workflows/deploy.yml` so all hub links, `styles.css`, and injected `SITE_BASE` values prefix cleanly.

See [CONTRIBUTING.md](CONTRIBUTING.md) for step-by-step instructions on adding Markdown, custom framework, and static HTML sub-sites.
