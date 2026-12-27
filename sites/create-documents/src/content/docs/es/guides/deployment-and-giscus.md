---
title: Despliegue y Giscus
description: Despliega JoeDocs en GitHub Pages con ROOT_BASE y configura los comentarios de Giscus.
---

JoeDocs incluye un flujo de trabajo de GitHub Actions en `.github/workflows/deploy.yml` que compila todos los subsitios y publica `dist/` en GitHub Pages en cada push a `master`.

## Alojamiento bajo `/JoeDocs/` (subruta de GitHub Pages)

Cuando se aloja en `https://Histar4522.github.io/JoeDocs/`, `ROOT_BASE` debe ser `/JoeDocs/` para que:

- Los enlaces del hub central y `styles.css` se resuelvan bajo `/JoeDocs/`.
- Cada subsitio reciba `SITE_BASE=/JoeDocs/<slug>/`.
- Los enlaces de regreso al hub (`process.env.ROOT_BASE || '/'`) apunten a `/JoeDocs/`.

`.github/workflows/deploy.yml` establece `ROOT_BASE: /JoeDocs/` y `HUB_REPO_URL` automáticamente. Para probar exactamente la misma compilación con subruta localmente antes de hacer push:

```sh
# macOS / Linux
ROOT_BASE=/JoeDocs/ npm run build

# Windows PowerShell
$env:ROOT_BASE='/JoeDocs/'; npm run build; Remove-Item Env:ROOT_BASE
```

Si mueves JoeDocs a un dominio personalizado o a un repositorio raíz `<user>.github.io`, cambia `ROOT_BASE` a `/`.

## Habilitar comentarios de Giscus

Los sitios Starlight creados desde `templates/starlight-docs/` incluyen un componente de comentarios de Giscus sincronizado con el tema en `src/components/Footer.astro`.

1. Habilita **Discussions** en la configuración de tu repositorio de GitHub e instala la [Giscus GitHub App](https://github.com/apps/giscus).
2. Genera tus valores de configuración en [giscus.app](https://giscus.app/).
3. Haz commit de los valores en `src/config/giscus.ts` o proporciónalos como variables de entorno en tiempo de compilación:
   - `GISCUS_REPO`
   - `GISCUS_REPO_ID`
   - `GISCUS_CATEGORY`
   - `GISCUS_CATEGORY_ID`

El pie de página sincroniza automáticamente los temas `light` y `dark` de Giscus cada vez que el lector cambia el tema de Starlight.
