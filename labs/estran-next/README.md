# Estran Next · Atelier des courants

[Ouvrir le jeu](https://jeremn.github.io/Lab/labs/estran-next/) · [Estran 2.16](../estran/) · [Lab](../../index.html)

Creuse un chenal, ouvre **La marée**, active l’érosion et lance une vague. Observe les talus et les dépôts après le reflux. **Ma plage → Simulation** indique le moteur actif et permet de choisir le processeur pour la session. Le mode Ultra active la réfraction du fond. Les réglages, plans et sauvegardes sont indépendants du jeu classique.

Un worker démarre avec la physique CPU pendant l’initialisation de WebGPU. Le programme WGSL calcule les débits entre cellules, limite les sorties au volume disponible et redistribue les sédiments par paires. Chaque étape lit les résultats terminés de l’étape précédente. Le profil Ultra utilise deux demi-pas. La pluie, l’absorption, le drainage et la résistance des bâtiments restent sur le processeur.

Les scènes qui utilisent les sources ou les conduites du solveur basculent sur le processeur, tout comme les appareils sans WebGPU. Le paramètre `?gpu=0` force ce choix au démarrage. Les deux modèles d’érosion diffèrent et peuvent produire des plages différentes. La grille de simulation reste de 161 × 161 cellules. Les transferts de données entre WebGPU et WebGL ont un coût qui dépend de l’appareil.

Le rendu Three.js reste en WebGL. Les effets de réfraction, d’écume et de lumière sur le fond sont calculés dans le shader de surface. Ils ne modifient pas le volume d’eau.
