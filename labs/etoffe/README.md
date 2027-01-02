# Étoffe 1.0

Ouvrir Etoffe-1.0.html dans un navigateur WebGL récent. Pour travailler sur les sources, servir le dossier contenant etoffe et clairiere avec python -m http.server 8490, puis ouvrir http://localhost:8490/etoffe/. Depuis etoffe, python pack.py reconstruit le fichier autonome avec Three.js r157 et GLTFExporter (MIT).

- Tenue — choisir une coupe, une matière et des finitions. Tirer un pan avec le doigt, tourner en glissant sur le fond. Replacer réinitialise la pose et le vent impulsionnel.
- Patron — le dessin schématique est répété autour de la taille ou du col. Glisser les poignées, découdre et assembler. Les valeurs sont relatives, sans échelle de confection. Les coutures changent la topologie au repos et réinitialisent la simulation.
- Scène — repos, marche sur place, rotation du défilé. Rafale et pirouette s'ajoutent aux commandes continues.
- Galerie — Ajouter mémorise les réglages, pas les positions des particules. Défilé parcourt les modèles ajoutés ou trois exemples si la collection est vide. Arrêter rétablit la tenue initiale. La sauvegarde du navigateur dépend de l'origine et peut être effacée. Collection télécharge la galerie (la tenue actuelle si vide). Ouvrir ajoute les entrées JSON dans la limite de 100. PNG transparent et GLB texturé enregistrent une pose fixe.

## Simulation

Verlet à pas fixe de 1/60 s, cinq passes de contraintes de distance, cisaillement et flexion approchée. Les matériaux sont artistiques. Les pans souples partent de la taille, ou des épaules pour la cape. Haut, manches et accessoires suivent le mannequin. Les contacts utilisent des enveloppes corporelles simplifiées et un voisinage spatial de particules. Des intersections restent possibles, en particulier lors des rotations rapides. Doublure concentrique sauf sur le pantalon. En cas de ralentissement, désactiver les autocollisions ou la doublure.

WebGPU optionnel en contexte sécurisé, limité à la prédiction des positions. Contraintes et contacts sur CPU. Le transfert peut être plus lent que le mode CPU. Aucun modèle NeDO requis ou intégré.

## Tests

node stress.cjs vérifie les valeurs numériques de 63 associations. Avec Chromium et Playwright Python, python test.py Etoffe-1.0.html teste le fichier autonome servi par interception locale et enregistre deux formats de captures ainsi qu'un export GLB dans le dossier courant.
