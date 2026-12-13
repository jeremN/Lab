# Strates Worlds 4.1

Pour essayer [Worlds sur le Lab](https://jeremn.github.io/Lab/labs/strates-worlds/), utiliser un navigateur compatible WebGL 2. En local, conserver le dossier voisin `strates-ui` et lancer `python3 -m http.server 3000` à la racine du Lab. Ouvrir http://localhost:3000/labs/strates-worlds/.

## Navigation

Glisser pour tourner, utiliser la molette pour approcher le nuage. C bascule en mode cinéma, Espace suspend la lecture dans ce mode. La touche Échap ou un clic ramène les commandes. Le bouton PNG capture le paysage sans l’interface.


## Liens entre les travaux cités par [Cloud Lab](https://github.com/lovisdotio/cloud-lab) et le prototype

- [Henyey et Greenstein, 1941](https://articles.adsabs.harvard.edu/pdf/1941ApJ....93...70H) — hg module la lumière selon l’angle entre le rayon et le soleil. La normalisation est absorbée dans les coefficients artistiques.
- [Bouthors et al., 2008](https://www-evasion.imag.fr/Publications/2008/BNMBC08/clouds.pdf) — scatter additionne des contributions de moins en moins directionnelles. Le prototype simplifie les ordres de diffusion et omet le calcul des surfaces collectrices.
- [Wrenninge, 2015](https://history.siggraph.org/wp-content/uploads/2022/10/2015-Talks-Wrenninge_Art-Directable-Multiple-Volumetric-Scattering.pdf) — les facteurs 1, 0,31 et 0,12 appliqués à la profondeur optique servent à régler le contraste. Ce sont des choix du prototype. Le calcul de diffusion par chemins aléatoires de l’article reste hors du prototype.

## Paysages de la 4.1

- Fjords affiche une carte de relief procédurale de 768 × 768 points. Les rayons de vue et de réflexion rencontrent les mêmes pentes. La neige dépend de l’altitude et de l’inclinaison. Le curseur Brume renforce le brouillard entre les versants.
- Haute mer retire les montagnes. Trois trains de vagues déplacent la surface. Les crêtes et les zones proches du rivage produisent de l’écume. Les reflets utilisent un parcours simplifié, sans simulation hydrodynamique.
- Ciel seul masque le relief et l’eau. Sélectionner Clair de lune ou régler le Cycle solaire à minuit pour observer les étoiles et la Voie lactée. Le ciel est procédural et ne représente pas un catalogue astronomique.
- Les montagnes entourent la zone de vol. La caméra reste centrée sur la formation nuageuse.
- Pluie règle les rideaux de précipitations sous les zones denses du nuage. Les traînées suivent une dérive latérale. Mettre Pluie à zéro pour les retirer.
- Les éclairs sont des impulsions lumineuses. Le bouton Éclairs permet de les couper. Le réglage Orage les active automatiquement sauf en cas de préférence système pour la réduction des animations.

Cette première version ne contient pas encore d’éditeur de trajectoire, de son, d’export WebM ni de gestion automatique de la qualité.
