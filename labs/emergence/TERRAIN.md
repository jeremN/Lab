# Émergence 16.0 · Du globe à la rue

## Relief local

Le globe garde la grille de simulation de 96 × 48 cellules et la fonction d’altitude commune aux villes, aux forêts et aux voies. À partir du zoom 9, ou 13 sur le profil économique, une grille locale prend le relais au centre de la caméra. Chaque maille du globe y est divisée en 2 × 2, puis 4 × 4 au zoom 16 et 8 × 8 au zoom 35. Les deux rangées extérieures rejoignent progressivement la surface initiale. La grille s’arrête avant les pôles.

Le maillage détaillé comporte 80, 112 ou 160 segments par axe selon le moteur de rendu et le matériel. Il se recale par paliers et son tampon est réutilisé. Un changement du relief invalide le cache. Les indices du globe sont temporairement neutralisés dans la zone détaillée. Le sélecteur interroge les deux surfaces. En dézoomant, le moteur rétablit les indices d’origine.

## Paysages et météo

- Les pentes et les plages accueillent des groupes de rochers près des bosquets. Leur teinte suit le manteau neigeux. Les arbres varient avec l’altitude, le climat et la couverture végétale.
- Près du littoral, le gradient de profondeur oriente les vaguelettes et les rouleaux d’écume. La mer reflète le ciel nuageux et des moutons se forment sur les crêtes sous le vent.
- Sous les fronts actifs, la pluie forme un voile au pied des nuages. Le sommet des nuages orageux se décale sous le vent. En vue Rue, la pluie, la pollution et la proximité de la mer modulent la visibilité.

Ces effets utilisent les cartes existantes. Les vagues et les nuages sont rendus par les shaders. Ils ne modifient ni les réserves d’eau ni les sauvegardes. Une forte subdivision améliore l’assise des bâtiments mais les fondations planes peuvent encore couper une pente très raide.

## Vérification

Depuis la racine du dépôt, exécuter `node --test tests/{terrain-lod,meteo-emergence,paysage,relief,biomes-emergence,arbres-rue}.test.mjs` sous Bash. Pour contrôler le raccord visuel, survoler une côte puis une crête, franchir le méridien d’origine et revenir au globe. La sélection doit rester sur la même cellule au centre de la vue.
