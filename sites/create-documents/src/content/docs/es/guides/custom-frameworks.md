---
title: Frameworks personalizados
description: Aloja proyectos de Vite, VitePress, exportaciones estáticas de Next.js o carpetas HTML/CSS simples dentro de JoeDocs.
---

JoeDocs es agnóstico al framework. Cualquier generador de sitios estáticos, empaquetador frontend o carpeta HTML simple funciona siempre que genere archivos estáticos y respete `SITE_BASE` para las rutas de recursos.

## Empaquetadores y generadores estáticos

Coloca tu proyecto en `sites/<slug>/` (prefiere guiones `-` en lugar de guiones bajos `_`). Los subsitios directamente bajo `sites/*` participan en el workspace raíz de npm, por lo que los paquetes compartidos se elevan al `node_modules/` raíz sin `npm ci` ni `package-lock.json` por sitio.

Configura tu herramienta para leer `process.env.SITE_BASE || '/'` como ruta base:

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

### Exportación estática de Next.js (`next.config.mjs`)

```js
const base = (process.env.SITE_BASE || '/').replace(/\/$/, '');

export default {
  output: 'export',
  basePath: base || undefined,
};
```

## Sitios HTML estáticos simples

Para carpetas sin paso de compilación que contengan `index.html`, CSS y scripts del cliente:

1. Usa rutas relativas (`./styles.css`, `./app.js`) dentro de `index.html`.
2. Establece `outDir` en `"."` y `buildCommand` en `null` en `site.manifest.json`:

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
