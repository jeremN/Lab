# Veille · Les Fournaises

Étude visuelle Blender pour une évolution possible de la campagne. Les quatre niveaux et les règles ci-dessous restent à prototyper.

![Du brasier au phare, quatre états de la même tour](fournaises.webp)

## Une même cheminée pendant toute la partie

| Niveau | Construction | Nouveau choix |
| --- | --- | --- |
| I · Le Brasier | Un foyer de briques réfractaires dans un socle riveté | Économiser le combustible ou pousser le feu pour atteindre les premières maisons. |
| II · La Chaufferie | Deux chaudières latérales alimentent des conduites de cuivre | Desservir deux rues à faible intensité ou en protéger une jusqu’au bout. |
| III · La Couronne | Un train d’engrenages oriente les réflecteurs | Tourner la couronne avant la vague, puis tenir le secteur pendant le réarmement. |
| IV · Le Phare | Une lanterne blindée coiffe la cheminée d’origine | Balayer tout le périmètre ou immobiliser le faisceau pour refermer une brèche. |

La mécanique dieselpunk produit la chaleur. Les rouages clockpunk distribuent la lumière. Une conduite sous pression vibre, un volant ralentit quand le feu baisse et les volets se ferment face à une vague.

## Lire la menace sans ouvrir un menu

Le niveau de construction détermine ce que permet la tour. La puissance du feu change à tout moment. Même au niveau IV, une pénurie peut ramener la lanterne au rouge sombre.

La planche montre quatre puissances croissantes. Du rouge au blanc doré, la flamme grandit et les lampes s’allument de proche en proche. Une bordure au sol matérialise la portée réelle. Elle reste lisible en niveaux de gris. Les ombres avancent par les rues laissées dans le noir.

Premier essai jouable envisagé — une vague arrive par les Forges pendant une évacuation aux Halles. Le joueur doit pouvoir voir avant de tourner la couronne quelles maisons perdront leur protection et si la route restera ouverte.

Rendu reproductible depuis la racine du dépôt avec `blender -b -t 4 -P tools/miniatures.py -- veille`.
