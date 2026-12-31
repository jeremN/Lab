# Florilège 0.1

Jardin tactile original. Touchez la courge mûre en haut à gauche pour rencontrer Potiron. Sélectionnez une graine, puis touchez la terre ou balayez plusieurs cases. Faites glisser Pluie sur les pousses deux fois à neuf secondes d’intervalle. Sélectionnez une graine pour cueillir.

La poudre appliquée avant l’arrosage accélère la pousse. Une variété différente sur une case voisine donne un fruit arc-en-ciel si la pousse a reçu de la poudre. À la récolte, une plante enrichie ou voisine d’une culture identique éveille son compagnon. Le carnet recense les quatre espèces. Les saisons changent la palette. Le jardin est enregistré localement sous `florilege.v1`.

## Fabrication

Depuis la racine du dépôt, servir les fichiers avec `python3 -m http.server 8248`, puis ouvrir `/labs/florilege/`. Le jeu utilise la distribution locale de Three.js. Les assets sont déjà produits.

- `FLORILEGE_BLEND=/tmp/Florilege.blend blender -b -t 4 -P labs/florilege/jardin.py` produit les meshes et couleurs sous Blender 4.3. Les fichiers garden contiennent les modèles de l’atelier complet. Les fichiers live contiennent uniquement la sélection chargée pendant le jeu.
- `python3 labs/florilege/bake.py` avec le serveur actif, Playwright, Pillow et Chromium installé sous /usr/bin, reconstruit le décor orthographique fixe à partir de la scène WebGL. Les plantes, le jardinier, les créatures et les effets sont animés séparément en temps réel.
- `node --test tests/florilege.test.mjs` vérifie les règles et la sauvegarde.
