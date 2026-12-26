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

Ils viennent du dépôt Prismic `sans-tete`, au moment de la génération. En local, relancer `npm run generate` après une publication.

Les modèles sont dans `customtypes/` : `home` pour l'accueil, `settings` pour le nom du site, l'e-mail et LinkedIn. Après une modification, `npx prismic gen types` met à jour `prismicio-types.d.ts` et `npx prismic push` envoie les modèles.

Un champ image vide affiche l'image de l'ancien site, dans `public/images/`.

## Mise en ligne

Cloudflare Pages publie la branche `deploy-production` à chaque mise à jour. Le travail se fait sur `main`.

Les push directs sur `deploy-production` sont interdits. Pour mettre en ligne, ouvrir une pull request de `main` vers `deploy-production`, puis la fusionner avec « Create a merge commit ». Un squash ou un rebase ferait diverger les deux branches.

| Réglage | Valeur |
|---|---|
| Framework preset | None |
| Build command | `npm run generate` |
| Build output directory | `dist` |
| Version de Node | lue dans `.node-version` |

Cloudflare est détecté pendant le build, qui écrit alors dans `dist` et génère `_redirects` et `_headers` en plus du site.

Une publication dans Prismic relance le build par un webhook vers un deploy hook Cloudflare. L'URL de ce deploy hook est secrète : ne pas la mettre dans le dépôt.

## Où trouver quoi

| Fichier | Rôle |
|---|---|
| `app/composables/useStage.ts` | Scène de l'accueil : défilement lissé, mesures, boucle de rendu |
| `app/components/home/` | Un composant par section, plus le grand titre, les repères et le curseur |
| `app/utils/floating-images.ts` | Rendu WebGL des fenêtres |
| `app/utils/photo.ts` | Rendu WebGL des grandes photos : décalage du rouge et du bleu à l'arrivée |
| `app/utils/line-spread.ts` | Interlignage des paragraphes, resserré ligne par ligne au défilement |
| `app/utils/window-trail.ts` | Animation des fenêtres d'une section |
| `app/utils/prismic-content.ts` | Conversion des documents Prismic en contenus du site |
| `public/sw.js` | Désinstalle le service worker de l'ancien site |
