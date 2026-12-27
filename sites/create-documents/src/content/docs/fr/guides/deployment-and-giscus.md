---
title: Déploiement et Giscus
description: Déployez JoeDocs sur GitHub Pages avec ROOT_BASE et configurez les commentaires Giscus.
---

JoeDocs inclut un workflow GitHub Actions dans `.github/workflows/deploy.yml` qui compile tous les sous-sites et publie `dist/` sur GitHub Pages à chaque push sur `master`.

## Hébergement sous `/JoeDocs/` (sous-chemin GitHub Pages)

Lorsqu’il est hébergé sur `https://Histar4522.github.io/JoeDocs/`, `ROOT_BASE` doit être `/JoeDocs/` afin que :

- Les liens du hub central et `styles.css` soient résolus sous `/JoeDocs/`.
- Chaque sous-site reçoive `SITE_BASE=/JoeDocs/<slug>/`.
- Les liens de retour au hub (`process.env.ROOT_BASE || '/'`) pointent vers `/JoeDocs/`.

`.github/workflows/deploy.yml` définit automatiquement `ROOT_BASE: /JoeDocs/` et `HUB_REPO_URL`. Pour tester exactement le même build en local avant de pousser :

```sh
# macOS / Linux
ROOT_BASE=/JoeDocs/ npm run build

# Windows PowerShell
$env:ROOT_BASE='/JoeDocs/'; npm run build; Remove-Item Env:ROOT_BASE
```

Si vous déplacez JoeDocs vers un domaine personnalisé ou un dépôt racine `<user>.github.io`, changez `ROOT_BASE` en `/`.

## Activer les commentaires Giscus

Les sites Starlight créés à partir de `templates/starlight-docs/` incluent un composant de commentaires Giscus synchronisé avec le thème dans `src/components/Footer.astro`.

1. Activez **Discussions** dans les paramètres de votre dépôt GitHub et installez la [Giscus GitHub App](https://github.com/apps/giscus).
2. Générez vos valeurs de configuration sur [giscus.app](https://giscus.app/).
3. Validez ces valeurs dans `src/config/giscus.ts` ou fournissez-les en tant que variables d’environnement de build :
   - `GISCUS_REPO`
   - `GISCUS_REPO_ID`
   - `GISCUS_CATEGORY`
   - `GISCUS_CATEGORY_ID`

Le pied de page synchronise automatiquement les thèmes `light` et `dark` de Giscus lorsque le lecteur change le thème de Starlight.
