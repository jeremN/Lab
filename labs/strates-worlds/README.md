# Strates Worlds 4.0

Prototype indépendant de paysages WebGL 2, dérivé de Strates 3.0. Ouvrir `index.html` dans un navigateur avec l’accélération graphique activée. Le projet est autonome et ne charge aucun fichier du Lab.

## Navigation

Glisser pour tourner, utiliser la molette pour approcher le nuage. C bascule en mode cinéma, Espace suspend la lecture dans ce mode. La touche Échap ou un clic ramène les commandes. Le bouton PNG capture le paysage sans l’interface.


## Liens entre les travaux cités par [Cloud Lab](https://github.com/lovisdotio/cloud-lab) et le prototype

- [Henyey et Greenstein, 1941](https://articles.adsabs.harvard.edu/pdf/1941ApJ....93...70H) — hg module la lumière selon l’angle entre le rayon et le soleil. La normalisation est absorbée dans les coefficients artistiques.
- [Bouthors et al., 2008](https://www-evasion.imag.fr/Publications/2008/BNMBC08/clouds.pdf) — scatter additionne des contributions de moins en moins directionnelles. Le prototype simplifie les ordres de diffusion et omet le calcul des surfaces collectrices.
- [Wrenninge, 2015](https://history.siggraph.org/wp-content/uploads/2022/10/2015-Talks-Wrenninge_Art-Directable-Multiple-Volumetric-Scattering.pdf) — les facteurs 1, 0,31 et 0,12 appliqués à la profondeur optique servent à régler le contraste. Ce sont des choix du prototype. Le calcul de diffusion par chemins aléatoires de l’article reste hors du prototype.

## Paysages de la 4.0

- Fjords ajoute trois crêtes procédurales à l’horizon et la mer. Haute mer conserve uniquement la mer. Ciel seul retire le paysage.
- La surface de l’eau utilise des normales animées, une réflexion de Fresnel et un second parcours simplifié du nuage. Les reflets restent approximatifs. Les crêtes sont des silhouettes lointaines, sans relief navigable.
- Pluie règle les rideaux de précipitations sous les zones denses du nuage. Les traînées suivent une dérive latérale. Mettre Pluie à zéro pour les retirer.
- Les éclairs sont des impulsions lumineuses. Le bouton Éclairs permet de les couper. Le réglage Orage les active automatiquement sauf en cas de préférence système pour la réduction des animations.

Cette première version ne contient pas encore d’éditeur de trajectoire, de son, d’export WebM ni de gestion automatique de la qualité.
