# Estampe 0.1 · Le jardin des encres

Touche la pierre pour bondir, ou glisse et relâche pour suivre un trait. Une boucle fermée atteint toutes les ombres à l’intérieur. Renard frappe plus fort en ligne droite, Grue récupère de l’encre en capturant des ombres. Le temps ralentit au début du tracé. Esquive les anneaux rouges avant le coup.

Les trois premières vagues donnent chacune un choix entre vie, réserve et puissance. La quatrième fait apparaître le Roi, dont la frappe atteint aussi un anneau éloigné. Une partie se joue en solo, sans sauvegarde. Pause permet de recommencer.

Le jardin, les personnages et les coups de pinceau sont générés en JavaScript et Three.js. La cour est peinte une fois en coordonnées du sol, les végétaux sont instanciés et la détection des boucles utilise la règle pair-impair. Tester depuis la racine avec `node --test tests/estampe.test.mjs` et `python3 tests/estampe.py`.
