# Tellure 16.0 · Fronde

- **Orbites → Fronde** — Choisir le gabarit, poser le doigt dans le vide, tirer en arrière et relâcher. La prévision bleue intègre les corps mobiles sur 24 unités de temps. Le cercle vert indique la position future de Tellure au plus près. Le trajet doré utilise un pas plus fin. Les marées destructrices et les éjectas secondaires peuvent modifier la prévision. Annuler restaure la situation précédente.
- **Orbites → Astéroïde** — Maintenir jusqu’à trois secondes pour charger une roche ou une lune. Choisir la cible, l’incidence et la vitesse. Les éjectas peuvent retomber. La fracture globale ouvre une expérience réversible. Former permet de conserver un monde réassemblé.
- **Planète +** — Poser, déplacer et maintenir pour augmenter le rayon. La masse varie avec le cube du rayon. Le départ est circulaire dans l’approximation à deux corps.
- **Modèle** — Gravité newtonienne en unités de jeu. L’énergie cinétique relative dans le référentiel du centre de masse est pondérée par l’incidence et comparée à 3 GM²/(5 R). Le moment cinétique orbital du choc modifie l’axe et la vitesse de rotation. Le rayon du globe éditable reste fixe. L’opacité des poussières et la chaleur décroissent exponentiellement. Les seuils de rupture, les températures et les durées sont des approximations ludiques. Les retombées sont regroupées pour limiter le système à 16 corps. Tellure et son soleil restent deux corps distincts même en cas de contact.

- **Genèse et Fracturer** — Un glissement rapide transmet une impulsion au relâchement. Le bouton Attirer / Repousser inverse le champ. La masse, la température, la résistance et la vitesse normale déterminent capture, rebond ou fragmentation. Le nombre de corps est plafonné.
- **Orbites → Arracher** — Tirer depuis la surface. La longueur règle la vitesse tangentielle du fragment. Environ un quart du petit côté de l’écran correspond à la vitesse circulaire locale. La courbe dorée est une prévision à court terme. Le fragment emporte de la masse et la planète recule.
- **Orbites → Scinder** — Séparer deux mondes, puis ouvrir Système et choisir Proche pour cadrer leur voisinage. Lancer ajoute une impulsion, Déplacer repositionne à vitesse inchangée. Glisser depuis le centre d’un astre, relâcher pour valider ou poser un second doigt pour annuler. Le temps est suspendu pendant le geste. Retoucher l’outil pour revenir à la caméra.
- **Géologie** — Plaques utilise les courants de la coupe pour calculer des vitesses de rotation sur dix régions. La convergence élève les montagnes et enfonce les marges océaniques. Les réservoirs alimentent les éruptions. La lave descend le relief, refroidit plus vite sous l’eau et se solidifie.
- **Réglages** — L’inclinaison fait varier l’ensoleillement des hémisphères au fil de l’orbite. La rotation règle le cycle du jour. Le niveau moyen de la mer répond à la vapeur et au volume gelé. Une forte chaleur et une gravité faible favorisent la perte d’atmosphère. Le niveau manuel définit une nouvelle réserve.

### Modèles et limites

Calcul CPU et rendu WebGL 2. Le profil du Lab sélectionne au démarrage 72, 112 ou 160 roches, 320, 560 ou 960 poussières et 72, 90 ou 120 sous-pas par seconde locale. La résolution du rendu reste adaptative en mode automatique.

Les trajectoires affichées utilisent les masses et les fusions, avec un pas plus grand que le calcul en jeu. Elles ne prédisent ni les futures éjections ni les ruptures de marée. La limite de Roche est approchée pour les lunes et les petits mondes autour de Tellure. Les gros fragments sont simulés individuellement. Les grains d’anneau après éjection ou dislocation suivent des orbites circulaires idéalisées sans masse. Le décor initial reste indépendant. Les ondes de surface et les cendres illustrent l’impact. Le second monde a son orbite et son rendu propres, avec une seule surface éditable par partie.

