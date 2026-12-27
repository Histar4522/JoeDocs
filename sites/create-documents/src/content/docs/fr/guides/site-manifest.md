---
title: Manifeste de sous-site
description: Référence des champs de site.manifest.json, validation du slug et variables d’environnement injectées.
---

Chaque sous-site dans `sites/` est enregistré en plaçant un fichier `site.manifest.json` à sa racine. Lors de `npm run build`, `scripts/build.mjs` analyse récursivement `sites/`, valide tous les manifestes avant la compilation et les agrège dans `hub/manifest.generated.json`.

## Champs du manifeste

| Champ | Requis | Type | Défaut | Description |
| --- | --- | --- | --- | --- |
| `title` | Oui | `string` | — | Titre affiché sur la carte JoeDocs. |
| `slug` | Oui | `string` | — | Segment URL globalement unique (`^[a-z0-9_-]+$` ; préférez `-` à `_`). |
| `description` | Oui | `string` | — | Résumé concis affiché dans l’index JoeDocs. |
| `outDir` | Oui | `string` | — | Dossier de sortie relatif dans le sous-site (`dist`, `build`, `out` ou `.`). |
| `buildCommand` | Non | `string \| null` | `"npm run build"` | Commande exécutée pour générer `outDir`. Utilisez `null` ou `""` pour du HTML statique simple. |
| `installCommand` | Non | `string \| null` | Auto-détecté | Ignoré pour les sites du workspace npm racine (`sites/*`, qui partagent `node_modules/` racine) ; pour les sites autonomes, exécute `npm ci` / `npm install` uniquement si des dépendances manquent ou sont obsolètes. |
| `tags` | Non | `string[]` | `[]` | Mots-clés utilisés pour la recherche et le filtrage dans JoeDocs. |
| `framework` | Non | `string \| null` | `null` | Étiquette optionnelle du framework indexée pour la recherche. |
| `icon` | Non | `string \| null` | `"file-text"` | Nom d’icône intégrée (`book`, `file-text`, `compass`, `code`, `terminal`, `layers`, `rocket`, `box`, `globe`, `shield`, `wrench`) ou chemin/URL d’image pour la carte. |
| `languages` | Non | `string[]` | `[fallbackLanguage]` | Balises de langue BCP 47 prises en charge par ce site (ex. `["en", "zh-CN"]`). |
| `fallbackLanguage` | Non | `string` | `"en"` (ou `languages[0]`) | Balise de langue de secours BCP 47 affichée lorsque la langue préférée du visiteur n’est pas prise en charge. Doit figurer dans `languages`. |
| `links` | Non | `{ label, path }[]` | `[]` | Liens d’accès rapide affichés sur la carte, résolus relativement à `/<slug>/`. |

## Règles de slug et de chemins

- Les slugs (et noms de dossier de sous-site) doivent correspondre à `^[a-z0-9_-]+$` et être uniques dans tout `sites/`. Préférez les tirets (`-`) aux underscores (`_`), ex. `my-project-docs` plutôt que `my_project_docs`.
- `outDir` doit rester à l’intérieur du dossier du sous-site (toute sortie hors du sous-site est rejetée).
- Lorsque `outDir` vaut `"."`, `scripts/build.mjs` exclut `site.manifest.json`, `package.json`, `package-lock.json`, `node_modules`, `.git` et `.DS_Store` de `dist/<slug>/`.

## Dépendances partagées du workspace

JoeDocs configure `"workspaces": ["sites/*"]` dans le `package.json` racine afin que tous les sous-sites réutilisent les paquets partagés (comme `astro` et `@astrojs/starlight`) depuis le `node_modules/` racine et un seul `package-lock.json`.

- Laissez `installCommand` vide et évitez de créer des `package-lock.json` par site sous `sites/*`.
- Pendant `npm run build`, `scripts/build.mjs` ignore `npm ci` par site lorsque les dépendances sont déjà installées, et exécute `npm install` une seule fois à la racine si un paquet manque.
- Pour les sites imbriqués ou autonomes hors de `sites/*`, `scripts/build.mjs` revient à `npm ci` / `npm install` uniquement si `node_modules` est absent ou plus ancien que `package-lock.json`.

## Variables d’environnement injectées

Pendant `installCommand` et `buildCommand`, chaque sous-site reçoit :

- `ROOT_BASE` : chemin racine normalisé (`/` ou `/JoeDocs/`).
- `SITE_BASE` : sous-chemin complet monté pour le sous-site (`/<slug>/` ou `/JoeDocs/<slug>/`).
- `SITE_SLUG` : chaîne `slug` validée.
