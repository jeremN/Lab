# Havres 11.4 · Passe des brumes

[Prendre la mer](index.html?brume#large) · [Aperçu](brumes.webp)

Dans le journal de bord, ouvrir **Lumière et performances**, puis choisir **Passe des brumes** dans le réglage de l’heure. Le lien direct remplace temporairement la lumière choisie sans modifier la préférence enregistrée. Choisir **Cycle** pour retrouver la course du soleil.

En WebGL, des aiguilles de basalte apparaissent sur la terre ferme. Les nappes de brume et le reflet de lune suivent le vent et les vagues. Le mode Économie coupe les nappes animées. Le relief navigable, les tempêtes et les sauvegardes restent inchangés.

# Havres 11.3 · Manœuvres

En bataille, « Écran circulaire » répartit les escortes autour du navire amiral. Une deuxième couronne se forme à partir de neuf escortes. Chaque bâtiment conserve le tir libre.

Choisis 6, 12 ou 18 bâtiments par camp, l’amiral et la voilure dans Manœuvres avant de lancer une bataille immédiate. La campagne conserve ses effectifs et ses prises. [Jouer à 18 contre 18](index.html?ships=18&admiral=2&cloth=1#escadre).

## Havres 11.1 · Comptoirs

Dans Ma flotte, bâtissez un arsenal pour accélérer les départs, une halle pour les recettes ou une batterie pour protéger les abords. La spécialisation coûte huit écus puis cinq par changement. Un blocus empêche les travaux.

## Havres 11.0 · République marchande

Dans **Grand Large → Mon port → Compagnie maritime → Ma flotte**, achetez un navire, recrutez un capitaine et reliez deux ports des Indiennes. Alma accélère les rotations, Idris augmente les recettes et Maëlle protège les cargaisons. Vous pouvez escorter le navire vous-même ou payer 6 écus pour une escorte. Une nouvelle destination prend effet à la prochaine escale.

## Havres 10.1 · Compagnie maritime

Dans **Grand Large → Mon port → Compagnie maritime**, financez une des deux lignes des Indiennes pour 8 écus. Chaque escale rapporte 4 à 6 écus selon les stocks. Un blocus ou une rupture d’approvisionnement suspend le paiement. Le marchand reprend sa traversée au rechargement.

Le chantier côtier propose huit orientations pour les pontons. Les tirs d’assaut à moins de 13 m et la pression d’un blocus à moins de 70 m peuvent endommager les ouvrages. Au troisième impact, le bâtiment cesse de fonctionner. Réparez-le depuis la compagnie pour un écu par impact.

# Havres 10.0 · Les approches du port

Dans [le Grand Large](index.html#large), ouvre **Batailles** et choisis un port rival. La flèche blanche montre ta position de départ. Tu peux entrer dans l’axe, par bâbord ou par tribord. Si tu es déjà à moins de 190 m du quai en eau suffisamment profonde, tu conserves ta position et ton cap.

La carte utilise le relief et la marée actuels. Les secteurs rouges indiquent les tirs possibles des batteries, avec une teinte plus vive là où leurs tirs se croisent. B indique une bombarde, C un canon et R une couleuvrine rapide. En mer, un anneau rouge signale une batterie qui peut t’atteindre. Il clignote quand elle est prête à tirer. Le turquoise signale un canon neutralisé.

Pour prendre le port, élimine ou capture les six navires puis approche à 85 m avec un passage dégagé vers le quai. Tu peux détruire les batteries ou les faire taire 14 secondes avec les **Chaînes**. Choisis **Cessez le feu** pour suspendre les tirs alliés et automatiques tout en gardant la main sur tes salves. Dès que toutes les batteries sont neutralisées pour au moins sept secondes, touche **Débarquer**. Les dégâts infligés déterminent les réparations après la conquête.

[Mobile · préparation](plan100.webp) · [Bureau · débarquement à Sirocco](rade100.webp)

## Havres 9.4 · Le Courrier du Bastion

Dans [le Grand Large](index.html#large), ouvre **Carte → Secourir le Courrier**. Suis le compas vers le cercle doré au sud de Sentinelle. À moins de 37 m, touche **Aborder le Courrier**. Après une première manœuvre réussie, tu peux détacher deux marins pour libérer les captifs. En cas de repli, tu peux revenir à bord.

Après la victoire, reste à moins de 72 m du Courrier. Le convoi attend pendant les combats ou si tu t’éloignes. L’itinéraire passe par le chenal ouest. La prime unique au Bastion est de 24 écus, ou 32 avec les captifs. Les deux unités de fret livrées rejoignent le stock du port dans la limite de sa capacité. Tu peux reprendre la traversée après rechargement. **Quitter le suivi** libère le compas et garde la mission en cours.

[Mobile · pont du Courrier](pont94.webp) · [Bureau · escorte](convoi94.webp)

## Havres 9.3 · Bordées et ricochets

En [escadre](index.html#escadre), présente ton flanc et tire des **Boulets**. La salve lance deux à quatre projectiles décalés de 55 ms. Chacun inflige un point si la cible est encore sur sa trajectoire à l’arrivée. En campagne, les pièces de proue et de poupe tirent depuis leur extrémité du pont.

Pour toucher deux ennemis dans la même file, choisis **Ricochet** et vise le premier à 30–118 m. Le boulet rase la surface et rebondit deux fois. Il peut atteindre deux coques ennemies sur 1,65 fois la distance visée. La première perd deux points et la seconde un. Un haut-fond interrompt la course. Les alliés sont épargnés et les ouvrages terrestres restent réservés aux autres munitions.

[Mobile · tir rasant](ricochet93.webp) · [Bureau · pleine bordée](bordee93.webp)

## Havres 9.2 · Gréement destructible

En [escadre](index.html#escadre), sélectionne **Chaînes** et touche **Salve**. Chaque impact sur un navire abat le mât intact le plus proche du point touché. Les bricks ennemis peuvent aussi tirer des chaînes. La perte d’un mât réduit la vitesse et la maniabilité jusqu’à la réparation. Même démâté, le navire conserve 22 % de sa vitesse de base après trois secondes. **Réparer** rétablit toute la mâture.

Ce système s’applique aussi aux combats en escadre devant les ports. Les duels du Grand Large conservent une jauge globale de gréement. Les mâts, hunes, vergues et souches du navire joueur sont générés avec `blender -b -t 2 -P models/havres/mature.py`. Les autres navires gardent un gréement simplifié.

[Mobile après impact](casse92.webp) · [Bureau après réparation](mature92.webp)

## Havres 9.1 · Aide au tir

En escadre, le bouton Salve indique les dégâts d’un boulet qui touche sa cible. Il passe au vert pour une pleine bordée. Le remplissage indique le rechargement. Les indications de portée et d’alignement tiennent compte de la côte en campagne.

# Coques du Grand Large

Les coques de navigation et de bataille viennent de `models/havres/chantier.py`. Depuis la racine, régénérer le fichier `borde.js` avec `blender -b -t 2 -P models/havres/chantier.py`. Le gréement, les équipements et les avaries sont animés en jeu.

# Havres 9.0 · Sabords

Dans le chantier, active ou retire chaque canon de la batterie latérale. Chaque pièce ajoute un tiers du bonus du flanc. Une pièce retirée augmente la vitesse de 1,8 %. Le tir automatique tient compte des sabords disponibles. Dans **Barre et tir**, active l’équipage autonome pour que tes recrues pompent l’eau et réparent en escadre. Les éclats de coque rebondissent sur la mer.

# Havres 8.0 · Amirauté

- **Mon port → Chantier naval**. Choisis une batterie latérale, de chasse ou de retraite. Les boulets infligent le double dans le bon secteur. Les pièces avant et arrière demandent 12 % de temps en plus pour recharger. Le tir automatique tient compte du secteur. Le blindage ajoute deux points de coque et augmente l’inertie. Un gréement haut donne de la vitesse et accentue la gîte. Les emplacements sont prédéfinis.
- **Équipage**. Les marins recrutés rejoignent leur poste lors des tirs et des réparations. Le gréement se déchire et les mâts s’inclinent sous les dégâts. L’abordage se joue par ordres successifs sur un pont 3D dédié. L’entraînement conserve son galion standard.
- **Ordres**. Déploie tes prises en file ou de front. En escadre, utilise la file ou le chevron pour rallier l’amiral.
- **Mon port → Guerre des routes** dans le Grand Large. Un pacte coûte huit écus pour trois minutes de navigation. Il suspend les attaques entre les signataires et supprime la surtaxe à l’achat. Changer de pavillon annule le pacte. À moins de 44 m d’un port extérieur allié hors blocus, six écus financent un atelier. Il produit un lot supplémentaire par cycle de 18 s, même si le port change de camp.


[Grand Large](index.html#large) · [Entraînement en escadre](index.html#escadre)

## Pilotage et rendu

Dans **Mon port → Barre et tir**, trois aides indépendantes sont désactivées au départ. En escadre, les réglages sont dans **Pause**.

- **Barre au pouce**. Glisse depuis un point libre pour orienter le navire. Relâche pour garder ton cap et ralentir. Un toucher bref conserve la navigation vers un point.
- **Visée assistée**. La salve anticipe la trajectoire observée du navire si le tir reste dégagé. En escadre, touche un adversaire pour le désigner.
- **Bordées automatiques**. Présente ton flanc pour tirer dès que les canons sont prêts. Désactive cette aide pour ménager une prise.

En 3D, les traces d’impact signalent la zone touchée. En escadre, les jauges indiquent l’état des coques endommagées. Les anciens liens ouvrent la même campagne. Sur les appareils sans WebGL 2, le jeu utilise automatiquement un affichage de secours.

## Le chantier et les combats

Dans **Chantier naval**, associe une proue, un plan de coque et un pont. Les affûts rapides réduisent le temps de base entre deux salves de 21 % au prix de 6 % de vitesse. Les fusiliers ajoutent deux marins à l’abordage. Chaque nouveau pont coûte cinq écus à débloquer, puis se réinstalle gratuitement hors combat.

Les boulets touchant la proue réduisent la vitesse, ceux à la poupe gênent les virages et les impacts sur les flancs ralentissent le rechargement. Les chaînes réduisent la voilure en escadre. Réparer en escadre résorbe les dégâts localisés. En duel, les dommages sont remis à zéro à la fin de la rencontre.

Affaiblis un navire, approche à 37 m et touche **Aborder**. En duel, maintiens le contact deux secondes. En escadre, réduis d’abord sa coque à la moitié. Sur le pont, réponds à la salve en te mettant à couvert, à la charge avec les mousquets et au repli en avançant. La mitraille réduit les défenseurs et les marins recrutés renforcent ton groupe. Une défaite sur le pont coûte deux points de coque en escadre ou entraîne le repli en duel. Les trois premières prises rejoignent la flotte, après victoire pour les sièges. L’entraînement ne modifie pas la campagne.

## Météo et conflits

- Dans le Grand Large, **Chantier naval → Provoquer un grain** permet de voir une vague scélérate. Réduis la toile et présente la proue pour limiter la gîte et éviter de perdre une caisse. Les tourbillons sont cerclés de bleu sur la carte. Pour sortir, garde de la vitesse et prends la tangente.
- Active **Équipages ennemis** pour lancer la guerre des routes. Un premier blocus peut se déclencher après 65 secondes de navigation. Consulte **Guerre des routes** dans Mon port. Le cercle rouge marque le port concerné. Les ventes, le réapprovisionnement et le fret marchand y sont interrompus. Les navires de commerce continuent vers les autres escales. Un marchand arrivé à un port extérieur allié hors blocus rapporte un écu.
- Neutralise l’intercepteur ou reste à moins de 100 m hors combat pour faire reculer le blocus. Les escortes actives accélèrent la défense, les batteries côtières alliées ralentissent l’offensive. Une défense de proximité réussie d’un allié vaut huit écus et deux points de renom. Si la pression atteint 100 %, le port change de pavillon et perd la moitié de son stock. Le conflit en cours est sauvegardé. Les sièges, la visite à terre et les menus suspendent sa progression.

# Havres 5.7 · À l’assaut du quai

Dans [Le Grand Large](index.html#large), navigue à moins de 190 m d’un port rival, en eau assez profonde. **Assaut** ouvre la fiche du port. **Engager la flotte** conserve ta position et ton cap. Depuis **Mon port → Campagne**, une cible lointaine reste accessible par déploiement direct. L’entrée en bataille et la reprise de la navigation se font dans la même scène.

Avec **Cible ↻**, vise les batteries ou les bâtiments du quai. Les incendiaires continuent de brûler après l’impact. La fumée dérive avec le vent. Épargner le dépôt, la capitainerie et l’arsenal réduit les travaux après la victoire.

Une fois les six navires et les batteries neutralisés, approche à 85 m du quai et touche **Débarquer**. La chaloupe transporte six soldats. Ils progressent automatiquement jusqu’à la capitainerie en sept secondes, traversée comprise. La prise du port est alors enregistrée.

Après la victoire, tu repars sur place avec ta cargaison. **Mon port → Campagne** indique l’avancement des réparations. Les chantiers démarrent les uns après les autres et progressent pendant la navigation. La retraite ramène au point de départ. Recharger la page pendant le combat relance l’engagement depuis le début.

# Havres 5.6 · Sous le feu des ports

Chaque bataille de campagne commence devant le quai choisi, sur la carte de ta partie et à la marée du départ. Le cap d’approche varie selon la rade. Les deux flottes cherchent des eaux assez profondes pour manœuvrer. Un îlot peut couper la ligne de tir dans les deux sens. Si **Salve** affiche **Masqué**, contourne l’obstacle.

Avant le départ, consulte les défenses du port. Sirocco possède une couleuvrine rapide de 88 m, Bastion deux bombardes de 143 m et Caldeira trois batteries différentes. Utilise **Cible ↻** puis **Tir concentré** pour désigner une tour à tes alliés. Les chaînes suspendent son tir pendant dix secondes. Le compteur ⚑ indique les batteries encore debout.

Pour conquérir le port, coule les six navires et détruis toutes les batteries. Au-delà de 290 m du quai, la flotte bat en retraite. Les duels du Grand Large utilisent aussi les positions et la portée des pièces de la garnison. L’entraînement conserve sa voie maritime.

# Havres 5.5 · La campagne des pavillons

Dans [Le Grand Large](index.html#large), ouvre **Mon port → Campagne · bataille d’escadres**, choisis un port rival, puis **Engager la flotte**. Le navire, les équipements, le pavillon et les prises en escorte viennent de ta partie. Les prises renforcent les navires alliés.

La victoire donne le contrôle du port, cinq points de renom et la prime affichée. La défaite ou la retraite coûte au plus cinq écus. Recharger en cours de bataille reprend l’engagement depuis son début. Le résultat est enregistré dès la fin du combat. [L’entraînement](index.html#escadre) reste indépendant.

# Havres 5.4 · La ligne de bataille

Dans **Mon port**, choisis [Bataille d’escadres](index.html#escadre). Le galion et cinq alliés affrontent six adversaires autonomes. Choisis le feu libre, le tir concentré ou la protection de l’amiral. **Cible ↻** change l’adversaire marqué en orange. Présente ton flanc pour doubler les dégâts des boulets. Les chaînes ralentissent, la mitraille retarde la riposte et les incendiaires brûlent la coque. **Pause** permet de reprendre, de rejouer ou de revenir au Grand Large.

La partie est indépendante de la campagne et ne modifie aucune sauvegarde. La perte du galion ou la sortie de la zone de combat met fin à la rencontre.

# Havres 5.3 · Gîte et bordées

Dans **Le Grand Large**, la gîte évolue selon le vent apparent, la voilure, le chargement et l’eau embarquée. La proue et la poupe peuvent toucher les hauts-fonds. Le tir des deux adversaires prend de 0,15 à 0,75 seconde pour atteindre le point visé. On peut esquiver en quittant ce point. Les tirs de soutien restent immédiats.

# Havres 5.2 · Équipements de proue

Dans **Mon port → Chantier naval**, choisis une proue puis installe le plan. L’éperon ajoute un dégât au choc et réduit la vitesse de 6 %. Le treuil double rembobine la chaîne 50 % plus vite et réduit la vitesse de 3 %. Les équipements modifient l’inertie, apparaissent sur la coque 3D et sont conservés dans la sauvegarde. Les anciennes parties démarrent avec l’étrave légère.

# Havres 5.1 · Le harpon

Dans [Le Grand Large](index.html#large), coche **Mon port → Équipages ennemis**. Pendant une rencontre, **Harpon** accroche le navire adverse à 78 m ou moins, avec une ligne de tir dégagée. Le treuil raccourcit la chaîne jusqu’à 23 m. La coque et la cargaison influencent la traction. Vire pendant la manœuvre puis **Larguer** pour conserver un instant ta dérive. La chaîne passe au rouge à 70 % et casse à 100 % ou si une terre coupe sa trajectoire.

- **Éperonnage** · Approche de face à plus de 18 m/s à moins de 25 m avec le harpon engagé. Tu perds de la vitesse au choc. Une coque plus lourde inflige deux dégâts.
- **Abordage** · Affaiblis le rival, puis garde-le à moins de 37 m pendant deux secondes après avoir touché **Aborder**.
- **Remorquage** · Hors combat, attends trois secondes après un naufrage. **Remorquer** accroche l’épave accessible la plus proche. La récupération reste automatique à moins de 19 m.

Les forces du treuil sont une approximation de jeu. La chaîne et la dérive sont temporaires. Le format des sauvegardes reste inchangé.

# Havres 5.0 · Le Grand Large

[Appareiller à Amarante](index.html#large) · [Aperçu](large.webp)

La carte de 3 456 × 1 344 comprend les dix anciens ports et trois nouvelles escales, avec des îles générées selon la graine. Deux navires t’escortent au départ. Pour un siège, active les équipages ennemis dans **Mon port** et approche un port rival à moins de 44 m. La garnison reçoit un appui côtier. Les combats restent facultatifs.

- **Navigation** · Touche brièvement la mer pour viser un point. Maintiens ou glisse pour barrer. Au relâchement, le navire garde son orientation et ralentit sous l’effet de son inertie et des courants.
- **Débarquer** fonctionne à moins de 70 m de la terre, hors combat. Touche le sol ou utilise les flèches. L’exploration de l’intérieur rapporte trois écus par île. Le trafic maritime reste en pause pendant la marche.
- **Mon port** permet d’acheter un lot d’étoffes puis de le revendre dans un autre port à moins de 35 m. Stock, pavillon, distance et renommée influencent le prix.
- Place un ponton et un entrepôt à moins de 48 m l’un de l’autre pour ouvrir un port franc. Livre tes étoffes au ponton. Une batterie côtière tire sur les rivaux à moins de 93 m.
- Le mode Économie coupe la brume. La houle et les grains continuent d’agir sur le navire.

La sauvegarde locale `havres-ocean-5` conserve le mouillage si tu quittes la partie à terre. Retrouve ta partie classique depuis **Mon port**.

## Havres 4.0 · La route de Corail

[Partir à Corail](./index.html#corail) · [Voir le siège et les cascades](./corail.webp) · [Reprendre sa partie](./index.html)

Corail et Mandragore portent à dix le nombre de ports sur une carte de 2 160 × 800 unités. La septième route marchande traverse les îles de l’est. Le départ à Corail utilise une sauvegarde séparée. Les deux ports sont aussi accessibles depuis **Carte → Grand large** dans la partie habituelle.

La navigation reste paisible par défaut. Pour prendre un port, active **Équipages ennemis** dans **Mon port**. Choisis une allégeance dans **Escadre et pavillons**, approche à moins de 44 mètres d’un port extérieur rival et défie sa garnison. Les couleurs de la carte indiquent qui contrôle les quais. Les victoires augmentent la réputation de ton pavillon et les primes.

Présente le flanc pour doubler les dégâts des boulets. Coupe le gréement avec les chaînes, incendie le pont ou utilise la mitraille pour faciliter l’abordage. Surveille les entrées d’eau. La pompe sert aussi à éteindre le feu. Les voiles se déchirent et la coque s’enfonce pendant le combat. Les trois premiers navires capturés peuvent t’escorter ou rester au mouillage. Les prises, les ordres et les conquêtes sont sauvegardés.

En WebGL, des marins parcourent les pontons, les oiseaux longent la côte et les poissons nagent sous la surface. Les cascades sont des effets visuels sans incidence sur les courants.

## 3.8 · Les feux du soir


Dans **Mon port → Lumière et performances**, laisse le cycle de huit minutes ou fixe l’heure à l’aube, à midi, au coucher du soleil ou la nuit. L’heure visuelle est indépendante de la marée. Les réglages graphiques et l’heure sont conservés dans le navigateur, y compris pour la partie d’essai.

[Voir le détroit au crépuscule et la nuit](./feux.webp)

Les navires suivent plusieurs trains de houle. En WebGL, des embruns s’élèvent à l’étrave selon la vitesse. Zoome pour voir les planches du pont, les poulies, les enfléchures et les gestes des marins recrutés. Les lanternes du bateau et des quais s’allument au crépuscule. La caméra plongeante montre le reflet des étoiles sur la mer.

Le profil **Auto** ajuste la résolution selon le temps de rendu. **Économie** limite la fréquence d’affichage, masque la brume et coupe les ombres dynamiques. **Équilibré**, **Élevé** et **Ultra** augmentent progressivement la résolution maximale. La vue Canvas de secours conserve le changement de luminosité et les règles de navigation.

## 3.5 · Les grains du large

[Prendre la mer](./index.html) · [Entrer dans le détroit en sloop](./index.html#passe) · [Voir le grain](./grain.webp)

Dans **Mon port → Chantier naval**, choisis une toile, un bois et un plan. Les couleurs sont gratuites. Chaque nouveau plan coûte six écus au premier montage puis reste disponible sur les trois gréements. Termine le combat et livre l’éventuel surplus avant de changer de cale.

| Plan | Effet |
|---|---|
| Coque doublée | Deux points de coque supplémentaires et 3,4 cm de tirant en plus |
| Flèche de course | Vitesse +15 % et un point de coque en moins |
| Cale agrandie | Deux caisses supplémentaires et vitesse −9 % |

Le réglage des vergues tient compte du vent apparent. À pleine voile les rafales augmentent la dérive et diminuent le rendement. Pour essayer les conditions tropicales, choisis **Provoquer un grain** pendant 45 secondes. La réduction des animations système désactive les éclairs. En WebGL, le fond réfracté est estimé depuis la carte des profondeurs et la pente des vaguelettes. Le rendu Canvas conserve les règles de navigation.

Avec **Équipages ennemis** activé, endommage un adversaire jusqu’à la moitié de sa coque puis approche à moins de 37 mètres. Touche **Aborder** et reste au contact deux secondes pour obtenir cinq écus de prime. Si tu le coules, rejoins son épave entre trois et quatre-vingt-dix secondes après le naufrage pour récupérer trois écus. Les dégâts réduisent la poussée pendant le combat. La coque est remise en état en fin de rencontre.

## 3.0 · La passe des Brumes

[Essayer le détroit en sloop](./index.html#passe) utilise une sauvegarde séparée. Vise le nord à marée montante. Le tirant augmente de 1,3 cm par caisse. En cas d’échouage, attends le flot ou touche **Dégager**. Le galion doit contourner les îles. La carte permet de guider le compas vers le chenal.

Les ports fortifiés de Sentinelle et Bastion accueillent un convoi de deux navires. Active les ennemis et escorte le courrier pendant seize secondes pour obtenir la prime à son arrivée. En WebGL, touche l’œil pour suivre le voilier sans les instruments. Touche-le à nouveau pour revenir.

[Prendre la mer](./index.html). Touche une destination, fais glisser le doigt pour corriger le cap ou utilise les flèches. L’indicateur doré désigne la caisse la plus proche puis le quai. Réduis la voile pour les manœuvres. Les vagues déplacent les cargaisons et la marée rend certains bancs franchissables.

Livre deux caisses pour agrandir le quai dans **Mon port**. Au niveau 2, la Crique achète chaque caisse cinq écus. La sauvegarde locale conserve le monde, le temps de mer, le bateau, les caisses, la cargaison, les bâtiments et les recrutements. Les anciennes parties conservent leurs écus, leur niveau de port et leur gréement.

Le voilier, les palmiers et les ports utilisent des blocs 3D en WebGL 2. Les boutons + et − règlent le zoom. Les appareils sans WebGL 2 gardent le rendu Canvas 2D. Une onde analytique locale réagit à la profondeur. Il reprend les idées de marée et de petits fonds d’Estran avec un modèle plus léger.

## 1.0 · Les Salines

Ouvre **Carte** pour repérer les quais blancs, le récif du lagon et le grain mobile. Les deux ports historiques restent fixes. La position des Salines, des îlots et du récif dépend du numéro de carte. Choisis un port pour orienter le compas et touche son nom à nouveau pour revenir au guidage automatique. La carte suspend le temps de mer.

La première visite de chaque port extérieur rapporte quatre écus. Construis le marais aux Salines et le fumoir aux Alizés. Approche les Salines à vide pour embarquer du sel. Chaque lot supplémentaire demande quinze secondes de navigation. Les Alizés achètent le sel brut deux écus ou le transforment en salaisons si tu as le fumoir. La Crique achète chaque salaison neuf écus, douze avec un comptoir.

Le barreur améliore la vitesse de rotation. Le gabier et la réduction de voile limitent la dérive lors des rafales.

## 0.5 · Trois gréements

Dans **Mon port**, sélectionne le sloop à un mât pour sa maniabilité, le brigantin à deux mâts pour sa polyvalence ou le galion à trois mâts pour sa grande cale. Le choix reste enregistré. Livre le surplus avant de passer à un navire plus petit.

La flèche indique la direction du vent et le pourcentage donne une estimation de la poussée. Désactive **Orientation automatique des voiles** pour utiliser le curseur en mer. Garde le vent de travers ou arrière. Une poussée minimale permet de manœuvrer au près. La houle additionne trois trains de vagues. Quatre points de la coque déterminent le roulis et le tangage. Le sillage persiste environ six secondes.

## 1.4 · Cabotage

La masse du bateau et du chargement modifie l’inertie. La dérive dépend du courant et de la direction du vent. La carte montre les deux lignes de cabotage et les navires marchands en vert.

Dans **Mon port → Chantier côtier**, sélectionne un ouvrage puis touche un emplacement libre près de la rive. Le ponton reçoit des caisses, un entrepôt à moins de 70 unités de la Crique ou des Salines rapporte un écu par arrivée marchande, le phare protège sur 55 unités. Le monde accepte 18 ouvrages.

**Équipages ennemis** est désactivé au départ. Le sloop poursuit les bateaux chargés, le brigantin coupe leur route, le galion surveille une zone étendue. Depuis la version 1.5, la défaite fait perdre au plus un lot et donne 32 secondes de répit. Les trois ports protègent dans un rayon de 40 unités.

## 1.5 · Le Grand large

La mer mesure maintenant 1 200 × 800 unités. Les îles et les sauvegardes de la version 1.4 restent dans le quart nord-ouest. Dans **Carte → Grand large**, sélectionne Opale, Sirocco ou Ébène pour orienter le compas. Ces ports achètent les caisses ordinaires pour 6, 7 ou 8 écus. Ils servent également de refuges.

Dans **Mon port**, active **Équipages ennemis** pour rencontrer neuf adversaires, même à vide. Le jeu ne présente qu’un duel à la fois. Les commandes Salve et Esquive sont également disponibles avec Espace et E. Le jeu affiche la prochaine riposte et indique quand le bonus de flanc est actif. Une île entre les deux bateaux, un port, un phare ou une distance suffisante mettent fin à la poursuite. Les victoires rapportent 6, 10 ou 14 écus selon le navire.

## 2.0 · Courrier des trois pavillons

Sous **Carte → Pavillons et courrier**, prends une dépêche aux Alizés, aux Salines ou à la Crique. Le compas indique le destinataire. Une livraison rapporte des écus et augmente le renom auprès du pavillon concerné. Les primes montent avec la réputation. Les livraisons ordinaires peuvent aussi bénéficier d’une prime de pénurie. Les montants indiqués sur la carte sont les prix de base.

Les trois pavillons commerciaux ajoutent trois lignes aux deux circuits côtiers. Les stocks fluctuent avec le temps et les arrivages, et les quais affichent les réserves. Les pavillons restent commerciaux. Les affrontements facultatifs gardent leur fonctionnement en duel. La houle augmente dans les grains. Les voiles réagissent au vent et la coque porte les marques du combat en cours. La résolution WebGL s’adapte à la cadence observée.
