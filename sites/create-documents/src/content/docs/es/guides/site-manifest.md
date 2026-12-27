---
title: Manifiesto de subsitio
description: Referencia de los campos de site.manifest.json, validación de slug y variables de entorno inyectadas.
---

Cada subsitio dentro de `sites/` se registra colocando un archivo `site.manifest.json` en su raíz. Durante `npm run build`, `scripts/build.mjs` escanea `sites/` recursivamente, valida todos los manifiestos antes de compilar y los agrupa en `hub/manifest.generated.json`.

## Campos del manifiesto

| Campo | Obligatorio | Tipo | Valor predeterminado | Descripción |
| --- | --- | --- | --- | --- |
| `title` | Sí | `string` | — | Título visible en la tarjeta de JoeDocs. |
| `slug` | Sí | `string` | — | Segmento de URL globalmente único (`^[a-z0-9_-]+$`; prefiere `-` sobre `_`). |
| `description` | Sí | `string` | — | Resumen conciso mostrado en el índice de JoeDocs. |
| `outDir` | Sí | `string` | — | Carpeta de salida relativa dentro del subsitio (`dist`, `build`, `out` o `.`). |
| `buildCommand` | No | `string \| null` | `"npm run build"` | Comando para generar `outDir`. Usa `null` o `""` para HTML estático simple. |
| `installCommand` | No | `string \| null` | Autodetectado | Se omite en sitios del workspace raíz de npm (`sites/*`, que comparten `node_modules/` raíz); en sitios independientes ejecuta `npm ci` / `npm install` solo si faltan dependencias o están desactualizadas. |
| `tags` | No | `string[]` | `[]` | Etiquetas de tema usadas para búsqueda y filtrado en JoeDocs. |
| `framework` | No | `string \| null` | `null` | Etiqueta opcional de framework indexada para búsqueda. |
| `icon` | No | `string \| null` | `"file-text"` | Nombre de icono integrado (`book`, `file-text`, `compass`, `code`, `terminal`, `layers`, `rocket`, `box`, `globe`, `shield`, `wrench`) o ruta/URL de imagen para la tarjeta. |
| `languages` | No | `string[]` | `[fallbackLanguage]` | Etiquetas de idioma BCP 47 admitidas por este sitio (por ejemplo `["en", "zh-CN"]`). |
| `fallbackLanguage` | No | `string` | `"en"` (o `languages[0]`) | Etiqueta de idioma de respaldo BCP 47 mostrada cuando el idioma preferido del visitante no es compatible. Debe estar incluida en `languages`. |
| `links` | No | `{ label, path }[]` | `[]` | Enlaces rápidos mostrados en la tarjeta, resueltos relativamente a `/<slug>/`. |

## Reglas de slug y rutas

- Los slugs (y los nombres de carpeta de subsitios) deben coincidir con `^[a-z0-9_-]+$` y ser únicos en todo el árbol de `sites/`. Prefiere guiones (`-`) en lugar de guiones bajos (`_`), p. ej., `my-project-docs` en vez de `my_project_docs`.
- `outDir` debe resolverse dentro de la carpeta del subsitio (se rechaza cualquier ruta fuera del subsitio).
- Cuando `outDir` es `"."`, `scripts/build.mjs` excluye `site.manifest.json`, `package.json`, `package-lock.json`, `node_modules`, `.git` y `.DS_Store` de `dist/<slug>/`.

## Dependencias compartidas del workspace

JoeDocs configura `"workspaces": ["sites/*"]` en el `package.json` raíz para que todos los subsitios reutilicen paquetes compartidos (como `astro` y `@astrojs/starlight`) desde el `node_modules/` raíz y un único `package-lock.json` raíz.

- Omite `installCommand` y evita crear archivos `package-lock.json` por sitio para los sitios dentro de `sites/*`.
- Durante `npm run build`, `scripts/build.mjs` omite `npm ci` por sitio cuando las dependencias del workspace ya están instaladas y ejecuta `npm install` una sola vez en la raíz solo si falta algún paquete.
- Para sitios anidados o independientes fuera de `sites/*`, `scripts/build.mjs` recurre a `npm ci` / `npm install` únicamente cuando `node_modules` falta o es más antiguo que `package-lock.json`.

## Variables de entorno inyectadas

Durante `installCommand` y `buildCommand`, cada subsitio recibe:

- `ROOT_BASE`: Ruta raíz normalizada (`/` o `/JoeDocs/`).
- `SITE_BASE`: Subruta completa montada para el subsitio (`/<slug>/` o `/JoeDocs/<slug>/`).
- `SITE_SLUG`: Cadena validada de `slug`.
