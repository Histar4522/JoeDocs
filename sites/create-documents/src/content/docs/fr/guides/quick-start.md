---
title: Démarrage rapide
description: Créez et publiez un nouveau site de documentation dans JoeDocs à l’aide du modèle Astro Starlight.
---

JoeDocs détecte chaque dossier dans `sites/` contenant un fichier `site.manifest.json`, le compile de manière isolée et le monte sur `/<slug>/`.

## 1. Copier le modèle de démarrage Starlight

Copiez `templates/starlight-docs/` dans un nouveau répertoire sous `sites/` portant le nom du slug URL de votre projet (préférez les tirets `-` aux underscores `_`, par ex. `my-project-docs`) :

```sh
cp -r templates/starlight-docs sites/my-project-docs
```

Tous les sous-répertoires directs sous `sites/` partagent leurs dépendances via le workspace npm racine (`"workspaces": ["sites/*"]`). Ne validez pas de fichier `package-lock.json` par site : les paquets `astro` et `@astrojs/starlight` du modèle sont déjà partagés depuis le `node_modules/` racine. Si vous ajoutez de nouvelles dépendances au `package.json` de votre site, exécutez `npm install` une fois à la racine du dépôt (ou `npm run build` l’exécutera automatiquement si une dépendance manque).

## 2. Configurer `site.manifest.json`

Modifiez `sites/my-project-docs/site.manifest.json` avec les métadonnées de votre site :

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

## 3. Mettre à jour `astro.config.mjs`

Ouvrez `sites/my-project-docs/astro.config.mjs` et définissez `title`, `description` et `sidebar` tout en conservant `base: process.env.SITE_BASE || '/'` et `trailingSlash: 'always'` :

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

## 4. Écrire des pages Markdown ou MDX

Ajoutez vos pages dans `sites/my-project-docs/src/content/docs/`. Utilisez des chemins relatifs (comme `guides/getting-started/`) dans les actions du hero et les liens Markdown afin qu’ils soient résolus proprement quel que soit `SITE_BASE`.

## 5. Compiler et prévisualiser localement

Depuis la racine du dépôt :

```sh
npm run build
npm run preview
```

Ouvrez l’URL locale affichée et vérifiez :

- `/` affiche votre nouvelle carte dans **JoeDocs** avec la recherche et les filtres fonctionnels.
- `/<your-slug>/` affiche votre site avec tous les styles, scripts et ressources chargés.
- **All docs** dans la barre de navigation supérieure ramène vers l’index JoeDocs.
