# Émergence 31.0 · Quartiers habités

Depuis la [vue régionale](monde.html?continent&reprise&orbite), ouvrez **Habitat**. Le premier appui rapproche la caméra de la ville. Les suivants parcourent les différents types de résidences. **Cycle** permet d’observer les vitrages éclairés à la tombée du jour.

Les cours plantées, tours jumelles, terrasses, villas et tours en voile se répartissent selon la parcelle, la population et les ressources du quartier. Trois réhabilitations conservent la brique du centre historique. Les marchés, laboratoires et le forum complètent la bibliothèque. Les parcelles en chantier et les équipements publics commandés par le joueur gardent leur propre apparence.

La [scène Blender](../../models/emergence/Habitat31.blend) contient les onze familles et leurs variantes simplifiées, masquées à l’ouverture. Pour les régénérer, lancer `blender -b -P models/emergence/habitat31.py` depuis la racine du dépôt. Le navigateur charge les maillages visibles à la demande. Les variantes éloignées conservent les volumes principaux et omettent les petits éléments comme les stores ou garde-corps. La sauvegarde ne contient aucun maillage.

## Émergence 30.0 · Les districts industriels

Depuis le [globe](monde.html?continent&reprise&orbite), choisissez **Usines** pour rejoindre la raffinerie de la cité sélectionnée. Si la ville est trop petite ou aucune parcelle n’est libre, la caméra cadre le quartier. Après un premier lancement dans **Base**, alternez entre **Usines** et **Base 3D**. **Région** permet de reprendre de la hauteur. Pour parcourir une rue, ouvrez la caméra puis choisissez **Rue**.

Au deuxième vol du district (premier ravitaillement), le chantier orbital comprend une couronne et deux bras de service. Au troisième vol, la cabine monte vers le chantier. Ces extensions illustrent la progression des vols. Les coûts et les missions ne changent pas.

Les sept [maquettes Blender](../../models/emergence/Industrie30.blend) se chargent à proximité selon les parcelles. Les réservoirs et conduites représentent l’équipement du site. Les stocks de carburant sont suivis par cité. Les trains de fret empruntent la boucle des quartiers dotés d’un dépôt développé. Les grues portuaires, avions, voitures et piétons utilisent les circuits de la ville.

Pour régénérer les pièces depuis la racine du dépôt avec Blender 4.3, exécutez `blender -b -P models/emergence/industrie30.py`. Chaque fichier dans `usines/` contient des triangles compressés avec gzip. Chaque sommet porte trois coordonnées entières sur 16 bits, trois composantes de normale signées et trois canaux sRGB sur 8 bits. Les matériaux et le grain sont appliqués par `industrie.js`. Les maquettes simplifiées restent visibles pendant le chargement ou si la décompression est indisponible.

## Émergence 25.0 · Districts orbitaux

Depuis la région, les avenues et les étages supérieurs s’éclairent à la tombée du jour. Le pas de tir est entouré de réservoirs et de tours de service. Suivez la traînée du lanceur pour retrouver la station et ses panneaux solaires au-dessus de l’horizon.

Le [Lab](monde.html?continent&reprise&orbite) s’ouvre sur la région de la dernière station ou de la plus grande ville. **Base** ouvre le district, **Région** recadre le site et **Cycle** anime la lumière sans avancer les saisons. Le bouton **Surface** permet de descendre en ville, **Orbite** de retrouver la planète entière. Le cycle se met en pause au deuxième appui.

Dans **Base**, le premier vol coûte 12 sacs, lanceur fourni. La cité doit conserver une saison de vivres et ne pas avoir de déficit électrique. La station dessert sa cité pendant huit saisons. Choisissez énergie (+5) ou eau (+5) avant la saison suivante. Les relais de même type ne cumulent pas leurs bonus.

À quatre saisons de réserve ou moins, dépensez cinq sacs et un pétrole pour huit saisons supplémentaires. À zéro, le service est suspendu. Trois districts peuvent fonctionner indépendamment. **Revoir le vol** rejoue uniquement l’animation. La préférence de réduction des animations affiche directement le résultat.

Les mondes antérieurs conservent leurs relais et satellites. La durée du vol est illustrative, la mission démarre dès la validation et ses effets s’appliquent à la prochaine saison.

## Émergence 23.0 · Les relais du ciel

Sur le [globe](monde.html?continent&reprise&orbite), ouvrir **Détails → Orbite**. Choisir une cité ou conserver la plus peuplée, puis **Construire le relais**. Avancer les saisons. Le bouton ↗ de chaque relais cadre la liaison avec sa base.

Un chantier à la fois, trois relais au maximum. L’assemblage demande un solde électrique non négatif, huit unités d’acier puis deux de pétrole. La cité utilise au plus un acier local par saison et reçoit jusqu’à trois unités supplémentaires des partenaires commerciaux accessibles, en priorité par les meilleures routes. Chaque fournisseur conserve au moins deux aciers. Abandonner le chantier ne restitue pas les lots livrés.

Le relais solaire ajoute cinq unités d’énergie à sa cité et deux à ses voisines directement raccordées par le réseau électrique. **Observer l’eau** remplace cette production par une couverture permanente des mêmes villes (+5 d’eau, comme un survol). Les bonus du même type ne se cumulent pas. Les changements prennent effet à la saison suivante. Les anciens mondes démarrent sans chantier et conservent leurs satellites.

## Émergence 22.1 · De la surface à l’orbite

Sur le [globe](monde.html?continent&reprise&orbite), utiliser **Surface** puis **Orbite**. Depuis le Val la cible suggérée est la ville la plus peuplée. Détails permet de choisir une autre cité. La fiche de survol suit la population, les sacs et la couverture de la cité. Le graphe associe les archives démographiques et les mesures de la session sur vingt points au plus. Les engins rejoignent leur nouvelle position à chaque changement de saison. Le trajet respecte la réduction des animations et conserve le format des sauvegardes.

## Émergence 22.0 · Les gares du ciel

Dans la galerie des modèles, faire tourner le Belvédère, le Portique, la Raffinerie solaire ou la navette. Sur le globe, se rapprocher des villes de niveau technique 2 ou supérieur. Les usines modernes deviennent des raffineries et les nouvelles gares occupent des parcelles de monument ou de campus. Deux terminaux suffisent pour ouvrir une navette visuelle, avec une liaison au maximum sur petit écran et deux sur bureau.

Les trajets ne modifient ni la production ni la sauvegarde. [Scène Blender](../../models/emergence/Aerogares.blend) · [Générateur du catalogue](../../models/emergence/aerogares.py)

## Émergence 21.0 · Mégastructures

Dans **Détails → Territoires**, sélectionne une cité habitée et choisis son ouvrage avant de poser les fondations. La place centrale accueille un seul ouvrage permanent. Elle doit rester libre si tu veux y accueillir un ascenseur orbital.

- Les **Jardins en spirale** ajoutent jusqu’à huit sacs par saison, selon la place en réserve.
- La **Tour des vents** retire douze points de pollution sur place et six sur la case sous le vent avant le bilan agricole. Les émissions des machines peuvent ensuite faire remonter l’indice.