Les frontières de plaques sont fixes, les cycles et les bilans d’eau sont simplifiés, le vent est paramétré et la marée utilise le compagnon dominant. Le coffre conserve les archives v1 et les nouvelles réserves. Les champs transitoires ne sont pas sauvegardés.

# Tellure · évolution

Un bac à sable planétaire original pour navigateur WebGL 2. Le rendu utilise la copie de Three.js du Lab et le budget de résolution partagé. Aucune ressource externe à télécharger.

## Prise en main

- **Relief** — Tourner à un doigt, pincer pour zoomer. En mode Élever ou Creuser, glisser pour peindre et utiliser deux doigts pour naviguer. À la souris, zoomer à la molette. Le bouton ◎ ramène au globe.
- **Vie** — Arroser un versant, planter une forêt et choisir Suivre pour observer une coccinelle. Les coccinelles ont besoin de terres émergées tempérées. Quitter le suivi en glissant.
- **Géologie** — Passer en coupe, tourner la planète, déclencher un rift ou toucher le terrain avec les outils Volcan et Cratère. La coupe montre le noyau, le manteau et la croûte.
- **Orbites** — Système affiche les corps et une prévision des trajectoires des planètes. Ajouter des lunes ou des astres, activer les anneaux, lancer une météorite. Impact relance le temps si nécessaire.
- **Réglages** — Changer le climat, le rayon du pinceau, le niveau de la mer, les nuages, la rotation et le cycle lumineux. Choisir Naturel ou Gouache. Photo PNG exporte la vue sans interface.
- **Temps** — II suspend la simulation. Les vitesses ×1, ×10 et ×100 modifient l’horloge géologique. ka et Ma indiquent des milliers et millions d’années.

## Sauvegarde

Une copie locale tellure.v1 contient le relief, les champs de vie, le climat et les corps orbitaux. Elle est enregistrée périodiquement, en quittant la page ou sur demande. Le coffre de l’accueil permet d’en conserver une autre copie. Les préférences de présentation, la caméra, les trajectoires des insectes et les six états d’annulation restent propres à la session. Si la sauvegarde change dans un autre onglet, recharger la page pour reprendre la copie récente.

## Modèle

Le maillage contient 10 242 cellules reliées. Le climat dépend de la latitude, du relief, de la chaleur et du réglage global. Les précipitations et l’humidité sont des champs simplifiés. Le ruissellement suit le voisin le plus bas et déplace des sédiments. La mer est un niveau global. La végétation répond à l’humidité et à la température. Les nuages utilisent un bruit 3D échantillonné dans une couche sphérique.

Les forces gravitationnelles sont mutuelles avec intégration par petits pas. Les collisions additionnent les masses et combinent les vitesses. Tellure et son étoile restent présentes. Les éclats sont des particules de courte durée. La coupe et les plaques illustrent la géologie. Le cycle de lumière est indépendant de la position de l’étoile. Les échelles, la durée de l’érosion et les horloges sont artistiques. À vitesse élevée, les calculs climatiques sont regroupés et l’accélération orbitale est plafonnée.

Depuis la racine du dépôt, lancer `node tests/tellure.test.mjs`.

## Évolution

Les échanges océan, air et sol suivent les voisins du maillage. La pluie dépend de la saturation et du relief. Les troupeaux cherchent le meilleur pâturage, se reproduisent ou disparaissent. Les archives v1 sans humidité atmosphérique ou troupeaux restent lisibles.

Dans Géologie, +1 Ga extrapole seize déplacements de plaques et la luminosité stellaire. Orbites → Binaire remplace les orbites par un système à deux étoiles issu de la graine et de l’âge du monde. Annuler restaure les corps précédents. Les impacts excavent le relief et éjectent jusqu’à six fragments gravitationnels. La bande d’anneaux reste décorative. Ce modèle réduit ne simule ni la rupture volumétrique du globe ni une histoire astrophysique à haute précision.

## Fracture et observation

Géologie → Fracturer sépare 22 blocs et un noyau mobile. Les autres orbites sont suspendues. Retour restaure le globe sans changement.

