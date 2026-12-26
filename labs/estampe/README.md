# Estampe 0.2 · Le jardin des encres

Touche la pierre pour bondir, ou glisse et relâche pour suivre un trait. Une boucle fermée atteint toutes les ombres à l’intérieur. Renard frappe plus fort en ligne droite, Grue récupère de l’encre en capturant des ombres. Le temps ralentit au début du tracé. Esquive les anneaux rouges avant le coup.

Les trois premières vagues donnent chacune un choix entre vie, réserve et puissance. La quatrième fait apparaître le Roi, dont la frappe atteint aussi un anneau éloigné. Une partie se joue en solo, sans sauvegarde. Pause permet de recommencer.

Les masques, habits, pinceaux, rubans, portiques, lanternes et stèles sont modélisés dans Blender. Pour régénérer le fichier source et les maillages indexés du jeu, exécuter `blender -b -P atelier.py` dans ce dossier. Le module `encre.js` peint séparément les fibres du trait et les projections lors des impacts. La cour est peinte une fois en coordonnées du sol, les végétaux sont instanciés et la détection des boucles utilise la règle pair-impair. Tester depuis la racine avec `node --test tests/estampe.test.mjs` et `python3 tests/estampe.py`.
