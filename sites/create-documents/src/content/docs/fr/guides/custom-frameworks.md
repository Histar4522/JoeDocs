---
title: Frameworks personnalisés
description: Hébergez Vite, VitePress, des exports statiques Next.js ou de simples dossiers HTML/CSS dans JoeDocs.
---

JoeDocs est indépendant du framework. Tout générateur de site statique, bundler frontend ou dossier HTML simple fonctionne tant qu’il produit des fichiers statiques et respecte `SITE_BASE` pour les chemins de ressources.

## Bundlers et générateurs statiques

Placez votre projet dans `sites/<slug>/` (préférez les tirets `-` aux underscores `_`). Les sous-sites directement sous `sites/*` participent au workspace npm racine : les paquets partagés sont installés dans le `node_modules/` racine sans `npm ci` ni `package-lock.json` par site.

Configurez votre outil pour lire `process.env.SITE_BASE || '/'` comme chemin de base :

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

### Export statique Next.js (`next.config.mjs`)

```js
const base = (process.env.SITE_BASE || '/').replace(/\/$/, '');

export default {
  output: 'export',
  basePath: base || undefined,
};
```

## Sites HTML statiques simples

Pour les dossiers sans étape de build contenant `index.html`, CSS et scripts clients :

1. Utilisez des chemins relatifs (`./styles.css`, `./app.js`) dans `index.html`.
2. Définissez `outDir` à `"."` et `buildCommand` à `null` dans `site.manifest.json` :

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
