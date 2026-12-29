# Forge 3.0

Inspecteur local des maillages S122 de Sillage. Choisir la coque et une projection, puis importer une image de référence et baisser l’opacité. Utiliser une image par vue. Les fichiers restent dans le navigateur jusqu'au rechargement.

La simplification par regroupement de sommets sert à contrôler la silhouette. Les UV et les normales peuvent présenter des discontinuités. Aucun maillage du jeu n’est écrasé. Les chiffres concernent le fichier source et les triangles affichés.

Les masques sont préparés hors ligne avec le pipeline documenté dans ../sillage/outillage. Depuis labs/sillage, utiliser python outillage/cuisson.py /chemin/vers/outils zenith ou remplacer zenith par chrysalide. Le rendu final avec les pièces mobiles se compare dans le hangar via Voir avant et Voir après.

Comparer les 6 vues exporte les projections orthographiques de la source et du maillage simplifié côte à côte par paires de lignes. La planche utilise le matériau témoin. Le diagnostic mesure les triangles d’aire nulle en 3D et dans les UV du maillage source.
