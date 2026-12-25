# Sans Tête

Voir `README.md` pour les commandes et l'emplacement des fichiers.

## Accueil

- Le défilement est natif, mais tout est fixe à l'écran : `useStage` lit `scrollY`, le lisse en `y`, et chaque composant se place dans son `render`. Ne pas utiliser ScrollTrigger ici.
- La hauteur CSS d'une section donne la durée de son passage. Le parcours est deux fois plus court que la somme des hauteurs (`SCROLL_SPEED`).
- Les composants sont rendus dans l'ordre du template de `HomeStage.vue` : les photos avant le grand titre, qui lit `frame.photo`.
- Hauteurs en `var(--vh)` (`lvh`), pour que la barre d'adresse mobile ne fasse rien bouger.
- Mise en page mobile jusqu'à 768 px (`metrics.small` en JS, media queries en CSS), photos carrées jusqu'à 600 px.
- `public/images/webgl/` : textures des fenêtres, à ne pas mettre dans Prismic.

## Conventions

- Commentaires, textes et messages de commit en français. Commits préfixés par un [gitmoji](https://gitmoji.dev).
- TypeScript strict, sans point-virgule, guillemets simples. Styles non scopés, classes préfixées par le nom du composant.