Orbites → Binaire génère un système à deux étoiles. Toucher un cercle numéroté pour lire la contribution de chaque étoile au flux reçu, en unités terrestres. Les seuils de 0,55 et 1,45 sont indicatifs. Une orbite tempérée ne garantit ni la présence d’eau ni la vie. Géologie → +1 Ga avance l’âge de la planète et fait évoluer l’éclat des deux étoiles sans simuler un milliard d’années d’orbites.

## 10.0 · Genèse et impacts

La référence de jeu [Handmade planet](https://opengame.io/g/tiy4j6d4v7) inspire le geste d’attraction et le dosage de l’impact.

Dans **Relief → Genèse**, un doigt attire les 112 roches dans le plan de la caméra. Le champ extérieur freine localement la matière. Deux doigts tournent et zooment. Dès que le plus gros corps rassemble 50 % de la masse, **Former** permet de remplacer le terrain. Jusqu’à trois fragments assez gros et suffisamment éloignés passent aux orbites avec leurs vitesses relatives. Le reste de la masse rejoint le globe. Annuler restaure l’état précédent. Seul le résultat validé entre dans la sauvegarde v1.

Dans **Géologie → Cratère**, relâcher avant 0,67 s pour creuser, avant 1,68 s pour projeter de la matière, au-delà pour fracturer. Le point touché et la charge modulent les impulsions. Pendant la fracture, **Former** conserve le relief, avec un renflement et un échauffement liés à l’agrégat. Les puissances de lancement sont en unités de jeu.

Le solveur local utilise un pas fixe de 1/90, deux demi-impulsions gravitationnelles symétriques et une dérive. Les collisions sont sphériques, y compris pour les blocs irréguliers. Sous la vitesse de capture, les masses fusionnent et emportent le moment angulaire interne. Au-dessus, le choc amortit la vitesse normale. Les contacts s’activent après 0,38 s d’ouverture lors de la fracture. Les 560 poussières sont des traceurs sans masse. La chaleur est un indicateur visuel simplifié. La conversion en terrain est procédurale et ne reconstruit pas les couches géologiques à partir des fragments.

Dans le système orbital, les trajectoires utilisent également deux demi-impulsions. Les rencontres restent des fusions, avec excavation selon l’énergie cinétique relative et recul du globe lors de l’éjection. Le décor des anneaux reste séparé des projectiles.

Tests depuis la racine du Lab avec `node --test tests/tellure.test.mjs`.

## 11.0 · Manteau et océans

- **Géologie → Coupe** ouvre une section du globe. Glisser sur la couronne rouge entraîne et chauffe la matière. Deux doigts permettent de tourner et de zoomer. **Percée** soulève et chauffe la croûte au-dessus du point le plus chaud de la couche externe. **Refermer** quitte la coupe.
- **Relief → Vague** déplace l’eau sans modifier le terrain. Choisir une zone de pleine mer pour voir le front d’onde, puis une baie pour voir l’effet des côtes. Le rayon du pinceau règle l’étendue de l’impulsion.
- Les cratères, météorites, volcans et percées perturbent aussi l’eau. La pause arrête la propagation. Les vitesses géologiques ne multiplient pas le pas des fluides.

La coupe est une grille 2D de 96 × 96 pixels. Le calcul transporte la vitesse et la chaleur par advection semi-lagrangienne et applique une poussée thermique radiale, une diffusion et une correction de pression approchée. Les limites du manteau sont chauffées côté noyau et refroidies côté croûte. La convection évolue uniquement pendant la coupe.

L’océan utilise une colonne par sommet et un débit par arête. Le poids de chaque cellule approche son aire sur la sphère. Les transferts limités par le volume disponible conservent le volume discret hors changement du niveau des mers. Les courants sont amortis et le calcul s’endort après les perturbations. L’écume répond à la hausse locale et à la variation de profondeur. Le modèle ne simule ni les embruns individuels ni les courants de profondeur. Le climat utilise toujours le niveau moyen. Les vagues et les courants du manteau sont transitoires. La sauvegarde v1 conserve le terrain et la chaleur de surface, puis réinitialise ces fluides au chargement.
