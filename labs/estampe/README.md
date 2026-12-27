# Estampe 5.0 · Sept tableaux

Déplacez le curseur du printemps à l’hiver pour faire évoluer le lavis. Les pigments de Dégel et Oasis diffusent dans le voisinage du tracé. Touchez Étang pour attirer les carpes, parcourez les façades du Village pour déplacer le soleil ou effleurez Bois pour faire tomber les feuilles. Les couleurs, les ombres et les mouvements sont calculés dans le navigateur. Les sept tableaux sont testés avec `python3 tests/estampe_saisons.py`.

# Estampe 3.0 · Quatre saisons

Les quatre dioramas se manipulent au doigt ou à la souris. Dans Dégel, frotter la neige découvre les fleurs. Dans Oasis, le tracé creuse un lit et végétalise les berges. Dans Patio, la position horizontale déplace la lumière. Dans Moisson, les épis se courbent puis se redressent. La flèche recommence la page. Changer de scène efface le tracé.

Les surfaces, le relief, les plantes et les architectures sont construits dans saisons.js. Une passe sur la texture de rendu diffuse les couleurs, déplace les contours et ajoute le grain du papier. Le rendu est plafonné à 2,3 millions de pixels. Les scènes au repos s’arrêtent, sauf le champ animé par le vent.

[Encrier](jardin.html) conserve le jeu de la version 0.2.

# Estampe 0.2 · Le jardin des encres

Touche la pierre pour bondir, ou glisse et relâche pour suivre un trait. Une boucle fermée atteint toutes les ombres à l’intérieur. Renard frappe plus fort en ligne droite, Grue récupère de l’encre en capturant des ombres. Le temps ralentit au début du tracé. Esquive les anneaux rouges avant le coup.

Les trois premières vagues donnent chacune un choix entre vie, réserve et puissance. La quatrième fait apparaître le Roi, dont la frappe atteint aussi un anneau éloigné. Une partie se joue en solo, sans sauvegarde. Pause permet de recommencer.

Les masques, habits, pinceaux, rubans, portiques, lanternes et stèles sont modélisés dans Blender. Pour régénérer le fichier source et les maillages indexés du jeu, exécuter `blender -b -P atelier.py` dans ce dossier. Le module `encre.js` peint séparément les fibres du trait et les projections lors des impacts. La cour est peinte une fois en coordonnées du sol, les végétaux sont instanciés et la détection des boucles utilise la règle pair-impair. Tester depuis la racine avec `node --test tests/estampe.test.mjs` et `python3 tests/estampe.py`.