Les fondations coûtent trois aciers. Les deux étapes suivantes prélèvent chacune trois aciers au début des travaux régionaux, à raison d’une étape par saison. Le chantier attend en cas de pénurie et reprend automatiquement. Tu peux aussi le suspendre manuellement. Un incendie interrompt la construction et le fonctionnement. Les effets commencent dès la dernière étape.

**Visiter** cadre l’ouvrage en cours de construction sur le globe 3D. **Atelier** permet de faire tourner les modèles terminés. Les anciennes sauvegardes gardent leurs villes sans lancer de chantier.

[Jardins sur ordinateur](spirale210.webp) · [Tour sur mobile](vents210.webp) · [Source Blender](../../models/emergence/grands.py)

# Émergence 20.4 · La qualité de l’air

Sur le globe, choisis une cité habitée dans **Détails → Territoires**. Le graphique indique l’indice local de pollution sur les huit dernières saisons, de gauche à droite. Le trait marque le seuil de 30 sur 100. **Carte des fumées** montre le panache et **Pic** rejoint la cité habitée la plus exposée.

Trois saisons consécutives à 30 ou plus font perdre un sac de céréales par saison sur le bonus de la récolte mécanisée. La pénalité cesse dès que l’indice repasse sous 30. Les stocks du silo et les cultures marines sont épargnés.

Le premier filtre coûte 3 aciers et divise par deux les émissions des centrales et des aciéries. Le second coûte 6 aciers supplémentaires et porte la réduction totale à 75 %, avec arrondi à l’unité. L’effet commence la saison suivante. Les filtres restent installés. Les fumées déjà présentes, le vent et les machines agricoles influencent encore la mesure locale. Le programme régional **Dépolluer** agit directement sur l’indice et la forêt.

Les anciennes parties commencent sans filtres et sans historique. L’indice est une valeur de jeu, sans équivalence sanitaire réelle.

[Carte sur ordinateur](airbureau204.webp) · [Filtres sur mobile](airmobile204.webp)

# Émergence 20.3 · Du globe à la rue

Sur le globe 3D, choisis une ville dans **Détails → Réseaux**, puis touche **Rue**. Vérifie le nom affiché sur le bouton, car certaines villes n’ont pas encore de rue accessible.

La caméra s’aligne sur l’avenue, survole les toits puis rejoint la chaussée. Déplace le curseur pour arrêter la visite à la hauteur voulue ou revenir au cadrage initial. Pendant la descente, tu peux aussi glisser vers le haut pour descendre, vers le bas pour remonter, ou utiliser la molette. Touche le nom de la rue en haut pour relancer le trajet. Au sol, choisis **Libre** pour marcher ou **Circuit** pour revenir au parcours. **Sortir** rétablit la vue du globe.

Avec la réduction des animations, la visite démarre en pause au niveau de la rue. Le curseur reste disponible. Cette visite nécessite WebGL et ne change aucun champ des sauvegardes.

[Survol sur ordinateur](toits203.webp) · [Promenade sur mobile](pieton203.webp)

# Émergence 20.2 · Relais de fret

Dans **Détails → Réseaux**, sélectionne un convoi de pièces. Le trajet indique le tronçon en cours, le véhicule et la saison prévue d’arrivée chez le destinataire. Touche une étape pour recentrer le globe sur la cité. Le bouton de relais concerne la ville sélectionnée. La fermeture empêche les nouveaux transbordements sans bloquer les livraisons en cours ou les ventes directes.

Les ateliers servent d’abord leurs voisins. Une cité avec deux pièces ou moins peut ensuite recevoir une livraison via une autre ville. Les pénuries les plus anciennes passent en premier. Les embargos, les crises des relais, les capacités et les retards de chaque tronçon sont pris en compte. Le relais accepte un seul convoi indirect à la fois. Il est ouvert par défaut, y compris dans les sauvegardes antérieures.

Le destinataire paie à réception, dans la limite de ses fonds et de la capacité des caisses. Sur six crédits par pièce, un au maximum revient au relais. Les pièces ne rejoignent le stock que chez le destinataire final. Le trajet est fixé au départ sur deux liaisons terrestres au maximum. Le fret maritime et aérien conserve son fonctionnement antérieur.

[Relais sur ordinateur](relais202.webp) · [Convoi sur mobile](fret202.webp)

# Émergence 20.1 · Balcons solaires

Dans **Cinéma → Atelier**, sélectionne **Balcons solaires** en fin de liste. Les trois premières résidences entourent une cour en croissant. Les trois suivantes opposent deux ailes reliées par une galerie. Les panneaux photovoltaïques sont décoratifs.

Dans [les quartiers modernes](ilot201.webp), certaines parcelles accueillent ces résidences quand tu zoomes sur la ville. La rénovation les favorise sur les lots éligibles. Les traditions locales prioritaires, les commerces et les centres historiques gardent leurs propres façades. L’affectation dépend de la cité et de la parcelle, sans nouvelle donnée à enregistrer.

[Atelier mobile](balcons201.webp) · [Atelier bureau](cours201.webp)

Les composants sont produits depuis la racine avec `blender -b --factory-startup -P models/emergence/balcons.py`. Les six variantes partagent les mêmes modules avec trois niveaux de détail.

# Émergence 20.0 · Réseaux métropolitains

Sur le globe, les migrations climatiques peuvent emprunter deux routes terrestres avec une correspondance en ville. La couche des déplacements distingue les trajets et les personnes. Deux villes réunissant 70 habitants, chacune équipée d’un métro ou d’un tramway alimenté, gagnent huit places de transport par liaison terrestre de niveau deux ou trois, avec une limite de 24 places par ville.

# Émergence 17.0 · Parcelles

Dans Science, débloque un ouvrage. Dans Bâtir, choisis une cité puis ouvre Parcelle pour désigner un emplacement disponible. Sans sélection, la périphérie reste privilégiée. Les chiffres indiquent l’âge en saisons. Passé 96 saisons, les bâtiments hors centre historique peuvent être rénovés pour un acier. La sécheresse et les pannes thermiques pénalisent les récoltes. Les tracés commerciaux terrestres comparent plusieurs passages et privilégient les faibles dénivelés, en particulier sur le rail.

# Émergence 16.0 · Fondations

[Explorer le globe](monde.html?continent&reprise&orbite) · [Retrouver le Val](monde.html?continent&reprise)

## Fonder une cité

Le bouton maison **Bâtir** ouvre les chantiers. Choisis une terre sur le globe ou utilise **Repérer un terrain libre**. Le viseur vert indique une implantation possible. Un viseur orange signale une contrainte, détaillée dans le panneau. Le choix reste modifiable jusqu’à confirmation. Au clavier, place le focus sur le globe et déplace la sélection avec les flèches. Les recentrages animés respectent le réglage de réduction des animations de l’appareil.

Une fondation déplace huit habitants et vingt-quatre sacs depuis la cité viable la plus proche. Les caravanes réduisent ces quantités à six et dix-huit. La cité de départ garde au moins huit habitants et une saison de provisions. Un site doit être émergé, sous 2 176 m, à distance des autres villes et à portée de ravitaillement. Le monde accueille jusqu’à 120 cités. Le Val reste distinct.

## Financer et construire

