# Journal des modifications

## 1.0.3 - 2026-11-26

- Cadrage 3D : caméra reculée à (0, 10.5, 11) pour afficher toute la rangée blanche avec une marge, sans couper le bas du plateau.
- Vérification : clic 3D e2-e4, annulation, indice, onglets Tactiques, Setup et Pass & Play, partie deux joueurs en bullet, horloges et menu des thèmes.
- Image Open Graph, capture de documentation et vignette rafraîchies, Blancs en bas.

## 1.0.2 - 2026-11-26

- Orientation 3D : les Blancs sont maintenant en bas par défaut, comme sur le plateau 2D et la carte « Joueur Blancs ». Le plateau pivote de 180 degrés pour les Noirs.
- Couleurs des cases : parité corrigée, a1 est de nouveau foncée.
- Rotation automatique désactivée pendant la partie : le plateau ne bouge plus après six secondes, ce qui évitait les clics sur une case voisine.
- Vérification : un fou bloqué par un pion ne peut toujours pas capturer au-delà ; la légalité reste assurée par chess.js.

## 1.0.1 - 2026-11-26

- Three.js épinglé à 0.182.0, dernière version sans l'avertissement `THREE.Clock` utilisé en interne par `@react-three/fiber` 9.6.1.
- Ombres passées en `PCFShadowMap` (`shadows="percentage"`), ce qui supprime l'avertissement de dépréciation de `PCFSoftShadowMap`.

## 1.0.0 - 2026-11-26

- Import de la variante `advanced-chess-game-development (1).zip`.
- Base Vite passée à `/grandmaster-arena/`.
- Polices JetBrains Mono et Plus Jakarta Sans téléchargées et auto-hébergées.
- Liens Google Fonts retirés de la page.
- HDR distant `venice_sunset_1k.hdr` retiré : plus aucune requête vers raw.githack.com ou raw.githubusercontent.com.
- Repli 2D ajouté avec le composant `ChessBoard` existant, détection WebGL et bouton de bascule.
- Titre publié en français : Arène des Maîtres.
- Colonne de jeu élargie à 740 px sur grand écran.
- Licence AGPL-3.0-or-later et README de publication.
