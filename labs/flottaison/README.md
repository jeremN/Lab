# Flottaison 12.0 · Routes des cités

Ouvre **Cap → Routes des cités**. Sélectionne une cité pour voir son passage prévu vers le bassin voisin. La carte montre les températures actuelles. La ligne dorée suit la route estimée en fonction des températures à l’arrivée, des cyclones et du temps de traversée. Chaque cité progresse d’une case toutes les trois relèves et recalcule son itinéraire à chaque déplacement. Les conditions extrêmes entament ses réserves.

Dans le [bac à sable](index.html#libre), rejoins directement Nacre. En campagne et en survie, utilise la carte des courants pour rejoindre le même secteur. Les rencontres sont suspendues pendant les combats.

- Échange un métal contre trois vivres ou trois bois, selon la cité. Le troc améliore l’affinité et partage le délai de trois relèves de la radio.
- À partir de trois points d’affinité ou avec un pacte, une cité de 24 habitants ou plus peut céder une tour et douze habitants. Il faut une place libre pour la tour. Chaque cité peut intégrer un seul quartier et poursuit sa route avec ses autres habitants.
- En cas de météo dangereuse ou de réserves basses, accueille jusqu’à six rescapés par relève dans tes couchettes libres. Douze personnes au moins restent dans la cité de départ.

Les sauvegardes antérieures conservent leurs cités et leurs stocks. Leur cap initial est choisi au premier déplacement.

[Carte mobile](atlas120.webp) · [Rencontre sur bureau](meeting120.webp)

## Flottaison 11.4 · Les jardins de verre

Dans le [bac à sable](index.html#libre), ouvre **Menu → Plongée**. Un bathyscaphe est prêté pendant la plongée. En campagne et en survie, garde un bathyscaphe disponible pour exploiter les sites. Touche le fond pour piloter ou choisis une destination. Avec la réduction des animations, le déplacement est immédiat.

- **Ruines** et **Épave** se visitent à partir de 1,9 m. Les cargaisons réservées par des missions restent indisponibles.
- **Récif** demande au moins 2,5 m. Depuis la profondeur initiale, touche trois fois **Descendre**. Étudier préserve la colonie et apporte six points de savoir. Miner donne quatre pièces, consomme les cristaux et disperse la plupart des méduses. Il faut quatre places libres dans le stock de pièces.

Chaque secteur conserve le choix effectué, y compris au rechargement. Les sauvegardes antérieures commencent avec des récifs intacts. Le pilotage assisté suit une ligne droite sans collision avec le relief. La scène sous-marine est chargée à la première plongée, puis réutilisée.

[Mobile](reef114m.webp) · [Bureau](reef114.webp)

## Flottaison 11.3 · Marché du quai

Dans le [bac à sable](index.html#libre), ouvre **Cité → Marché du quai** ou **Marché de nuit**. Le marché s’installe sur un quai relié, en état et dégagé vers le large. Il privilégie un quai en service. Jusqu’à six membres du quart tiennent les postes de vente et de manutention. La navette rejoint le portique, le treuil dépose la caisse et repart à vide. Dans **Flotte**, la consigne « À quai » suspend le trajet de ce bateau. Le cycle visuel ne produit aucune ressource supplémentaire.

Sous 40 % de moral, les équipes manifestent. Dans **Cité**, partager deux vivres rend six points de moral, dans la limite de 100 %. Cette action est disponible une fois par relève, même après rechargement. Les anciennes sauvegardes sans repas enregistré restent compatibles.

[Marché sur mobile](market113m.webp) · [Repas de nuit sur bureau](market113.webp) · [Manifestation](demo113.webp)

## Flottaison 11.2 · Ruptures en chaîne

Dans le [bac à sable](index.html#libre), ouvre **Haute mer → Vagues → Simuler 28 m**. La carte montre la liaison la plus sollicitée en pourcentage de sa résistance. Les traits rouges annoncent les premières ruptures, les orange les ruptures suivantes, les flèches blanches le sens des débris. Modifie la direction dans le bassin d’essai, puis compare les prévisions. Le bouton **28 m** lance la vague. La destruction reste facultative.

Une amarre qui cède reporte une partie de sa charge sur les voisines. Un débris peut frapper la première coque rencontrée et augmenter la tension de ses attaches. Un renfort, un mur ou une porte fermée absorbe le choc du débris. Les dégâts sont calculés dès le lancement sur des empreintes circulaires, puis animés au passage de la crête. Les débris ne rebondissent pas. La réduction des animations conserve le plan et fige la vague sans animer les fragments.

[Prévision mobile](prevision112.webp) · [Impact sur bureau](impact112.webp)

## Flottaison 11.1 · Coursives

Dans le [bac à sable](index.html#libre), ouvre **Menu → Coursives**. Les flèches passent d’une façade à l’autre. Glisse pour tourner autour du logement et pince pour zoomer. Les coursives s’ajoutent sur les faces disponibles des quais et des quartiers habités en laissant libres les directions des passerelles. Le menu désactive la visite si aucune façade ne convient.

Sur les montants à côté de la cabine, le témoin jaune indique que le réseau peut alimenter l’ascenseur. Le bleu indique qu’il reste de l’eau. Le rouge signale une coupure. Un ponton isolé, inondé, en feu ou très endommagé perd ses deux services. La cabine reste en bas lorsque l’électricité manque. Ces indicateurs lisent la simulation existante et ne consomment aucune ressource supplémentaire.

[Portrait](coursives-mobile.webp) · [Bureau](coursives.webp) · [Scène Blender](../../models/flottaison/Coursives.blend)

Les trois variantes ont chacune un maillage fixe et une cabine mobile. Les clones partagent leurs géométries. Pour les grandes villes, les vues générales utilisent aussi les annexes simplifiées. Le réglage de réduction des animations fige la cabine.

Pour reconstruire la scène et le catalogue depuis la racine du dépôt avec Blender 4.3.2, utilise la commande suivante.

```sh
blender -b --factory-startup --python-exit-code 1 -P models/flottaison/shipyard.py -- /tmp/Quais.blend --galleries
```

## Flottaison 11.0 · La ville à hauteur de quai

Dans **Bâtir → Rivage**, les sites proposés privilégient deux points d’ancrage proches. Les maisons annexes s’étagent autour des bâtiments habités selon la densité et l’âge du quartier. Les axes des passerelles restent libres.

**Menu → Promenade** ouvre une vue en perspective. Glisse pour regarder autour de toi. Les flèches changent de passerelle. La visite part du phare et suit les liaisons intactes, avec une transition directe entre les tronçons. En mouvement réduit, elle attend ta commande. Retour ramène à la carte.

## Flottaison 10.0 · À la dérive

Une rupture peut isoler tout un quartier. Depuis sa fiche, le remorquage rétablit une chaîne d’amarres jusqu’au phare pour deux carburants. Reconstruis d’abord les pontons coulés. À la troisième relève, les foyers isolés sont évacués et les pontons commencent à se dégrader. Dans **Familles**, le code des secours permet d’anticiper les évacuations ou d’envoyer automatiquement un remorqueur par relève.

# Flottaison 8.0 · Après la vague

Le premier choc est résolu immédiatement. L’eau résiduelle franchit ensuite une liaison par relève. Une porte fermée isole le ponton. Les pompes raccordées retirent jusqu’à quatre unités, puis le ruissellement décroît. À trois unités, les logements sont évacués et les dégâts augmentent. Écope avec une pièce depuis la fiche du ponton. Les marques de réparation et le compteur des impacts restent après reconstruction. Le monorail transfère des vivres entre quartiers matures dès que l’écart de stocks atteint deux unités.

# Flottaison 7.0 · La colère des océans

[Campagne](index.html#campagne) · [Survie](index.html#survie) · [Bac à sable](index.html#libre) · [Le premier grain](grain.html)

## Déclencher une vague

Dans le [bac à sable](index.html#libre), choisis **Haute mer → Vagues**. Sélectionne une direction de propagation et une hauteur de 4 à 28 m. Les essais sont sans dégâts par défaut. Activer la destruction modifie durablement la sauvegarde, comme les autres actions du jeu. Avant un essai destructeur, **Menu → Créer une copie** permet de conserver la ville intacte. La préférence de dégâts reste enregistrée dans ce mode.

Dans la fiche du ponton, **Protection** permet de monter une digue articulée, un mur, une porte, un ballast, une pompe ou une bouée. Un équipement par ponton. Le bouton de rotation oriente le bâtiment et son équipement par quarts de tour. Le front qui se déplace vers l’est vient de l’ouest. **Haute mer → Cartes → Protection** indique la fraction dissipée pour chaque ponton. Les axes du plan restent fixes quand on fait tourner la caméra.

En survie et en campagne, surveille l’alerte six relèves avant le premier impact, douze avec une bouée reliée. Le port peut pivoter de 45° par unité de carburant. Ferme les portes, évacue les maisons exposées et répartis les stocks. Les courants de marée peuvent déporter la ville. Les charpentiers, pompes et pièces de réparation limitent les dégâts. Après un naufrage, libère de la capacité en cale pour récupérer le métal des débris.

| Front | Hauteurs par relève |
| --- | --- |
| La Houle noire | 7 puis 10 m |
| Les Trois Sœurs | 10, 15 et 12 m |
| L’Œil du Léviathan | 13 et 9 m, deux relèves calmes, puis 14 et 16 m |
| Le Mur | 26 m |

Les événements suivants dépendent de la graine, avec des vagues scélérates possibles. La campagne des tempêtes se superpose aux décisions des dernières cités.

Le jeu évalue la protection sur sept rayons par ponton. Les ouvertures, l’orientation et l’état des défenses modulent les efforts transmis en aval. Les dégâts sont calculés par relève indépendamment de la fréquence d’affichage. La vague 3D traverse la scène en temps accéléré (×2,5). Le mode mouvements réduits montre un instant fixe sans éclair. Les valeurs sont calibrées pour le jeu.

## Faire grandir les quartiers

**Bâtir** propose des emplacements alignés, en arc, en grappe ou en couronne. Les trois derniers conservent la pose libre. Les quartiers gagnent en densité à mesure que les pontons vieillissent, que les voisins se rapprochent et que les services arrivent. Les annexes, marchés, ascenseurs et rails apparaissent sur les modules existants. Les marchés peuvent redistribuer des vivres tous les quatre tours. Tous les 48 tours, les familles logées peuvent accueillir une relève d’apprentis si le moral, la santé et les provisions le permettent.

**Haute mer → Cartes** présente huit lectures de la ville. **Histoire** rejoue le plan de la fondation et des 63 dernières relèves. Les anciennes sauvegardes commencent leur historique à la migration. Les marchés et les transferts agissent sur les stocks. Les animations du monorail et des ascenseurs illustrent l’activité locale.

## Piloter la cité

**Cité → Port** regroupe la stabilité, le choix du style et la fabrication de pièces. La vue **Coupe** dans la fiche d’un ponton montre l’un des cinq intérieurs. Les autres bâtiments sont masqués le temps de l’inspection. On peut tourner la caméra et zoomer.

- Les charges, l’inondation, l’orientation et la forme des flotteurs modifient le tirant d’eau et la gîte. Une faible hauteur au-dessus de l’eau indique un risque. Déplace la cargaison avant une tempête. La rupture des amarres est calculée à chaque relève. Les oscillations et le remorquage à l’écran sont une représentation de ce calcul.
- Un atelier actif à la fonderie transforme un métal et deux unités de courant en une pièce après les besoins essentiels. Une pièce colmate une voie d’eau et retire six dégâts. Elle ne renfloue pas un ponton coulé.
- **Familles** classe les foyers sans abri puis les besoins urgents. Évacuer un logement le retire des places disponibles et protège des blessures locales. Il faut le réintégrer une fois le feu éteint et la coque sèche.
- **Haute mer → Diplomatie** affiche quatre cités indépendantes. Elles se déplacent, produisent et consomment des ressources. La radio permet d’offrir deux bois, de prélever des stocks contre un point de relation ou de signer un pacte. Chaque cité répond toutes les trois relèves. Leurs positions sont indiquées par ◆ sur la carte.
- **Haute mer → Port** permet d’explorer une fois par secteur une station, un quartier ou une plateforme engloutie. En plongée, approche du cercle turquoise puis descends à deux mètres. Le bouton **Explorer** remplace alors **Extraire**. La caisse de l’épave reste une cible distincte.
- En campagne, le **Port** reçoit trois décisions supplémentaires à partir des relèves 3, 8 et 13. Elles influencent les relations, le carburant et l’alimentation électrique de la cité. Les cinq chapitres et le dénouement du conseil maritime restent accessibles.

## Réunir les pontons

Sélectionne le phare, puis **Souder** face au ponton voisin. Deux pontons raccordés, secs et alignés à une largeur de distance partagent alors un tablier et suivent ensemble la houle. La soudure coûte un métal hors bac à sable. Utilise **Dessouder** pour retrouver la passerelle avant de déplacer le ponton. Les liaisons obliques restent souples.

## Haute mer

- **Archipel** permet de fonder jusqu’à douze colonies sur les 144 secteurs des quatre bassins. Les anciens ports conservent leurs coordonnées. Choisis une production, puis envoie un remorqueur récupérer la cargaison. Les trajets se calculent en relèves et les bateaux visibles près de la ville illustrent les départs et les retours.
- **Santé** indique le froid dans les logements et la contamination. Le chauffage consomme du carburant. Répare les fuites et raccorde le dessalement.
- **Défense** permet de viser un groupe de vedettes et de changer de tactique avant la relève. La ville cesse de dériver pendant le combat. Les batteries augmentent la puissance de feu.
- **Plongée** permet de piloter au toucher au-dessus de l’épave. Descends près de la caisse avec un bathyscaphe disponible pour la récupérer.

## Une ville sur l’eau

Dans **Bâtir**, choisis une coque ronde, rectangulaire ou hexagonale. Les cercles verts gardent la construction rapide. Avec **Pose libre**, touche directement l’eau pour poser un ponton ou déplacer un bâtiment depuis sa fiche. Il faut laisser au moins une largeur entre les centres et trouver un voisin relié au phare à 2,45 largeurs au plus. Une longue passerelle subit davantage de tension. La ville étendue tient dans une zone de 13 largeurs de côté et accepte 81 pontons.

**Atelier → Surélever** ajoute une galerie puis un équipement supérieur. Chaque niveau offre trois tonnes supplémentaires. Les logements accueillent six personnes de plus par étage. Les serres, les éoliennes et le dessalement gagnent en production. La fonderie convertit deux bois en un métal avec une éolienne raccordée. Les canalisations suivent les passerelles, leur couleur indique la continuité du réseau. Les flux sont calculés par relève.

La digue protège son voisinage des fortes vagues. À huit dégâts, une coque peut prendre l’eau. Pompe avant le quatrième stade, sinon les amarres cèdent et le stock est perdu. Le registre de bord reste accessible pour renflouer ou reconstruire sur l’épave, puis relier à nouveau les passerelles. Le sabordage volontaire permet d’isoler un incendie. Le phare ne coule pas.

## Haute mer

- Construis une station de plongée, ouvre **Haute mer** et lance un bathyscaphe. Dans ses ordres, sélectionne le secteur actuel. Les gisements épuisés le restent au retour. **Plongée** permet aussi de regarder le fond sans déclencher de mission.
- Les remorqueurs relient deux secteurs déjà visités. Active la rotation pour répéter un voyage. Les escorteurs d’un port militaire patrouillent, sécurisent les eaux et protègent la cité des abordages lorsqu’ils sont en attente.
- Les pactes réduisent les dépenses de carburant. Après la fusion, la campagne propose le droit d’asile, la garde maritime ou les archives ouvertes. La constitution choisie fixe la condition de victoire.
- **Prévisions** simule jusqu’à douze relèves sur une copie de la partie. Le calcul s’arrête au premier choix du joueur. Sur le Lab, un Worker effectue ce calcul. La version autonome peut utiliser le même calcul dans la page.

Dans **Cité → Habitants**, suis un membre du quart entre son logement et son travail. Sa famille, ses besoins et ses blessures figurent dans le registre. Les parcours 3D suivent les passerelles accessibles et contournent les bâtiments. Le menu propose un diorama, une vue nocturne et une plongée, ainsi que les profils graphiques, les FPS et une copie de sauvegarde compressée par mode. La profondeur de champ et le miroir dynamique nécessitent un niveau de détail élevé.

## Réunir les cités

En campagne, touche le titre du chapitre pour lire l’objectif. La première relève peut alimenter le dessalement grâce au phare. Construis un quai supplémentaire pour alterner bois et métal pendant que le premier pêche. Chaque chapitre accompli donne trois points de savoir et huit de moral. Après la fusion, le Conseil maritime te propose trois constitutions et trois fins possibles. La partie continue après le dénouement.

- **Cité → Réseaux** détaille la production. Après le dessalement, les serres prélèvent de l’eau et les raffineries consomment du bois. Seuls les pontons raccordés au phare, hors incendie et sous huit dégâts produisent. **Habitants** affiche la couchette, le métier, les besoins et le repos de chaque personne.
- **Cap → Carte des courants** propose un parcours gratuit. Avec un propulseur, réserver un autre secteur adjacent coûte deux carburants à l’arrivée. En bac à sable, touche une case pour la rejoindre immédiatement. Le signal de rencontre reste disponible tant que tu es dans le secteur. Deux points de confiance et un emplacement libre permettent de fusionner avec la Vigie ou l’Union.
- Touche un ponton puis **Atelier** pour changer son orientation ou sa couleur. **Déplacer** conserve le stock et les améliorations. Préserve un chemin vers le phare pour les autres pontons.
- **Expédition** détache un ponton pour trois relèves. Pour envoyer un quartier entier, détache d’abord les amarres vers le phare. Les emplacements restent réservés. Une seule expédition peut partir à la fois. Tu peux rappeler le groupe depuis **Flotte** avant son retour, sans récolte.
- La glace aggrave les collisions. Les ouragans endommagent les coques et une raffinerie exposée peut prendre feu. Interviens depuis le registre avant que les flammes ne franchissent les passerelles.

Les sauvegardes 1.0 à 5.0 gardent leurs clés et sont enrichies au chargement. La campagne utilise un troisième emplacement. Le menu permet d’afficher le compteur de performances, également accessible par `?perf`. Les shaders, le réglage de la résolution et l’export Blender s’appuient sur les bibliothèques du Lab dans `labs/shared` et `models/shared`.

## Tenir le cap

La survie commence avec le phare, un quai et douze places supplémentaires dans les maisons. Le bouton Relève avance d’un quart. ▶ automatise les relèves toutes les huit secondes. L’ouverture d’un panneau, une décision et la mise en arrière-plan arrêtent cette lecture.

1. Dans **Bâtir**, choisis une installation puis un cercle vert. Les voisins sont reliés automatiquement. Jusqu’à 49 pontons occupent une grille de sept par sept. Construire un second quai permet de récupérer du bois sans interrompre la pêche.
2. **Flotte** affecte les navettes à la récupération, au sauvetage et à l’exploration. Les marins opèrent les quais reliés dans leur ordre de construction. Les chantiers utilisent les réserves connectées au phare. Une unité de métal pèse deux tonnes.
3. **Cité** affecte les équipes de six habitants, fixe la politique de bord et affiche la santé et les besoins en vivres. Les personnes malades ne travaillent plus. Si le moral tombe à zéro ou si tous les habitants sont malades, la partie se termine.
4. **Études** permet notamment de débloquer les turbines. Construis un propulseur puis règle la vitesse et la prochaine manœuvre dans **Cap**. Le courant traverse 36 secteurs de douze milles répartis entre six régions qui se succèdent indéfiniment. Le losange représente un obstacle. Les collisions sont calculées par couloir et par relève.
5. Les stocks en haut de la vue ouvrent le registre. Touche un bâtiment pour gérer les transferts, consolider les caissons, détacher ou rétablir les liaisons et démonter. Une rupture isole les stocks sans les détruire. Un charpentier peut réparer sans bois si le stock est inaccessible.

La gîte et le tangage suivent la surface animée. La tension de jeu est évaluée à chaque relève selon la charge, les dégâts et la tempête. Les silhouettes de navettes et de passants illustrent les affectations. Leurs déplacements ne commandent pas la durée des relèves.

Le menu permet de changer de mode et de reprendre une sauvegarde locale. Le bac à sable dispose de toutes les recherches, de constructions gratuites, du choix de région et de besoins vitaux suspendus. Aucun compte n’est nécessaire. Les trois parties sont enregistrées séparément dans le navigateur. Une carte plane de secours est prévue si WebGL est indisponible.

## Développement

Servir la racine du Lab en HTTP. Le jeu utilise Three.js fourni dans le Lab. Pour régénérer les modèles depuis la racine avec Blender 4.3 et vérifier les mécaniques, utiliser les commandes suivantes.

```sh
blender -b --factory-startup -P models/flottaison/shipyard.py -- /tmp/Flottaison.blend
node --test tests/large.test.mjs models/flottaison/shipyard.test.mjs tests/flottaison.test.mjs tests/archipel.test.mjs tests/houle.test.mjs tests/shared.test.mjs labs/flottaison/flot.test.mjs
```

## Initiation · Le premier grain

La traversée dure dix relèves. À chaque départ, choisis le ponton de livraison et la ressource. La ligne de prévision indique la masse reçue et les trois marges après déchargement, dans l’ordre bâbord, phare, tribord. Chaque rotation consomme un vivre, sauf les repas assurés par la cantine. Les transferts et travaux sont gratuits en temps.

Un renfort coûte deux bois et un métal, pris dans le stock commun en priorité sur le ponton sélectionné. Il faut trois renforts pour gagner. Le bouton Équiper permet ensuite une installation définitive gratuite par ponton. Le caisson ajoute deux points de marge locale, la cantine économise un repas toutes les trois relèves et la grue collecte une unité de bois ou de métal supplémentaire. Une seule cantine dessert les trois quartiers.

La houle qui compte pour la survie est celle annoncée pour le départ. La marge peut donc devenir négative au début de la relève suivante. Transfère du stock avant de repartir. Les crêtes individuelles de la mer animée ne déclenchent pas de naufrage.

En 3D, toucher un ponton le sélectionne. Glisser pour tourner et incliner, pincer ou utiliser la molette pour zoomer sur la sélection. Le bouton ◎ rétablit la vue d’ensemble. En absence de WebGL, le rendu 2D conserve les commandes de gestion. Une partie reste en mémoire jusqu’au rechargement de la page.

Tests de logique et de houle avec `node flot.test.mjs`.
