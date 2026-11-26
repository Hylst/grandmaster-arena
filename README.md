# Arène des Maîtres

**Échecs 3D avec IA, thèmes, horloges et puzzles.**

Arène des Maîtres est un jeu d'échecs complet : partie contre l'IA à quatre niveaux, deux joueurs sur le même écran, puzzles tactiques et position personnalisée. Le plateau 3D propose six thèmes et quatre styles de pièces. Si WebGL n'est pas disponible, une vue 2D prend le relais automatiquement.

Joue ici : [games.hylst.fr/grandmaster-arena/](https://games.hylst.fr/grandmaster-arena/)

![Arène des Maîtres](public/og-image.png)

## Fonctionnalités

- IA à quatre niveaux : facile, moyen, difficile et grand maître.
- Mode deux joueurs, puzzles tactiques et éditeur de position FEN.
- Six thèmes de plateau et quatre styles de pièces.
- Plateau 3D avec les Blancs en bas par défaut ; le bouton Retourner pivote le plateau pour les Noirs.
- Horloges bullet, blitz, rapide ou sans limite.
- Historique des coups, révision, indice, annulation, rotation et abandon.
- Export PGN et résumé de partie.
- Vue 3D avec repli 2D automatique sans WebGL ; le bouton de bascule n'apparaît qu'en mode 3D.
- Sons et musiques synthétisés dans le navigateur.
- Aucune donnée conservée, aucun compte.

## Technique

- React 19, TypeScript, Vite 7, Tailwind CSS 4.
- Three.js et React Three Fiber pour le plateau 3D.
- chess.js pour les règles, l'IA locale et les puzzles.
- Polices JetBrains Mono et Plus Jakarta Sans auto-hébergées.
- Build en un seul fichier `index.html`.
- Aucune requête réseau pendant la partie, aucun cookie.

```bash
npm ci
npm run build
```

Le build sort dans `dist/` et se sert sous `/grandmaster-arena/`.

## Repli WebGL

Au chargement, le jeu teste `webgl2` puis `webgl`. Si aucun contexte n'est disponible, il affiche directement le plateau 2D et un message « Mode 2D : WebGL indisponible ». Le bouton « Vue 2D / Vue 3D » permet de changer de rendu quand WebGL est disponible.

## Licence

AGPL-3.0-or-later. Voir `LICENSE`.

Jeu créé par Geoffroy Streit (Hylst) avec l'aide d'une IA.