**Détails → Science** donne accès à trois filières de trois niveaux. Le fonds débute avec trois crédits et en gagne un toutes les quatre saisons, plus un par académie active. Choisis une technique puis confirme son financement. Les essais agricoles locaux et les recherches des peuples continuent séparément.

| Ouvrage | Effet |
| --- | --- |
| Serres | 4, puis 8 et 12 sacs par saison. L’aquaponie rend aussi 6 unités d’eau. |
| Héliostats | 4, puis 8 et 12 unités solaires par saison. |
| Académies | Crédits de recherche, puis accès aux caravanes et à la préfabrication. |

Dans **Bâtir**, choisis une cité sur la carte ou dans la liste puis un ouvrage déverrouillé. Un chantier coûte huit sacs et deux unités d’acier, ou quatre et une après préfabrication. Chaque équipement est limité à un exemplaire par ville. Les trois bâtiments Blender sont placés automatiquement en périphérie du plan urbain, qui évolue avec la ville. La sélection manuelle se fait à l’échelle de la cité. Les effets économiques sont pris en compte à partir de la saison suivante.

La partie reste compatible avec les archives précédentes sans charte. Les implantations, crédits, techniques et ouvrages sont conservés dans le même emplacement de sauvegarde. Le test `tests/charter.test.mjs` vérifie les ressources et la reprise d’une archive. Le parcours tactile `tests/charter.py` vérifie une fondation, une construction et leur restitution après rechargement dans Chromium.

Le [relief adaptatif et les effets atmosphériques](TERRAIN.md) accompagnent les nouvelles couches Influence et Commerce, décrites dans la section diplomatie.

## Reconnaître les quartiers

Sur le globe, choisis une cité puis ouvre **Détails → Territoires**. Le rapport nomme la tradition du quartier ancien. **Détails → Réseaux → Rue** permet de voir les façades, les commerces et le passage des piétons au niveau de la chaussée.

| Civilisation | Signature du centre historique |
| --- | --- |
| Borée | Toitures en ardoise, lucarnes et cheminées |
| Ambre | Patios, bassins et tours à vent |
| Sélène | Verrières nervurées et jardins d’hiver |
| Nérée | Docks, halls éclairés par le toit et ateliers |
| Jade | Pavillons, toitures incurvées et jardins |
| Alizé | Galeries abritées et terrasses en toiture |

Les 48 nouveaux îlots Blender s’ajoutent aux 212 précédents. Dans une même cité, les quartiers récents dépendent aussi du littoral, de l’aridité, du relief et de l’activité commerciale. La largeur et la profondeur des îlots s’ajustent aux rues courbes. Les grands axes reçoivent des passages piétons et des feux de signalisation décoratifs. Des bancs, bornes et terrasses complètent les abords des commerces.

La pluie, la proximité marine et l’ancienneté de la simulation modulent la patine du mobilier et des cinq modèles détaillés du Lab. La qualité choisie règle le budget de chargement des modèles. Les biomes chauds disposent de palmiers et d’acacias en 3D. Les dunes et les récifs sont rendus par les matériaux du terrain et de la mer.

## Suivre les pièces de maintenance

Les ateliers transforment le surplus d’acier en pièces. Les convois relient un dépôt excédentaire à une cité en manque. Chaque chargement est déduit à l’expédition et crédité à l’arrivée, une à six saisons plus tard. Le rapport territorial affiche les stocks et les arrivées prévues. Des ruptures répétées peuvent entraîner une crise, des départs ou des investissements locaux. Les autres marchandises circulent toujours en une saison. La circulation et les piétons représentent les flux agrégés.

## Observer le globe

Le halo du crépuscule suit le point de tangence entre le regard et le globe. En approchant du sol, les nuages deviennent plus transparents au premier plan tout en restant visibles à l’horizon.

## Voir la ville depuis la rue

Sur la graine 247, avance de **100 saisons**, sélectionne **Aube 3** puis ouvre **Détails → Réseaux → Rue**. L’entrée en mode cinéma suspend la simulation. La commande en haut de l’écran permet de relancer ou de mettre en pause le circuit. **Sortir** rétablit le cadrage d’origine.

| Geste en vue rue | Résultat |
| --- | --- |
| Glisser d’un doigt ou cliquer sur **Libre** | Quitter le circuit et orienter la caméra |
| Glisser à deux doigts | Avancer, reculer ou se décaler |
| Pincer ou utiliser la molette | Monter ou descendre |
| Maintenir une flèche du pavé | Se déplacer dans la direction choisie |
| Toucher **Circuit** | Reprendre la promenade guidée |

Avec le clavier, sélectionne la carte pour utiliser les flèches et les touches + et −. En bas, le sélecteur d’éclairage et l’Atelier restent disponibles. La caméra libre reste autour de la cité. Près du sol, elle évite le cœur des îlots via des emprises approximatives. Il est possible de traverser du petit mobilier et des arbres. Les bâtiments ne possèdent pas d’intérieurs visitables.

### Architecture et rendu

Les 212 variantes des huit familles initiales ont été reconstruites avec des niveaux de 3 à 4 m environ. Les volumes comportent des halls vitrés, des entrées en retrait, des linteaux, des trumeaux, des terrasses soutenues et des locaux techniques. Les maisons ont deux étages habitables et une toiture à deux pans. Les emprises historiques et les commerces suivent le plan urbain. Les variantes sont assemblées à la demande à partir de composants Blender, avec trois niveaux de détail.

Les arbres des rues utilisent des branchages, des feuilles découpées et un mouvement de vent. Les textures du sol, les vitrages, les joints de pierre et les marquages réagissent à l’éclairage. Les ombres sont recentrées à l’échelle de la rue. Cinq installations peuvent charger des surfaces plus détaillées au format GLB et KTX2 dans le Lab. L’autonome conserve les géométries et matériaux embarqués et fonctionne sans téléchargement.

Pour valider la fermeture des composants et les jonctions de structure, lancer `node --test tests/boulevards.test.mjs tests/promenade.test.mjs tests/arbres-rue.test.mjs` à la racine du dépôt. Les règles de transport et de croissance sont détaillées dans la section **Voir grandir une cité**.

## Des siècles aux rues

- **⏩ → Chronologie des cités** retrace les cinq derniers siècles disponibles. Le même panneau permet d’avancer de 500 ou 1 000 ans et de conserver une copie locale supplémentaire.
- **Détails → Réseaux → Rue** embarque la caméra sur un circuit routier de la ville choisie. Le bouton du haut suspend le voyage. **Sortir** rétablit le cadrage précédent. En cas de préférence pour la réduction des mouvements, appuie sur la lecture pour démarrer. Les véhicules suivent les virages du même réseau.
- Depuis le globe, la molette ou le pincement rapproche la vue jusqu’à ×168. Sur les grands axes, le profil du terrain détermine les tabliers sur piles et les entrées de tunnel. Les tronçons enterrés passent sous le maillage, sans intérieur visitable.
- **Cinéma → Atelier** propose 297 entrées dont 266 variantes paramétriques regroupées en quinze familles. Les flèches permettent de passer à la variante suivante ou précédente. Les familles combinent des étages vitrés, des coursives, des terrasses plantées, des coupoles et des équipements de toiture. Les immeubles les plus détaillés apparaissent dans les cités modernisées et prospères.
- **Détails → Qualité** permet de choisir le profil graphique et d’afficher les performances. En mode automatique, les terrains, arbres et bâtiments adaptent leur détail à la distance et au matériel. Les variantes partagent les mêmes composants Blender et le moteur assemble uniquement les immeubles proches.
- Les averses locales, la neige, la banquise et les arbres dépendent du climat. Le niveau marin déplace la ligne de côte sans déplacer les ports existants. La nuit, les façades alternent des pièces éclairées de teintes chaudes et froides. Un halo atténue les points lumineux dans les vues aériennes rapprochées.

