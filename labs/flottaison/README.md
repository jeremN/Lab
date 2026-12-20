# Flottaison 0.2 · Le premier grain

Ouvrir `labs/flottaison/index.html` depuis la racine du Lab servie en HTTP. La version HTML autonome embarque également Three.js et fonctionne hors ligne.

La traversée dure dix relèves. À chaque départ, choisis le ponton de livraison et la ressource. La ligne de prévision indique la masse reçue et les trois marges après déchargement, dans l’ordre bâbord, phare, tribord. Chaque rotation consomme un vivre, sauf les repas assurés par la cantine. Les transferts et travaux sont gratuits en temps.

Un renfort coûte deux bois et un métal, pris dans le stock commun en priorité sur le ponton sélectionné. Il faut trois renforts pour gagner. Le bouton Équiper permet ensuite une installation définitive gratuite par ponton. Le caisson ajoute deux points de marge locale, la cantine économise un repas toutes les trois relèves et la grue collecte une unité de bois ou de métal supplémentaire. Une seule cantine dessert les trois quartiers.

La houle qui compte pour la survie est celle annoncée pour le départ. La marge peut donc devenir négative au début de la relève suivante. Transfère du stock avant de repartir. Les crêtes individuelles de la mer animée ne déclenchent pas de naufrage.

En 3D, toucher un ponton le sélectionne. Glisser pour tourner et incliner, pincer ou utiliser la molette pour zoomer sur la sélection. Le bouton ◎ rétablit la vue d’ensemble. En absence de WebGL, le rendu 2D conserve les commandes de gestion. Une partie reste en mémoire jusqu’au rechargement de la page.

Tests de logique et de houle avec `node flot.test.mjs`.
