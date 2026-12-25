# Sans Tête

Site de l'agence Sans Tête. Recréation à l'identique de [sanstete.com](https://sanstete.com).

- **Nuxt 4** : site généré en statique
- **GSAP** : animations, tracé du logo (`DrawSVGPlugin`)
- **OGL** : fenêtres flottantes en WebGL
- **Prismic** : contenus et images

```bash
npm install
npm run dev        # http://localhost:3000
npm run generate   # site statique dans .output/public
npm run test:e2e   # teste le site généré
```

## Contenus

`NUXT_PUBLIC_CONTENT_SOURCE` choisit leur source :

| Valeur | Source |
|---|---|
| `local` (par défaut) | `app/content/local.ts`, contenus repris de l'ancien site |
| `prismic` | contenus publiés dans le dépôt de `prismic.config.json` |

Les modèles sont dans `customtypes/` : `home` pour l'accueil, `settings` pour le nom du site, l'e-mail et LinkedIn. Après une modification, `npx prismic gen types` met à jour `prismicio-types.d.ts`.

## Où trouver quoi

| Fichier | Rôle |
|---|---|
| `app/composables/useStage.ts` | Scène de l'accueil : défilement lissé, mesures, boucle de rendu |
| `app/components/home/` | Un composant par section, plus le grand titre, les repères et le curseur |
| `app/utils/floating-images.ts` | Rendu WebGL des fenêtres |
| `app/utils/window-trail.ts` | Animation des fenêtres d'une section |
| `app/utils/prismic-content.ts` | Conversion des documents Prismic en contenus du site |
| `public/sw.js` | Désinstalle le service worker de l'ancien site |