La simulation économique et la chronologie sont décrites dans [Observer cinq siècles](#émergence-120--observer-cinq-siècles).

## 10.0 · Piloter une région

Dans **Détails → Territoires**, choisis une cité. Pour une visite rapide, avance de **100 saisons** depuis les archives puis sélectionne **Aube 3** sur la graine 247. Les boutons **Aéroport**, **Colonie** et **Monument** cadrent les installations de la cité quand elles existent. Sinon, le globe rejoint une cité équipée dont le nom s’affiche en haut. Les trois visites nécessitent WebGL.

Le programme régional est enregistré avec la partie. Les anciennes archives démarrent en **Équilibre**. Les premiers bilans apparaissent après une saison.

| Programme | Effet par saison |
| --- | --- |
| Équilibre | Les mégapoles portuaires peuvent financer automatiquement leurs extensions marines. |
| Mécaniser | Jusqu’à quatre moissonneuses quand l’énergie le permet. Au-delà de deux, elles consomment une unité d’acier supplémentaire. |
| Dépolluer | Une unité d’acier réduit la pollution locale de 14 points et augmente le couvert végétal de 6. |
| Bâtir au large | Cinq aciers financent un module, jusqu’à trois. Il faut un port de niveau scientifique 3, cinq quartiers utilisables et une mer calme. |
| Reconstruire | Hors catastrophe, deux aciers réparent un quartier supplémentaire. |

Chaque engin ajoute jusqu’à deux sacs à la récolte et augmente la pollution. Les modules marins fournissent chacun deux sacs par temps calme. Les coopératives transforment le surplus en rations stockées dans un silo de 24 sacs. Avant la consommation, les cités puisent dans leur silo puis les navires et les avions redistribuent les excédents. Les embargos et les tempêtes interrompent les liaisons. **Industrie** permet de voir les trajets. Les animations locales illustrent les échanges calculés à chaque saison.

À partir de 24 habitants, une cité bâtit le monument de sa civilisation. Les faubourgs s’étendent à mesure que la population grandit. Un aéroport demande 30 habitants, quatre quartiers fonctionnels et le niveau scientifique 2. Les mégapoles réunissent au moins 75 habitants et neuf quartiers fonctionnels au niveau 3. En orbite, les bras de l’ascenseur apparaissent à mesure que les civilisations établissent des bases lunaires.

Les incendies, crues, submersions et séismes réduisent les stocks et peuvent endommager les quartiers. Le couvert forestier, les brûlis et la pollution modifient le paysage. Les vallées, affluents, deltas, retenues et rapides suivent la grille de drainage. Les cascades et déversoirs sont animés par le shader.

La qualité adaptative et l’export des géométries utilisent la bibliothèque commune du Lab. Ajoute `&perf` au lien du globe pour afficher les mesures de rendu.

## 9.0 · Traverser les régions

Ouvre **Détails → Réseaux**. Les lignes qui desservent la cité choisie arrivent en tête du sélecteur. Quand une voie ferrée relie deux villes, sélectionne la liaison puis **Suivre un train**. La caméra suit la rame entre les deux gares, y compris au passage du méridien. Les corridors routiers s’accrochent aux rues des deux villes. Des bretelles et des viaducs desservent les grands axes à proximité de la caméra.

**Port** cadre les quais de la ville choisie ou un autre port dont le nom figure sur le bouton. Dans les ports industrialisés, les cargos accostent, la grue transborde les conteneurs et le navire repart. Les échanges de la cité modulent les rotations et le volume stocké sur les quais. Les véhicules illustrent l’activité sans créer de marchandises supplémentaires.

Le bouton en haut de l’image suspend ou relance l’animation. Un glissement reprend la caméra libre. **Sortir** rétablit la carte et son cadrage. La préférence de réduction des mouvements démarre ces deux vues en pause.

L’indice de **prospérité** combine les réserves alimentaires, les logements, l’alimentation électrique et l’activité sidérurgique. Les crues et les dégâts le diminuent. Il module la hauteur des résidences, les matériaux des façades et l’aménagement de la voirie. Dans les quartiers fragiles apparaissent des échafaudages, dans les quartiers florissants des allées plantées. Cet indicateur visuel se recalcule à chaque saison et ne change pas les sauvegardes.

## Mode cinéma

Dans l’observatoire 3D, cadre une cité puis touche la caméra à gauche. La lecture des saisons se met en pause et les cartes thématiques s’effacent. **Tourner** lance le mouvement autour du centre de la vue. Touche le paysage pour reprendre la main, pince pour zoomer ou utilise la molette. Le bouton ◩ change l’inclinaison à proximité du sol.

**Saison** conserve le soleil de la simulation. **Jour**, **Couchant** et **Nuit** permettent de comparer le même paysage sans modifier le climat ni la sauvegarde. **Sortir** ou Échap rétablit le cadrage et la carte précédents. La lecture reste en pause.

Le rendu utilise des reflets de ciel calculés sur les vitrages et la mer, des ombres de nuages et une brume dépendante de la lumière. La rotation ajuste la résolution selon le temps entre images. La carte 2D de secours reste disponible en cas de perte de WebGL.

## Observer la planète

- Les couches **Courants**, **Pollution** et **Migrations** montrent respectivement la chaleur de surface et sa circulation, les rejets transportés par les vents et les déplacements de la saison. Les valeurs locales figurent dans **Réseaux**.
- La chaleur de l’océan influence les températures côtières. Les pluies et le couvert végétal réduisent la pollution locale. Le carbone atmosphérique évolue séparément et agit sur la température mondiale. Ces indices de jeu ne constituent pas une prévision physique.
- Trois saisons de stress peuvent entraîner un départ vers une cité qui dispose de logements et de nourriture. Une ville prospère peut aussi repeupler une cité abandonnée.
- La priorité **Restaurer** finance la restauration du sol et de la végétation de la cité et des terres voisines. Chaque intervention coûte deux sacs et une unité d’acier. Le programme s’interrompt si la ville ne peut plus nourrir ses habitants ou si la couverture atteint 94 %.

## Explorer les cités et la Lune

1. Dans **Peuples → Détails**, sélectionne une cité et zoome. Fais pivoter la vue avec deux doigts ou avec Maj et un glissement de souris. Le bouton ◩ change l’inclinaison, ◎ rétablit la vue orbitale.
2. Les cinq familles de bâtiments issues de Blender comptent six variantes chacune. Leur répartition varie selon le site, le savoir et les infrastructures. Les voitures et navettes locales illustrent l’activité. Les convois entre villes représentent les échanges simulés. Les animations continues du rendu 3D sont limitées en mode logiciel et avec la préférence de réduction des mouvements.
3. Dans **Orbite → Explorer le système → Relief lunaire 3D**, fais glisser le terrain pour observer les implantations. Les retours de prospection débloquent des raffineries puis des habitats. Ils apportent un supplément d’acier tous les quatre tours. Une cité équatoriale disposant d’une station, d’un habitat lunaire, de douze unités d’acier et d’un bilan énergétique positif ou nul peut bâtir un ascenseur orbital. Il raccourcit les missions suivantes de deux saisons.
4. Le bouton ⏩ permet de simuler cent saisons. Exporte la partie avant pour conserver un point de retour. Le développement des cités dépend du monde et des ressources disponibles.

Pour régénérer les géométries, exécuter `blender -b --factory-startup -P models/emergence/horizons.py` à la racine du dépôt.

## Quartiers en 3D

Dans la vue **Peuples**, sélectionne une cité dans **Détails**, puis rapproche la caméra. Le tracé des rues dépend du site et de la direction du port. Les nouvelles parcelles se développent autour du noyau existant.

À partir du troisième niveau de savoir, les cités accueillent des ensembles vitrés, des immeubles en terrasses et des serres. La population détermine le nombre de grands ensembles. Les toits végétalisés, panneaux solaires et serres sont des détails visuels sans effet sur la production. À distance, les bâtiments secondaires sont regroupés par îlot.

## Découvrir la simulation

1. Dans **Détails**, choisis une ville. Pince ou utilise la molette pour descendre jusqu’au quartier. Le bouton ◎ recentre le globe.
2. Ouvre **⏩** pour avancer de 12 ou 100 saisons. Cette action modifie la partie en cours. Tu peux l’exporter avant de commencer. Fermer la fenêtre pendant le calcul annule l’avance.
3. Choisis **Industrie** pour suivre les livraisons de minerai, de pétrole et d’acier. Les tirets bleus signalent les liaisons maritimes. Les conduites apparaissent en ocre et le réseau électrique en vert. **Réseaux** détaille les stocks locaux.
4. Choisis **Vie** pour suivre le couvert végétal, les herbivores et les prédateurs. La priorité **Réserve** suspend l’extraction locale et favorise la repousse. La couche **Failles** montre les contraintes et les derniers événements sismiques.
5. Dans **Peuples**, consulte la stabilité, les découvertes et les relations diplomatiques. Oriente le conseil vers la paix ou la science, ou laisse-le décider. **Orbite → Explorer le système** situe les expéditions, les bases et les retours de minerais.

## De la 5.1 à la 6.0

- **5.1–5.3** — Les nouvelles constructions consomment des vivres et de l’acier. Les gisements sont finis. La production, les importations et la métallurgie conditionnent les travaux. L’accumulation de fret finance routes, autoroutes et rail. Les conduites augmentent la capacité de transport du pétrole. Les pylônes améliorent l’entraide électrique. Des liaisons à fort trafic entre grandes villes accueillent des constructions intermédiaires. Le modèle additionne les flux par saison et les illustre sur la carte.
- **5.4–5.5** — La pression urbaine, la pluie et les troupeaux modifient la végétation. L’aridité peut appauvrir les sols. Les contraintes sur les failles produisent des séismes, des éruptions et des tsunamis. Le relief et les pentes changent, les littoraux sont stabilisés pour conserver les ports. Les villes touchées perdent des stocks et consacrent de l’acier à la reconstruction.
- **5.6–5.8** — Les sociétés ont des institutions, des cultures et des croyances. Les pénuries entraînent des grèves et peuvent provoquer une révolution. Les traités facilitent le commerce et le partage des connaissances. Embargos et conflits touchent l’approvisionnement et les quartiers. Les campus alimentent quatre programmes communs selon leurs découvertes et les besoins locaux.
- **5.9** — La propulsion et la présence d’un engin orbital permettent à un peuple de financer sa sonde, sa base lunaire puis des missions minières. Les trois voyages coûtent respectivement 4, 8 et 5 unités d’acier, plus 10 sacs de vivres chacun. Ils durent 5, 9 et 12 saisons. La prospection rapporte 24 minerais et 8 unités d’acier.
- **6.0** — L’observatoire adapte la quantité de géométrie à la distance et au matériel. Le globe reste en WebGL avec une solution 2D de secours. WebGPU est facultatif pour le fond de la vue lunaire. Le calcul accéléré utilise un Worker avec reprise locale par étapes si le navigateur ne le prend pas en charge.

## Sauvegardes et vérifications

La partie 5.0 conserve son emplacement local. Les nouvelles données se créent au fil des saisons. **⏩ → Exporter** télécharge un fichier JSON compressé avec gzip si le navigateur le permet. **Importer** contrôle le fichier et simule un tour sur une copie avant de proposer le remplacement. L’enregistrement automatique reste au format local du Lab. Pour changer d’appareil, conserve une copie du fichier exporté.

Depuis la racine, exécute `node --test tests/{basin,expansion,recovery,orbite,paysage,observatoire,continents}.test.mjs` sous Bash. Les parcours Chromium sont dans `tests/orbite.py`, `tests/observatoire.py` et `tests/continents.py`. La bibliothèque Blender comprend désormais neuf modèles, dont une gare, une tour et une maison à cour.

---
# Émergence 5.0 · Les mondes reliés

[Ouvrir le globe](monde.html?continent&reprise&orbite) · [Retrouver le Val](monde.html?continent&reprise)

**Pour commencer**, lance quelques saisons avec ▶, puis ouvre **Détails** et choisis une cité. Dans **Réseaux**, privilégie la retenue d’eau ou la production solaire. Le choix s’applique à la prochaine saison. Examine le débit dans **Bassins**, la répartition des populations dans **Frontières** et le bilan de production dans **Énergie**. Touche ◎ pour retrouver la vue orbitale.

- **4.2 · Architecture** — Six modèles originaux créés sous Blender complètent les quartiers. Le port se place du côté de la côte, le barrage du côté de l’exutoire. Les ateliers, logements en terrasses, centrales et laboratoires dépendent de la population et des équipements de la cité. Pour reconstruire les maillages depuis la racine du dépôt, lance `blender -b --factory-startup -P models/emergence/architecture.py`.
- **4.3 · Fret** — Sur **Peuples**, les pictogrammes animés représentent les livraisons de la dernière saison. La distance, le volume et les traversées maritimes déterminent le mode de transport. Les véhicules illustrent les échanges déjà comptabilisés. L’animation en boucle ne livre aucun sac supplémentaire.
- **4.4 · Bassins** — Les précipitations, la fonte des neiges et les retenues alimentent les cours d’eau sur la grille de 96 × 48 cellules. Les bassins fermés accumulent de l’eau. Les crues pénalisent les récoltes. Les forêts évoluent avec l’humidité. Les traits bleus suivent le débit simulé, les lits plus fins du décor restent indicatifs.
- **4.5 · Météo** — Des dépressions mobiles intensifient localement la pluie et prennent une forme cyclonique en mer chaude. Les orages perturbent les récoltes. Les aurores apparaissent près des pôles sur la face nocturne.
- **4.6 · Ressources** — Les centrales thermiques émettent du carbone qui réchauffe progressivement le climat. La priorité solaire coupe la production thermique locale. Les excédents électriques peuvent alimenter les voisins. Un déficit réduit le rendement agricole.
- **4.7 · Science** — Les campus se spécialisent selon les besoins du moment. Le drainage et les capteurs solaires rejoignent les quatre techniques agricoles. Les essais comparent deux récoltes sur quatre saisons. Les convois transmettent les résultats acquis.
- **4.8 · Civilisations** — Six peuples étendent leur influence autour des villes. Pénuries et crues fragilisent les relations des voisins. Les rivalités peuvent interrompre les échanges. Une ville en difficulté peut rejoindre une civilisation voisine plus prospère.
- **4.9 · Orbite** — Tous les huit tours, une cité d’au moins 24 habitants disposant de savoirs, d’énergie et d’un surplus de vivres peut consacrer dix sacs à un lancement. Chaque quatrième engin est une station. Jusqu’à huit engins supplémentaires étendent la couverture d’Aurore. Le bouton **Voir le lancement** est disponible pendant la saison concernée en 3D avec les animations activées.
- **5.0 · Observatoire** — **Histoire** compare les chiffres des 96 dernières saisons des cités mondiales. Déplacer le curseur suspend la lecture et conserve l’état courant de la carte. Le Val garde son historique séparé. Les parties 4.1 conservent leur clé de sauvegarde. Les nouveaux relevés commencent à la première saison simulée après mise à jour.

Les calculs sont des modèles de jeu simplifiés. Le rendu mobile réduit les détails et les trajets sont dessinés sur une couche distincte. Sans WebGL, le globe 2D conserve la simulation et les outils d’analyse. La préférence système de réduction des animations coupe les déplacements continus et les éclairs.

# Émergence 4.1 · Paysages et cités

[Ouvrir l’observatoire](monde.html?continent&reprise&orbite). Dans **Détails**, choisis une cité pour visiter ses quartiers. La molette ou le pincement rapproche encore la vue, jusqu’à ×36. Reviens en orbite avec ◎.

Les cités s’étendent autour d’une place ou d’un campus à coupole. Les quartiers suivent un plan quadrillé ou radial. Les serres remplacent les cultures découvertes quand il gèle. Le soleil déplace les ombres et les villes éclairées restent visibles de nuit. Les routes terrestres et les rivières sont des éléments visuels calculés à partir du relief. Les traits dorés de la couche **Peuples** indiquent les livraisons réelles.

Le moteur échantillonne la densité des nuages sur le trajet du regard dans l’atmosphère. Il adapte le nombre d’échantillons, les arbres et la définition des ombres au profil graphique. Les nuages s’estompent à l’approche du sol et le rendu continu s’arrête en vue rapprochée. Les sauvegardes et les règles de simulation restent celles de la 4.0.

# Émergence 4.0 · L’observatoire

[Entrer en orbite](monde.html?continent&reprise&orbite) ou [ouvrir le Val](monde.html?continent&reprise). Les deux vues partagent la sauvegarde de Reconstruction 3.4. Le bouton 🌍 du Val rouvre le globe.

- **3.5 et 3.6** — Maillage sphérique, relief, neige, eau, végétation, éclairage et nuages procéduraux. Le soleil avance à chaque saison. La finesse du maillage et des forêts dépend du matériel. Sans WebGL, une carte sphérique 2D conserve les commandes et la simulation.
- **3.7 et 3.8** — Fais glisser la planète, pince ou utilise la molette pour zoomer. Dans **Détails**, sélectionne une cité pour voir ses champs, ses maisons et son université. Le nombre de maisons suit la population. Un double appui rapproche ou éloigne la caméra. Le bouton ◎ recentre la sélection. Les flèches et les touches + et − fonctionnent quand le globe a le focus.
- **3.9** — Les universités des cités d’au moins 16 habitants consacrent quatre sacs à un essai de quatre saisons. Deux calculs de récolte partagent la même météo et les mêmes ressources. Seule la récolte de référence alimente le stock pendant l’essai. Il faut gagner au moins quatre sacs au total et obtenir un gain sur deux saisons pour adopter la technique. Un échec entraîne douze saisons d’attente avant un nouvel essai de la même technique. Les convois transmettent les découvertes. Les études détaillées du Val gardent leurs propres règles.
- **4.0** — L’onglet **Orbite** suit le satellite Aurore, la population et les derniers événements. Chaque saison, les cités survolées reçoivent une prévision qui améliore leur gestion de l’eau. Les événements climatiques durent trois saisons et affectent les récoltes. Les marqueurs bleus indiquent les observations, les orange une pénurie. **Val** permet de déplacer le bassin climatique sur une terre sélectionnée.

La grille de simulation reste de 96 × 48 cellules. Les bâtiments des cités représentent des effectifs agrégés. Le Val reste la région où les parcelles et les habitants sont simulés individuellement. Les nuages sont rendus sur une couche sphérique avec plusieurs échantillons de densité. La trajectoire orbitale est simplifiée et progresse par saison.

# Émergence 3.4 · Les peuples du globe

Dans [Reconstruction](monde.html?continent&reprise), ouvre 🌍 et choisis **Peuples**. Touche une cité ou sélectionne son nom. Les réserves faibles apparaissent en orange et les routes montrent les livraisons de la dernière saison. Les totaux de fret et de migrations sont cumulés.

À chaque saison, même globe fermé, les cités cultivent selon leur climat, leur eau et la fertilité du sol. Les récoltes, la consommation, les migrations et les échanges influencent leur croissance. Les cités prospères peuvent fonder des colonies, dans la limite de 120 implantations. Le Val et les trois villages voisins conservent leur simulation détaillée. Les autres cités sont simulées par population et stocks agrégés.

**Échanger les surplus du Val** active une liaison avec la cité la plus proche à portée. Les livraisons utilisent le fret restant après les échanges locaux. **Appliquer au Val** change le climat de référence et le voisinage commercial.

# Émergence 3.3 · Le climat du Val

Dans [Reconstruction](monde.html?continent&reprise), ouvre le globe 🌍. Glisse pour le tourner et touche une terre. Les trois couches affichent biomes, températures et précipitations. **Saison suivante** fait progresser le monde entier. **Appliquer au Val** change la région climatique de référence en conservant les villes, leur historique et le relief.

La grille de 96 × 48 cellules simule les températures selon l’altitude et la latitude, le transfert d’humidité, l’évaporation et les précipitations sur les versants. La circulation zonale traverse le méridien de départ. Le Val reste la seule région simulée à l’échelle des habitants.

# Émergence 3.2 · Bassins et grands travaux

Dans [Reconstruction](monde.html?continent&reprise), ouvre **Peuples → Grands travaux**. Chaque chantier consomme quatre pièces. Après les neuf pièces récupérables, la fabrication coûte deux bois par pièce. Les autres villes choisissent leurs équipements automatiquement.

La filtration protège la santé, les accumulateurs conservent jusqu’à 16 unités et la gare augmente le fret. Les routes longues ont un débit réduit et les échanges partagent une capacité par ville. Une crise sanitaire peut pousser des habitants à partir chez un voisin si la route est ouverte et qu’il reste des logements. Observe le ruissellement avec la couche **Pollution**. Le modèle de climat applique un réchauffement progressif plafonné à 2,4 °C. Dans **Histoire**, déplace le curseur pour retrouver une carte tous les cinq ans, sur les 250 dernières années. Les anciennes parties commencent à enregistrer les cartes au prochain relevé.

# Émergence 3.1 · Reconstruction

[Ouvrir Reconstruction](monde.html?continent&reprise) · [Retrouver les civilisations 3.0](monde.html?continent)

Cette expérience repose sur le continent 3.0. Les sauvegardes sont indépendantes. La nouvelle partie utilise `emergence-reprise-31`.

Dans **Peuples**, choisis la priorité du Val. Un chantier consomme un bois par saison tant que le réseau reste endommagé. Les autres villes réparent leur réseau le plus fragile. Les pompes dépendent de la nappe et de la centrale. Les pénuries coûtent des vivres et les routes limitent le fret. Observe les cartes **Desserte** et **Front de pluie** pour suivre les incidents.

Chaque université choisit une hypothèse parmi quatre selon les conditions locales. Elle compare deux calculs saisonniers sur quatre saisons avec et sans intervention. Le gain doit dépasser 0,1 sur au moins deux saisons et 0,75 au total. Les essais non concluants sont archivés et peuvent être repris douze saisons plus tard. Il faut deux unités d’énergie pour travailler. Le panneau Académie conserve les essais agricoles du Val.

# Émergence 3.0 · Les civilisations

[Ouvrir le continent](monde.html?continent) · [Aperçu](continent.webp)

Lance une saison puis ouvre **Peuples**. Sélectionne Orme, Sureau ou Les Dunes pour suivre les réserves, les chantiers et les découvertes. Une alliance accélère la confiance. À 55 %, les voisins peuvent échanger des sacs tous les quatre tours et partager leurs techniques tous les douze tours. Un embargo suspend les échanges directs avec le Val.

Les couches **Territoires** et **Nappes** montrent l’influence des villages et les réserves d’eau. Les crues érodent les rives. Le lac et la mer nourrissent les pêcheurs. Les travailleurs empruntent des trajets simples et les sentiers apparaissent au fil des passages. La chronique des villages se trouve dans Peuples. Le graphique de population suit le Val.

La partie du continent utilise la sauvegarde locale `emergence-continent-3`. Le menu du monde permet de retrouver la vallée précédente.

## Émergence 2.0 · Le monde du Val

[Ouvrir la vallée](monde.html) · [Voir le diorama](val.webp) · [Les jardins](index.html) · [La réserve](index.html#reserve)

Le nouveau monde réunit un village, des cultures et trois populations sur 672 parcelles. Les trois modes conservent leurs propres sauvegardes. Une vallée créée dans ce navigateur reprend les pratiques déjà adoptées aux jardins, puis évolue indépendamment.

## Première promenade

Lance le temps avec **▶** ou avance de 1, 100 ou 1 000 générations. Une génération représente une saison. La pause interrompt aussi les avances rapides. Le monde est enregistré localement après chaque lot terminé et à la mise en arrière-plan. Le temps reste suspendu quand la page est fermée.

Glisse pour te déplacer et pince pour zoomer. Les commandes à droite font aussi pivoter et recentrer la vue. Sans WebGL, une carte plane permet de continuer à observer et aménager les parcelles. Le menu **☰** propose une vallée tempérée, un delta humide ou de hauts plateaux. Une même graine permet de refaire une expérience avec les mêmes conditions initiales et pratiques.

## Une expérience sur l’eau

Dans **Observer**, choisis l’humidité du sol. Depuis **Terrain**, creuse un canal en touchant une case dégagée sur la rive, puis prolonge-le de proche en proche. Une saison plus tard, compare les niveaux d’humidité autour du canal et le débit en aval dans **Histoire**. Comble la prise d’eau et regarde ce qui change. Le débit est exprimé par rapport à une valeur de référence et peut dépasser 100 % pendant les crues.

Chaque canal coûte deux bois. Planter coûte un bois et couper un arbre en rapporte trois. Les sécheresses favorisent les incendies, qui peuvent gagner les arbres voisins. Les crues submergent les parcelles basses. Le village puise dans ses réserves, utilise quatre bois par nouvelle maison et perd des habitants en période de disette.

## Académie et lignées

L’Académie teste une pratique par saison sur des parcelles comparables. L’adoption demande au moins trois saisons distinctes, un écart moyen de 1,5 sac et 60 % de résultats positifs. Les pratiques adoptées se cumulent. L’irrigation prélève de l’eau selon la taille du village.

Les animaux se déplacent selon la nourriture et l’humidité. Les descendants peuvent avoir un pelage, une taille, une mobilité ou des préférences différentes. Touche une parcelle pour remonter la parenté. Le registre conserve jusqu’à 600 lignées, puis la simulation continue sans ouvrir de nouvelles branches. Il indique le dernier événement de disparition observé pour une lignée. Plusieurs facteurs peuvent avoir contribué à son déclin.

**Histoire** conserve les 1 001 derniers relevés et les 160 derniers événements. Le curseur consulte les valeurs passées sans modifier la partie. Les règles écologiques et les seuils agricoles sont des choix de simulation ludiques.

## 1.0 · Les jardins de l’Académie

[Ouvrir le prototype](index.html). Quatre hypothèses agricoles sont proposées. Chaque essai compare deux parcelles avec le même sol, le même ensoleillement et la même pluie. Seule la parcelle expérimentale reçoit le traitement. Un faible bruit indépendant simule la variabilité locale.

L’Académie propose l’adoption après au moins trois saisons distinctes, un écart moyen de 1,5 sac ou plus et au moins 60 % de résultats positifs. Ce seuil est une règle de jeu. Le village applique les méthodes adoptées ensemble et consomme onze sacs par saison. Les essais suivants conservent un témoin sans traitement. Le journal affiche les 24 derniers essais et les statistiques portent sur tous les essais. L’état est enregistré localement sous `emergence-field-1`.

## 1.0 · La réserve

[Ouvrir la réserve](index.html#reserve). Les brins, sauteurs et fauves se partagent 672 parcelles. Les couleurs de fond représentent l’humidité. Les taches violettes indiquent une fièvre fictive. Touche une case pour identifier les lignées présentes.

Le climat, les ressources et les déplacements influencent les naissances et les extinctions. Les descendants peuvent hériter d’une préférence climatique ou d’une mobilité différente. Le registre conserve les liens de parenté, jusqu’à 400 lignées par réserve. Au-delà, les populations continuent d’évoluer sans créer de nouvelles branches. Les lots de 100 et 1 000 générations sont interrompus par Pause ou par la mise en arrière-plan. La sauvegarde reste distincte des jardins.

## Atelier 3D

Dans le mode cinéma, ouvre **Atelier**. Sélectionne un bâtiment, fais glisser pour examiner sa structure et ajuste la distance avec le curseur ou la molette. Fermer ramène au cadrage précédent.

Les 31 modèles de départ comprennent les monuments des six civilisations, la colonie marine, la coopérative, la moissonneuse, l’aéroport, l’avion-cargo, les tours, les résidences, le terminal avec sa grue, le cargo et les installations industrielles et scientifiques. La vue urbaine adapte la géométrie à la distance. Les installations dépendent des infrastructures et des techniques acquises. La cargaison et les véhicules sont des animations visuelles. Les matériaux emploient des motifs procéduraux de joints, d’usure et de signalisation avec variation de rugosité et de relief.

Depuis la racine du dépôt, régénérer les cinq catalogues et la scène éditable avec Blender 4.3.

```sh
blender -b --factory-startup -P models/emergence/atelier.py -- /tmp/emergence.blend
```

## Émergence 12.0 · Observer cinq siècles

Dans la vue orbitale, ouvre **⏩** pour faire avancer le monde de 500 ou 1 000 ans. Une année compte quatre saisons. Chaque saison est simulée sur une copie de la partie. Le calcul peut durer plusieurs minutes selon l’appareil. Fermer la fenêtre avant la fin annule l’avance.

**Chronologie des cités** est accessible depuis **⏩** et **Détails → Histoire**. Choisis une cité, déplace le curseur ou appuie sur **Lire**. La courbe suit la population et la silhouette schématise les quartiers et leurs dégâts. Les relevés réels, espacés de cinq ans, couvrent les 500 dernières années. La saison en cours complète la série. Une ancienne partie commence à enregistrer ses données à la reprise. La lecture ne modifie pas la simulation.

- Les récoltes intensives appauvrissent les sols. Les compagnies locales paient leurs employés, règlent les livraisons, restaurent les terres, réparent des quartiers et peuvent ouvrir un dernier filon profond. Les stocks rapportés à la population font varier les cours du grain, du pétrole, du minerai et de l’acier.
- Les scrutins ont lieu tous les quatre ans. Les agrariens accélèrent la régénération des sols, les industriels réduisent le coût des prospections et les solidaires accueillent davantage de réfugiés. Une révolution peut interrompre cette alternance. Les alliances facilitent les transports et l’asile. Les rivalités accompagnent les embargos.
- Le cycle glaciaire accéléré et les émissions modulent la température et le niveau marin. La submersion réduit les récoltes. Les habitants déplacés peuvent rejoindre une cité de leur pays ou un allié. Les ruines se dégradent jusqu’à leur recolonisation. Le relief de référence reste fixe.
- Les bases lunaires consomment les surplus agricoles terrestres et livrent du minerai aux villes déficitaires. Les ateliers et l’ascenseur modifient ces flux.
- **Copie locale** conserve un point de reprise séparé de la sauvegarde automatique, dans IndexedDB, avec compression si le navigateur le permet. Pour transférer une partie ou la garder après un effacement du navigateur, utilise **Exporter**.

Les cycles et les cours sont des mécanismes de jeu simplifiés. Le journal des événements conserve les 180 dernières entrées. Les relevés démographiques et économiques disposent de leur propre historique.

## Émergence 14.0 · Voir grandir une cité

Après la première saison, choisis une cité puis ouvre **Détails → Territoires → Mobilité locale**. Le rapport donne le nombre d’îlots, la progression du chantier sur quatre saisons, les trajets collectifs et la congestion. Les décisions prennent effet à la saison suivante.

- **Équilibre** maintient une desserte en bus dès 18 habitants et ajoute le métro dans les mégapoles.
- **Bus renforcés** augmente la capacité dès 12 habitants pour 1 acier par saison.
- **Tramway** construit quatre tronçons de 2 aciers à partir de 32 habitants. Une fois la voie terminée, les rames circulent si le bilan électrique reste positif ou nul.
- **Fret prioritaire** réserve les quais de livraison. Les encombrements locaux réduisent autrement la capacité des convois de vivres et de l’aide maritime et aérienne.

L’orientation initiale dépend du relief, de la direction des liaisons et du littoral. La cité étend sa trame courbe par parcelles adjacentes, conserve les trois îlots historiques et adapte ses périphéries à la population et aux logements disponibles. Les chantiers d’extension, de démolition, de rénovation et de reconversion commerciale se succèdent. La prospérité varie entre les parcelles. Les commerces alimentent les finances locales en fonction de l’accessibilité.

Les volumes de circulation sont calculés par cité et par saison. Les véhicules visibles suivent des circuits représentatifs du trafic, avec ralentissement et arrêts. Le métro est comptabilisé sans modélisation souterraine.

## Émergence 15.0 · De l’atelier au quai

Ouvre **Détails → Territoires** après une saison. Chaque ville possède un stock de pièces de maintenance. Un atelier transforme une unité d’acier en trois pièces. La demande d’entretien, les stocks disponibles et les relations diplomatiques déterminent les commandes. Une commande quitte le stock du vendeur au départ et rejoint le dépôt de destination à réception, même si la ville a été abandonnée entre-temps. Le paiement intervient à la livraison.

Les trajets terrestres prennent une à six saisons selon la distance, le niveau de la voie et la congestion. Dans la couche **Industrie**, les marqueurs turquoise représentent les pièces en transit. La date d’arrivée apparaît dans le rapport local. Dans **Réseaux**, les lignes marquées **Fret** permettent de suivre les trains concernés. Les rames, camions et piétons illustrent la circulation sur place. L’animation se répète pendant une pause. Seule l’avance des saisons transfère les stocks. Les échanges courants de nourriture, pétrole, acier et minerai gardent leur règlement dans la saison.

Trois entretiens manqués peuvent déclencher une crise. Une ville finance alors un atelier si elle en a les moyens. Sinon, des habitants peuvent chercher du travail dans une ville reliée disposant de pièces, de vivres et de logements. Les ateliers excédentaires peuvent financer une gare de fret sur un axe routier très fréquenté. Les aménagements, départs, crises et convois en cours sont conservés dans la sauvegarde.

Les tests de bilan, de livraison différée, de migration et de reprise sont dans `tests/supply.test.mjs`. Le parcours tactile et bureau passe par `tests/territoires.py`.

## Émergence 16.0 · Cultures et échanges

Dans **Détails → Peuples**, sélectionne un conseil puis son partenaire. Les six civilisations désignent leur capitale et réévaluent chaque année leurs priorités selon leurs réserves, leur stabilité et les orientations du conseil. Un accord est commun aux deux partenaires et prend effet à la saison suivante.

- **Autonomie** laisse les deux conseils décider.
- **Comptoir** augmente la capacité des échanges autorisés et renforce la confiance.
- **Ambassade** mobilise un crédit de chaque côté par saison pour rétablir les relations et diffuser les cultures entre les capitales.
- **Embargo** ferme les échanges bilatéraux et abaisse la confiance. La reprise du commerce dépend ensuite du rétablissement des relations.

La couche **Frontières** représente la souveraineté. **Influence** indique quelle culture domine localement. Les migrations, les produits importés et les ambassades modifient cette influence au fil des saisons. Une ville peut adopter une autre culture tout en restant dans le même pays.

La couche **Commerce** montre les lots de spécialités nationales échangés cette saison. Les trajets routiers et ferroviaires sont schématiques. Les itinéraires maritimes relient les ports en contournant les terres sur la grille planétaire. Les arcs blancs relient les aéroports actifs. Les stocks sont débités chez le vendeur, les lots comptabilisés à l’import et les crédits transférés dans la saison. Ces échanges complètent le transport des pièces de maintenance sur plusieurs saisons.

Les tests dédiés se trouvent dans `tests/diplomacy.test.mjs` et `tests/diplomacy.py`.
