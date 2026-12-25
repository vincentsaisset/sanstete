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

Ils viennent du dépôt Prismic `sans-tete`, au moment de la génération : après une publication, relancer `npm run generate`.

Les modèles sont dans `customtypes/` : `home` pour l'accueil, `settings` pour le nom du site, l'e-mail et LinkedIn. Après une modification, `npx prismic gen types` met à jour `prismicio-types.d.ts` et `npx prismic push` envoie les modèles.

Un champ image vide affiche l'image de l'ancien site, dans `public/images/`.

## Mise en ligne

Cloudflare Workers, offre gratuite. `wrangler.jsonc` n'envoie que les fichiers générés, sans code côté serveur. Réglages du build relié à GitHub : branche `deploy-production`, commande de build `npm run generate`, commande de déploiement `npx wrangler deploy`.

Le travail se fait sur `main`. Pour mettre en ligne, fusionner `main` dans `deploy-production` avec une pull request.

## Où trouver quoi

| Fichier | Rôle |
|---|---|
| `app/composables/useStage.ts` | Scène de l'accueil : défilement lissé, mesures, boucle de rendu |
| `app/components/home/` | Un composant par section, plus le grand titre, les repères et le curseur |
| `app/utils/floating-images.ts` | Rendu WebGL des fenêtres |
| `app/utils/window-trail.ts` | Animation des fenêtres d'une section |
| `app/utils/prismic-content.ts` | Conversion des documents Prismic en contenus du site |
| `public/sw.js` | Désinstalle le service worker de l'ancien site |
