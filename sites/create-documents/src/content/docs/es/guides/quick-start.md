---
title: Inicio rápido
description: Crea y publica un nuevo sitio de documentación en JoeDocs usando la plantilla de Astro Starlight.
---

JoeDocs descubre cada carpeta dentro de `sites/` que contenga un `site.manifest.json`, la compila de forma aislada y la monta en `/<slug>/`.

## 1. Copia la plantilla inicial de Starlight

Copia `templates/starlight-docs/` en un nuevo directorio dentro de `sites/` con el nombre del slug de URL de tu proyecto (prefiere guiones `-` en lugar de guiones bajos `_`, por ejemplo `my-project-docs`):

```sh
cp -r templates/starlight-docs sites/my-project-docs
```

Todos los subdirectorios directos dentro de `sites/` comparten dependencias mediante el workspace raíz de npm (`"workspaces": ["sites/*"]`). No hagas commit de un `package-lock.json` por sitio: los paquetes `astro` y `@astrojs/starlight` de la plantilla ya se comparten desde el `node_modules/` raíz. Si agregas nuevas dependencias al `package.json` de tu sitio, ejecuta `npm install` una vez en la raíz del repositorio (o `npm run build` lo ejecutará automáticamente si falta alguna dependencia).

## 2. Configura `site.manifest.json`

Edita `sites/my-project-docs/site.manifest.json` con los metadatos de tu sitio:

```json
{
  "title": "My Project Docs",
  "slug": "my-project-docs",
  "description": "Guides, API references, and tutorials for My Project.",
  "outDir": "dist",
  "buildCommand": "npm run build",
  "tags": ["docs", "starlight", "markdown"],
  "framework": "Astro Starlight",
  "links": [
    { "label": "Getting Started", "path": "guides/getting-started/" }
  ]
}
```

## 3. Actualiza `astro.config.mjs`

Abre `sites/my-project-docs/astro.config.mjs` y define `title`, `description` y los elementos de `sidebar`, manteniendo intactos `base: process.env.SITE_BASE || '/'` y `trailingSlash: 'always'`:

```js
export default defineConfig({
  base: process.env.SITE_BASE || '/',
  trailingSlash: 'always',
  integrations: [
    starlight({
      title: 'My Project Docs',
      description: 'Guides and references for My Project.',
      customCss: ['./src/styles/custom.css'],
      components: {
        SocialIcons: './src/components/SocialIcons.astro',
        Footer: './src/components/Footer.astro',
      },
    }),
  ],
});
```

## 4. Escribe páginas Markdown o MDX

Agrega páginas dentro de `sites/my-project-docs/src/content/docs/`. Usa rutas relativas (como `guides/getting-started/`) en las acciones del hero y enlaces Markdown para que se resuelvan correctamente bajo cualquier `SITE_BASE`.

## 5. Compila y previsualiza localmente

Desde la raíz del repositorio:

```sh
npm run build
npm run preview
```

Abre la URL local impresa y verifica:

- `/` muestra tu nueva tarjeta en **JoeDocs** con búsqueda y filtros por tema funcionando.
- `/<your-slug>/` renderiza tu sitio con todos los estilos, scripts y recursos cargados.
- **All docs** en la barra de navegación superior regresa al índice de JoeDocs.
