# Strates

Ouvrir index.html dans un navigateur compatible WebGL 2. Si les fichiers locaux sont bloqués, lancer `python3 -m http.server 3000 --bind 127.0.0.1` dans le dossier, puis ouvrir http://127.0.0.1:3000/.

Glisser pour tourner, utiliser la molette pour se rapprocher et Pause pour figer le vent. La coupe enlève les couches suivant l’axe Z du volume. Recentrer rétablit la caméra et la coupe. Le bouton Graine passe à la variante suivante. PNG enregistre le rendu sans commandes.

## Liens entre les travaux cités par [Cloud Lab](https://github.com/lovisdotio/cloud-lab) et le prototype

- [Henyey et Greenstein, 1941](https://articles.adsabs.harvard.edu/pdf/1941ApJ....93...70H) — hg module la lumière selon l’angle entre le rayon et le soleil. La normalisation est absorbée dans les coefficients artistiques.
- [Bouthors et al., 2008](https://www-evasion.imag.fr/Publications/2008/BNMBC08/clouds.pdf) — scatter additionne des contributions de moins en moins directionnelles. Le prototype simplifie les ordres de diffusion et omet le calcul des surfaces collectrices.
- [Wrenninge, 2015](https://history.siggraph.org/wp-content/uploads/2022/10/2015-Talks-Wrenninge_Art-Directable-Multiple-Volumetric-Scattering.pdf) — les facteurs 1, 0,31 et 0,12 appliqués à la profondeur optique servent à régler le contraste. Ce sont des choix du prototype. Le calcul de diffusion par chemins aléatoires de l’article reste hors du prototype.

Le JavaScript construit une grille 128³ de densité par érosion d’ellipsoïdes et précalcule les ombres. Le shader GLSL intègre extinction et lumière le long du rayon. Le vent déforme ensemble densité et ombres. Les changements de forme ou de lumière peuvent provoquer une courte pause.

## Caméra et lumière

Le menu Caméra libre propose trois boucles qui démarrent depuis le point de vue courant. Orbite effectue un tour en 36 secondes, Survol décrit un arc en hauteur en 26 secondes et Immersion approche le centre puis recule en 22 secondes. Ces durées sont exprimées en temps de simulation. Pause arrête caméra et vent. Glisser ou utiliser la molette rend la main. Recentrer quitte la trajectoire.

Le curseur Halo règle le bloom. À zéro, la composition ignore le halo. Les hautes lumières sont isolées puis floutées horizontalement et verticalement au quart de la largeur et de la hauteur avant le mappage tonal.

L’accumulation temporelle varie le point de départ du rayon et reprojette la profondeur moyenne pondérée par l’opacité. Les écarts de profondeur et de couleur réduisent la contribution de l’image précédente. Après une modification en pause, le rendu se stabilise sur huit images. Les tampons utilisent RGBA16F si EXT_color_buffer_float est disponible, sinon RGBA8 avec une précision réduite. La reprojection reste approximative dans les couches translucides en mouvement.

## Relief et éclairage indirect

Ouvrir comparatif.html pour comparer deux captures prises avec la même caméra, la même graine et le même éclairage, vent arrêté au temps zéro. Le fichier fonctionne hors ligne.

La texture volumétrique RGBA conserve la densité, la profondeur optique vers le soleil, la visibilité verticale du ciel et une estimation de la lumière diffusée. Quatre passes répartissent cette lumière entre voxels voisins à des distances de 1, 2, 4 et 7 cellules. Ces échanges donnent du relief aux ombres sans simuler tous les rebonds physiques. Un champ vectoriel périodique déforme la grille à trois échelles. Son amplitude varie selon la famille de nuages. L’érosion a aussi changé, donc une graine de la version précédente peut produire une silhouette différente.

Le précalcul de l’éclairage augmente le coût d’un changement de scène. Trois lectures de texture supplémentaires par pas de rayon ajoutent du travail au GPU.

## Atmosphère et rayons crépusculaires

Pour voir les rayons, choisir « Percée solaire », laisser Coupe à zéro et faire tourner la caméra autour du nuage. Essayer aussi la formation Stratocumulus. Le curseur Brume module à la fois la diffusion dans l’air et les rayons. À zéro, ces deux effets disparaissent. Halo reste indépendant. Une coupe désactive les rayons pour éviter de projeter l’ombre de la partie masquée.

Le moteur calcule la transmission solaire sur une grille 64³ et échantillonne l’air 32 fois par rayon de vue orienté vers la lumière. Une couche de brume plus dense du côté ombragé accentue les faisceaux. L’extinction dépend de la couleur et de la distance. La profondeur moyenne du nuage donne une approximation de la distance parcourue dans l’air. La grille d’ombres ne résout pas tous les filaments en mouvement.

Une quatrième fréquence de bruit module la densité et l’éclairage à petite échelle. Elle s’atténue avec la distance pour limiter le scintillement. Ce détail procédural ne simule pas les gouttelettes individuellement.

## Orage, cycle solaire et cinéma

- Sélectionner Cumulonimbus et l’éclairage Orage, puis lancer la lecture. Des éclairs internes illuminent localement le volume toutes les 4 à 6,6 secondes de simulation. Le bouton Éclairs active ou coupe ces impulsions pour tout éclairage. Un changement d’éclairage rétablit le choix par défaut. Si le navigateur signale une préférence pour moins de mouvements, les éclairs restent désactivés à la sélection d’Orage.
- Sélectionner Cycle solaire pour afficher l’heure. Une journée dure deux minutes de simulation. En pause, déplacer le curseur pour examiner une heure précise. La Lune prend le relais au crépuscule. La trajectoire et les couleurs sont artistiques. Les ombres sont évaluées en six segments sur le GPU pendant le cycle, avec moins de précision que pour un éclairage fixe.
- Cliquer sur Cinéma ou presser C. Les commandes disparaissent même si le plein écran est indisponible. Utiliser Espace pour suspendre ou reprendre la lecture en mode cinéma. Pour revenir, presser C ou Échap, ou toucher brièvement l’image. Le glisser reste disponible.
- Pour superposer les effets, choisir Cycle solaire, puis activer Éclairs et sélectionner une trajectoire. Les éclairs sont des émissions lumineuses internes sans son ni décharge vers le sol.
