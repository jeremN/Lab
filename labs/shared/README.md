# Bibliothèque graphique du Lab

Les jeux importent directement `lab.js`. Aucun paquet externe ni seconde instance de Three.js ne sont nécessaires.

- `adaptiveQuality(renderer, {small, targetFPS})` détermine un plafond de résolution et de détail. Après le rendu, si `frame(now)` renvoie vrai, appliquer `ratio` au moteur et redimensionner la vue. Passer zéro en deuxième argument de `frame` quand le rendu est volontairement ralenti. `?perf` affiche les mesures.
- `waterGLSL` fournit les fonctions de réflexion de Fresnel et d’écume. Les deux jeux utilisent la réflexion. Flottaison ajoute le champ des sillages et les facteurs de lumière de `weatherLight`. Émergence conserve son éclairage planétaire.
- `surface(THREE, type, options)` produit un matériau physique avec une texture procédurale pour les géométries possédant des UV. Les variantes disponibles sont `wood`, `steel`, `stone`, `copper` et `paint`.
- [Export Blender](../../models/shared/mesh_export.py) convertit les sommets, les indices des triangles et leurs rôles de matériau en catalogues JavaScript compacts. Les générateurs propres à chaque jeu choisissent les volumes et les couleurs.

Depuis la racine du dépôt, lancer `node --test tests/shared.test.mjs` et `python3 -B tests/shared_mesh.py`. Les parcours Playwright dans `tests/archipel.py` et `tests/territoires.py` couvrent l’intégration des deux jeux dans Chromium.
