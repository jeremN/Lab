# Estran Next 0.6 · Atelier des courants

[Ouvrir le jeu](https://jeremn.github.io/Lab/labs/estran-next/) · [Estran 2.16](../estran/) · [Lab](../../index.html)

Creuse un chenal, ouvre **La marée**, active l’érosion et lance une vague. Observe les talus et les dépôts après le reflux. **Ma plage → Simulation** indique le moteur actif et permet de choisir le processeur pour la session. Le mode Ultra active la réfraction du fond. Les réglages, plans et sauvegardes sont indépendants du jeu classique.

## Démouler le château

Dans **La marée → Démouler en sable**, convertis les tours, les murs et les arches de la plage en relief. Le geste active le sable meuble et l’érosion. **Annuler** restaure les pièces. Une vague destructrice peut aussi démouler une pièce fortement touchée lorsque l’érosion est active. Après démoulage, creuse ou tasse directement les parois. Les petites pièces de décor, les drapeaux et les surplombs ne se conservent pas dans une grille de hauteurs. Les passages restent ouverts.

Observe le retrait de l’eau sur les bancs de sable. La pente, le débit et la montée de l’eau déterminent les crêtes et les gouttelettes. L’écume dérive et persiste après le reflux. Les profils Élevé et supérieurs ajoutent un reflet dynamique de la scène en mer. Sur les plateaux, le reflet du décor est désactivé.

## Grilles et profils

Un worker pilote le calcul WebGPU. Le programme WGSL calcule les débits entre cellules, limite les sorties au volume disponible et redistribue les sédiments par paires. Chaque étape lit les résultats terminés de l’étape précédente. Le profil Ultra utilise deux demi-pas. La pluie, l’absorption, le drainage et la résistance des bâtiments restent sur le processeur.

Les scènes qui utilisent les sources ou les conduites du solveur basculent sur le processeur, tout comme les appareils sans WebGPU. Le paramètre `?gpu=0` force ce choix au démarrage. Les deux modèles d’érosion diffèrent et peuvent produire des plages différentes. L’éditeur et les sauvegardes gardent 161 × 161 cellules. Le worker calcule sur 161² ou 321² selon le profil et le test initial. Cinématique permet 513² sur les configurations disposant de ressources suffisantes. La résolution baisse après plusieurs lots de calcul trop lents. Le menu indique la taille active sous **Simulation**. Le retour sur la grille d’édition fait la moyenne des cellules fines. Les détails inférieurs à la taille d’une cellule d’édition sont donc perdus après une modification ou un rechargement. Les transferts de données entre WebGPU et WebGL ont un coût qui dépend de l’appareil.

Le rendu Three.js reste en WebGL. Les effets de réfraction, d’écume et de lumière sur le fond sont calculés dans le shader de surface. Ils ne modifient pas le volume d’eau.
