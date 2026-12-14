# Clairière 4.0 · La cour des Saules

[Ouvrir Clairière](https://jeremn.github.io/Lab/labs/clairiere/) · [Retour au Lab](../../index.html)

Un village miniature à façonner librement. Le hameau de départ est entièrement modifiable. Ouvre le carnet pour retrouver la scène d’origine, partir d’une prairie vide ou télécharger une photo PNG.

## La cour des Saules en 4.0

Dans **Carnet → Visiter la cour des Saules**, découvre une maison incurvée et sa tour, une passerelle au-dessus du ruisseau et un jardin en terrasse. La visite remplace la scène active. **Annuler** restaure le village précédent. Pour le retrouver plus tard, conserve aussi une copie dans le carnet.

- Étire **Bâtir → Maison courbe**, puis ouvre **Ajuster → Forme**. Le curseur **Courbure du mur** fonctionne dans les deux sens sur les maisons simples. Les plans composés gardent leur forme.
- Dans **Extension**, choisis une aile ou une tour intégrée. Le jeu cherche un côté libre. L’extension suit sa maison. Les toits à deux pans voisins se raccordent si leurs hauteurs, orientations et pentes sont assez proches.
- Avec **Tracer → Passerelle**, glisse entre deux bâtiments. Les extrémités cherchent les façades voisines. Un bout libre repose sur des tréteaux. Déplace la passerelle avec les maisons en mode Groupe pour conserver le tracé.
- **Mur → Courbe** arrondit les virages du tracé en conservant ses extrémités.

### Détails du village et rendu

Les balcons gagnent des consoles, des garde-corps et des jardinières. Les longs escaliers ont des paliers. Les ouvertures cherchent de la place près des raccords. Les soubassements suivent le relief et la fumée varie avec le vent. Lierre, mousse, fleurs et branches apparentes habillent les façades et les jardins.

Le matin, observe la brume et la lumière à travers les arbres. Les ruisseaux montrent la direction du courant. Les remous près des piles et des roues sont des effets visuels sans simulation de débit.

Le réglage **Auto** adapte la résolution au temps de rendu. À distance, plusieurs formes utilisent des maillages simplifiés. Le jeu écarte du rendu une partie de la végétation hors champ et réutilise la géométrie des maisons inchangées si le terrain et leurs voisins le permettent. Les tampons communs sont toujours réassemblés.

Les anciens villages restent lisibles. Vérifications depuis la racine du dépôt avec `node --test labs/clairiere/*.test.cjs`, puis `python tests/clairiere.py` et `python tests/clairiere_touch.py` avec Chromium et Playwright.

## Les moulins du village en 3.6

Dans **Jardin → Moulin à eau**, touche l’emplacement de la roue. L’atelier à colombages, le quai et le canal d’amenée suivent la roue quand tu déplaces, redimensionnes ou tournes le moulin. Au bord de l’étang ou sur un ruisseau, les pales soulèvent des gouttelettes en Détaillé et Ultra. La rotation et le filet d’eau sont décoratifs. Ils ne modifient pas le relief.

Tout près d’une maison, la roue se fixe automatiquement à la façade la plus proche. Cette façade impose alors son orientation. Pour retrouver le bâtiment complet et régler son angle, éloigne la roue avec **Ajuster → Forme**. Une maison déjà présente dans une ancienne sauvegarde conserve ses propres réglages.

Le moulin à vent a une galerie sur consoles et des ailes entoilées. La charrette repose sur deux roues à rayons et le puits présente une margelle maçonnée, un treuil et un seau. Ouvre **Carnet → Visiter le hameau des Deux Moulins** pour les voir ensemble.

## Toitures et façades en 3.5

Fais se croiser deux maisons en T ou en biais. Une noue suit la rencontre des pans inclinés, même avec deux pentes différentes. Les façades s’ajustent à la hauteur du toit voisin et les ouvertures, balcons et lucarnes masqués s’effacent. Si une cheminée manque de place, elle change de position ou disparaît jusqu’à ce que sa place se libère. Sa position enregistrée est conservée.

Les toits-terrasses et les ruines avancées ne reçoivent pas de noue. Lance `node noues.test.cjs` pour contrôler les intersections et les cheminées.

## Moutons en 3.4

Passe en **Carnet → Rendu → Ultra**, puis approche du troupeau en promenade. Les mèches, les oreilles et les petits reflets dans les yeux sont visibles de près. Ce profil augmente aussi la résolution dans une limite de 5,2 millions de pixels. À distance, le troupeau reprend le modèle Détaillé. Le profil Auto garde son budget habituel.

La tête accompagne le mouvement de broutage et les pattes bougent en diagonale pendant la marche. Les moutons partagent leurs géométries pour limiter le coût des grands troupeaux.

## Façades et chemins en 3.3

Dans **Deux Moulins**, approche la caméra des pignons et des arches, puis passe du jour à la nuit pour voir les carreaux en losange. Les chemins épousent le relief et se fondent dans les fleurs. La profondeur colore les rives et le ciel se couvre d’étoiles en promenade.

## Raccords et lumière en 3.2

**Mur → Aimant** rapproche les extrémités distantes de moins de 0,45 unité, environ l’épaisseur d’un rempart. Un tracé qui arrive de côté peut rejoindre le milieu du mur et former un T. Le raccord fonctionne aussi en déplaçant un mur avec **Ajuster**. Chaque mur reste modifiable séparément. Désactive Aimant pour garder une petite ouverture. Les anciens villages conservent leurs tracés tant que tu ne les modifies pas.

Visite les Deux Moulins pour voir les tuiles décalées, les feuillages et les fleurs au pied des pierres. Essaie la même vue à 16 h 30 puis à 22 h pour comparer la lumière du soir et les reflets des lanternes au sol. Le mode économe simplifie les tours et limite les détails végétaux.

## À essayer en 3.0

Dans **Carnet → Mes villages**, conserve une copie du village courant. **Carnet → Paysages et dioramas** remplace la carte active. La flèche Annuler permet de revenir en arrière pendant la session.

1. Choisis **Côte sauvage**, la graine **Bruyère** et le format **Île flottante**. Varie la hauteur de la falaise, puis crée le paysage.
2. Pour une autre silhouette, choisis **Contour libre** et dessine une boucle sur le papier bleu. Les falaises suivent la grille du terrain. Les petites îles très étroites peuvent être vides. Toutes les constructions restent accessibles dans le format **Vallon**.
3. Lance **Carnet → Voyage au fil des saisons** pour faire tourner la caméra. La saison change toutes les 14 secondes. **Atelier** ou **Échap** rétablit la vue et la saison initiales.

La graine, le paysage, le format et la hauteur de falaise permettent de régénérer le terrain initial. Pour transmettre un contour personnel ou les modifications apportées au village, utilise **Exporter JSON**. Les cinq paysages sont Méditerranée, Vallée alpine, Côte sauvage, Forêt enchantée et Marais sur pilotis.

### Construire et décorer

- **Mur → Fortifié** arrondit le tracé et ajoute des tours aux extrémités et aux angles marqués. Les tours font partie du mur.
- **Bâtir → Tracé libre** suit ton geste avec une rangée de volumes que tu peux ensuite modifier séparément. **Surprise** varie le toit, le style et les proportions.
- **Ajuster → Enduit** applique une finition à la façade touchée. Avec **Forme**, essaie les colombages, la galerie ou la terrasse. **Cheminée** et **Lucarne** règlent la position le long du toit. La lucarne est visible sur les maisons à deux pans suffisamment grandes.
- **Ajuster → Groupe** permet de pivoter et de retourner une copie ou un modèle avant sa pose. Le miroir inverse les positions, les orientations et les ouvertures principales. Certains détails procéduraux restent asymétriques.
- **Tracer → Ruisseau** suit la pente et dessine une chute aux ruptures de niveau. L’eau reste décorative. Ajoute des roseaux, nénuphars et souches avec **Jardin**.
- **Jardin** accueille les poules et chevaux. Approche le pointeur et observe les réactions. Les promeneurs empruntent les chemins pendant la journée et les lanternes réagissent à leur passage. Leurs déplacements sont des animations locales.

Le rendu détaillé ajoute un ciel dégradé aux dioramas, de la brume calculée à partir de la profondeur et des ombres de contact. L’éclairage indirect est approximé par les couleurs du ciel et du sol.

## Visiter les Deux Moulins

Dans le **Carnet**, commence par **Mes villages → Conserver** pour garder une copie du village courant. Choisis ensuite **Visiter le hameau des Deux Moulins**. La visite remplace la carte active et peut être annulée pendant la session. Les deux moulins sont animés et tous les éléments peuvent être modifiés.

## À essayer en 2.0

- **Bâtir** propose cinq profils de toit. Désactive **Aimant** pour placer librement deux ailes. Les murs et les couvertures se découpent par panneaux aux intersections. Les éléments restent éditables séparément, sauf les maisons simples compatibles qui fusionnent bord à bord. Des jours ou des chevauchements peuvent subsister sur les angles complexes.
- **Empiler** pose une maison simple sur une autre et transforme le toit inférieur en terrasse. Vise au sol dans l’emprise de la maison. Les deux volumes restent indépendants. Déplace-les ensemble avec **Groupe**.
- **Ajuster → Tirer** permet de monter une porte pour ouvrir un passage, de tirer une fenêtre vers le bas pour ajouter un balcon et de soulever le toit pour ajouter jusqu’à quatre étages. Inverse le geste ou annule pour revenir en arrière. Deux fenêtres posées sur des travées voisines créent aussi un balcon.
- **Ajuster → Forme** règle le débord, la courbe et les étages. Pousse la **Patine** vers Ruines pour démanteler le toit et révéler la charpente. Creuse autour des façades pour dégager les fondations.
- **Ajuster → Groupe** permet de toucher plusieurs éléments puis de les déplacer ensemble. **Dupliquer** prépare une copie à poser au sol. **Conserver** crée un modèle dans la bibliothèque du navigateur. **Pipette** reprend les finitions pour la construction suivante.
- **Tracer** ajoute un pont couvert et un tunnel droit. Pars d’un pied de colline et rejoins l’autre versant. La tranchée est recalculée à chaque modification.
- **Carnet → Se promener** permet de regarder autour de soi en glissant et d’avancer avec les flèches, ZQSD ou WASD. Règle la hauteur et le champ de vision avant la photo. La caméra traverse librement les constructions.
- **Carnet → Mes villages** permet de transférer une carte en JSON. L’import vérifie le format et limite le poids à 5 Mo, le nombre d’éléments à 1 800 et la complexité des bâtiments et des tracés. Les modèles et l’historique restent locaux.
- **Carnet → Timelapse** rejoue jusqu’à 80 vues de la session, y compris les changements de carte. Recharge la page pour démarrer une nouvelle séquence. La vidéo WebM nécessite un navigateur compatible avec MediaRecorder.

En automne, observe les feuilles sous les arbres. Au crépuscule, les fenêtres s’allument maison par maison. Les chats fréquentent les toits, les moutons broutent et les canards apparaissent sur les étangs assez profonds. Les promeneurs empruntent les chemins proches des maisons. Ces animations sont décoratives.

## Outils du village

- **Bâtir** propose une maison simple, des plans en L, en U ou avec cour, trois formes de tour et quatre palettes régionales. Les ailes d’un plan forment un seul bâtiment.
- **Ajuster → Forme** affiche des poignées pour la largeur, la profondeur, la pente du toit et la hauteur. Sur une maison, règle la patine et les pilotis ou ajoute un balcon, un encorbellement ou un parement de bois. Les ouvertures se placent dans les travées avant et arrière du corps principal. Un chemin arrivant sur une de ces façades génère une porte à proximité. Les modifications manuelles ont priorité.
- **Tracer** ajoute les pavés et les escaliers droits. Glisse du pied vers le palier. Le menu Ajuster règle l’élévation du palier, la largeur, les rampes et le bois. Un escalier reste indépendant des bâtiments voisins.
- **Jardin** permet de choisir des fleurs et de repasser sur la même variété pour l’étoffer. On y trouve aussi les haies, les buissons, le blé, le potager, les herbes hautes et les objets du hameau. Ajuster permet de déplacer ou d’orienter les objets.
- **Carnet → Réglages photo** propose quatre cadrages, trois traitements colorés et le réglage du flou en rendu détaillé. Les cadrages recadrent la vue courante.
- **Sons du vallon** active une ambiance stéréo synthétisée localement. Le son s’arrête quand la page est masquée. Les oiseaux se taisent le soir.
- La brume du matin, les ombres de nuages, les matériaux assombris sous la pluie, le pollen et les lucioles accompagnent les saisons. Les rais de lumière utilisent le rendu détaillé.

## Premiers gestes

- **Vue** — sur écran tactile, glisse un doigt pour déplacer la carte. Avec tous les outils, pince et pivote à deux doigts pour zoomer et tourner autour de leur milieu. Les boutons à côté du conseil activent le déplacement ou la rotation et l’inclinaison à un doigt. Retouche le bouton actif pour revenir à ton outil. Sur ordinateur, glisse pour tourner, utilise la molette et le clic droit. Le viseur recentre la caméra.
- **Placement tactile** — les flèches changent l’orientation par pas de 45° et le curseur la règle au degré près. Touche pour poser ou maintiens 300 ms avant de glisser pour positionner une maison ou un accessoire. Un glissement immédiat conserve le dessin de l’emprise. Un deuxième doigt annule l’aperçu en cours.
- **Rotation** — dans Ajuster → Forme, touche la poignée verte pour pivoter de 45° ou glisse autour du centre. Pour un tracé, le pivot est le milieu entre ses extrémités.
- **Bâtir** — touche le sol ou étire une emprise. Deux maisons droites de même couverture posées côte à côte fusionnent si leurs bords sont proches et leurs centres alignés en profondeur.
- **Mur** — tire un segment droit ou dessine à main levée. Le même outil permet de tracer une clôture.
- **Tracer** — fais traverser un rempart par un chemin pour ouvrir une voûte. La traversée d’un étang devient une passerelle. Les promeneurs suivent les chemins assez longs.
- **Jardin** — plante des arbres et des fleurs, ajoute des rochers ou place des moutons au sec.
- **Relief** — élève, creuse ou aplanis le terrain. Le pinceau Étang abaisse le fond sous un niveau d’eau commun et permet de dessiner un ruisseau. L’eau est décorative.
- **Ajuster** — en mode Forme, déplace une maison par le toit, étire ses façades ou sélectionne un élément pour le régler. Pour changer une ouverture, sélectionne Fenêtre, Porte ou Mur plein et touche une travée de la façade avant ou arrière. Pour déplacer la cheminée, sélectionne Cheminée et touche un côté du toit.
- **Effacer** — touche un élément pour le retirer. Les flèches permettent d’annuler ou de rétablir les gestes, y compris un changement de carte, pendant la session.

Le soleil ouvre les réglages de saison, paysage, lumière et météo. Le carnet propose trois niveaux de rendu. Le mode économe réduit la densité de végétation et la résolution et désactive les ombres projetées.

## Installation

Ouvrir le fichier index.html ou servir la racine du Lab avec `python3 -m http.server 3000`. Aucun paquet à installer. Le rendu WebGL s’appuie sur la copie locale de Three.js sous [licence MIT](LICENSE-three.txt). Les modèles, textures de terrain et icônes sont produits par le code de Clairière.

La carte active est enregistrée automatiquement sous la clé `clairiere-v1`. Les copies nommées sont conservées séparément dans IndexedDB sur cet appareil et ce navigateur. Effacer les données du site supprime les sauvegardes. Le fichier photo ne contient pas la sauvegarde du village.

## Rendu 1.0.1

Les tuiles, pierres, feuillages et touffes d’herbe sont générés localement. Les ombres au sol, les reflets sur l’eau et la lumière des fenêtres suivent la scène. Les villages déjà enregistrés utilisent automatiquement ce rendu.

Dans **Carnet → Rendu**, choisis **Détaillé** pour profiter aussi des ombres de contact calculées en profondeur et du flou des plans éloignés sur WebGL 2. Le mode **Économe** conserve les détails de construction et réduit la densité du feuillage. **Auto** utilise ce mode sur petit écran ou lorsque le navigateur indique des ressources limitées.

## Test de régression

Depuis la racine du dépôt, lance `python3 tests/clairiere.py` et `python3 tests/clairiere_touch.py` avec Playwright Python et Chromium installés. Le test utilise un profil temporaire. Il vérifie entre autres les gestes, les modèles, l’import, la promenade et l’export vidéo.
