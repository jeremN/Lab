# Strates Worlds 5.0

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

## Météo de la 4.2

Ouvrir **Réglages** avec la touche T. Pour découvrir l’orage, choisir **Lumière → Orage**, puis lancer la lecture.

- **Vent** change la vitesse de déplacement des détails du nuage. La direction indique vers où souffle le vent, dans un repère fixe. À la position de caméra initiale, l’est est à droite.
- **Évolution** accélère ou ralentit les cycles de formation et de dissipation. Régler Vent et Évolution à zéro pour immobiliser la densité sans interrompre les vagues ni la caméra.
- **Pluie** règle les rideaux de précipitations selon la couverture nuageuse, l’humidité et la dérive du vent.
- **Éclairs** active des décharges ramifiées et leurs reflets. Orage les active par défaut sauf si le système demande une réduction des animations. Le mode comporte des flashs lumineux.
- **Son coupé** active le tonnerre du prochain éclair. Le son est désactivé au chargement. La synthèse Web Audio reproduit un claquement et deux grondements. Le délai dépend de la distance simulée et la position stéréo suit la caméra. La pause suspend aussi le son.

La météo est procédurale. La densité varie au sein du volume généré par la graine et les ombres précalculées restent approximatives. Il ne s’agit pas d’une simulation de fluides.

## Studio de la 4.3

Ouvrir le Studio avec l’icône appareil photo ou la touche **P**.

- **Automatique** suit la cadence pendant la lecture. La résolution baisse sous 24 images par seconde et remonte au-dessus de 42, dans les limites du navigateur. Les profils Mobile, Standard et Ultra plafonnent le grand côté à 720, 1440 et 2160 pixels. La cadence réelle dépend du matériel.
- **PNG écran** conserve la résolution du canevas. **PNG 4K** recalcule la scène en douze tuiles avec recouvrement pour le halo. Le cadrage passe en 16:9 horizontal ou 9:16 vertical selon la fenêtre. La simulation est suspendue pendant le calcul. Annuler ou Échap rétablit la vue.
- **WebM** démarre la lecture et enregistre le canevas sans interface. La résolution reste fixe pendant la prise. Cliquer sur Arrêter pour télécharger. Activer le tonnerre avant de commencer pour inclure la piste sonore. MediaRecorder et WebM sont nécessaires. La capture suit la cadence du rendu et utilise la mémoire de l’appareil jusqu’à l’arrêt. Préférer des clips courts et garder l’onglet visible.
- **Copier le lien de la scène** encode la graine, les réglages, la météo, la caméra et sa trajectoire dans le fragment de l’URL. Mettre sur pause avant de copier pour retrouver un instant fixe. Les préférences de qualité et de son restent locales. La réduction des animations de l’appareil destinataire prime sur les éclairs.

## 5.0 · Fronts et altitude

Ouvre **Réglages** avec T. Humidité contrôle l’alimentation en vapeur de la grille de 48 × 48 cellules. Convection règle le soulèvement autour d’une dépression mobile et sur les pentes du fjord. Le vent transporte l’humidité vers les cellules voisines. Le baromètre donne une moyenne simulée du territoire. La brume est plus dense dans les vallées.

« Voile haut » ajoute une couche de cirrus procéduraux au-dessus du nuage volumétrique. Le Studio conserve les nouveaux réglages dans le lien et accepte les anciens liens 4.3. Les cellules reprennent à partir des paramètres partagés, sans conserver tout l’historique de l’humidité. Il s’agit d’un modèle visuel simplifié.
