# Estran 2.16 · Atelier de sable

[Ouvrir Estran](https://jeremn.github.io/Lab/labs/estran/) · [Retour au Lab](../../index.html)

Un atelier de sable en 3D à modeler librement. Les dix îles, les cinq dioramas et le créateur de cartes sont accessibles dès la première visite. Les sauvegardes 1.6 et 2.0 restent utilisables.

## Construire sa plage

Pour réduire les calculs, ouvre **Paysages → Plage compacte**. Ce plateau 16 × 8 conserve la précision du sable. À la résolution de base, il utilise 161 × 81 cellules actives contre 161 × 121 pour la plage libre. Le solveur WebGPU de Next dimensionne ses tampons de simulation selon le rectangle actif. Les sauvegardes conservent le format commun.

Ouvre **Paysages → Plage libre** pour partir d’un plateau vierge. La mer entre uniquement par le bord est sur les cinq dioramas. Les autres cartes conservent leurs limites habituelles. **Annuler** restaure la scène précédente.

- Dans **Eau**, glisse avec **Chenal** pour creuser sans source. Prolonge jusqu’au rivage pour faire entrer la marée. **Rivière** installe une source au départ du tracé.
- Dans **Sable**, touche avec le **Râteau** pour des cercles ou glisse pour des sillons parallèles. La taille règle la largeur du geste.
- Dans **Bâtir → Décor**, choisis une falaise, un bosquet, des oyats ou un herbier et glisse pour les répartir. Les lanternes se posent une par une. Ajoute des murs et des tours pour construire ton fort.

Le Jardin des lanternes, la Rivière des pins et la Baie ouverte sont des exemples modifiables. L’ancienne île fortifiée reste dans le menu Ma plage.

## Eau calme et ressac en 2.16

Pour observer le rivage, choisir **Marée → Niveau fixe**, **Houle continue → Aucune** et laisser le temps défiler. Un léger ressac découvre le sable humide même au repos. Il reste dans la zone déjà mouillée et ne change ni les volumes ni l’érosion. Seules les cellules reliées à la mer par un passage en eau reçoivent ce mouvement. Une digue fermée protège donc aussi les bassins du ressac visuel.

La couleur et la transparence varient avec la profondeur et l’angle de vue. Les reflets suivent les petites rides. En **Détaillé** et **Ultra**, des grains sombres et des ondulations restent ancrés au fond. En **Ultra** avec WebGL 2, le rendu copie la scène juste avant de dessiner l’eau pour réfracter le sable, les objets et les poissons. Cette passe utilise un lissage des contours à l’écran et libère la texture lors du retour à un profil plus léger.

## Vagues destructrices en 2.15

Dans **Marée**, choisir **Tous les bords** et **Géante** pour mettre le fort à l’épreuve. **Dégâts sur les constructions** est coché par défaut pour les vagues ponctuelles. Décocher cette case pour préserver les pièces. **Annuler** juste après la vague restaure la plage d’avant le lancement.

Les deux premières tailles épargnent les pièces. À partir de **Moyenne**, les dégâts dépendent de la montée de l’eau et du courant au pied de chaque pièce. Les appuis tassés et les murs épais ou renforcés résistent mieux. Un mur effondré ouvre une brèche et le courant peut alors atteindre l’intérieur. Les rochers et les sources restent en place.

L’érosion du terrain et l’affaissement lent des constructions fragiles restent deux réglages indépendants. La houle continue seule ne déclenche pas les dégâts de choc.

## Vagues à la demande en 2.14

Dans **Marée**, choisir la **Provenance**, régler **Vague ponctuelle** sur l’une des cinq tailles et appuyer sur **Lancer la vague**. En pause, la vague attend la reprise. La houle continue et Océan vivant restent facultatifs. Changer la provenance après le départ ne dévie pas la vague en cours.

En eau profonde, la vague se propage plus vite. Près du rivage, elle ralentit et s’étale. La pente de la surface oriente les reflets et l’écume persiste brièvement au reflux. Pour comparer deux tailles, essayer la même plage à marée fixe et sans érosion.

## Sable moulé en 2.13.1

Les tours, remparts, arches et marches reprennent la teinte de la plage. Les grains restent ancrés sur les surfaces pendant la rotation de la caméra. Le sable fonce au contact de l’eau et du sol humide. Les bords des moules sont adoucis et les créneaux ont des hauteurs légèrement différentes.

À partir du profil Équilibré, de petits amas de sable apparaissent au pied des constructions. Ces dépôts sont décoratifs. Ils laissent les ouvertures libres et ne modifient ni les sauvegardes ni la simulation hydraulique.

## Escaliers et angles en 2.13

Oriente le haut d’un escalier fixe ou adapté vers un mur ou une tour sans flèche. Quand il arrive près du bord, les marches rejoignent le parapet et les créneaux laissent une ouverture en haut. Tourne l’escalier puis relâche pour recalculer la liaison. Supprimer le support rétablit l’escalier indépendant.

Les angles entre deux extrémités de murs reçoivent une finition arrondie. Aux croisements et sur les portions communes, une seule ligne de créneaux reste visible. Ces ajustements laissent intacte la digue sous les marches. Les chemins et les pavés conservent leurs arches traversantes.

## Remparts et vie du littoral · 2.12

- Place une tour au bout d’un mur ou relie deux remparts en T. Les créneaux laissent la place à la construction voisine et reviennent quand tu la retires.
- Dans **Bâtir → Escalier → Tracé**, choisis **Chemin** ou **Pavés**. Trace un segment à travers les deux faces d’un mur, de préférence perpendiculairement et à distance des tours et des extrémités. Une arche s’ouvre à la pose si le mur a assez de place pour les deux piliers. **L’eau peut passer sous cette arche.** Retire le chemin pour refermer la digue. Les croisements sont aussi recalculés au chargement des anciennes plages.
- **Ambiance → Vie du littoral** fait pousser des touffes et des fleurs au pied des constructions émergées à partir du profil Équilibré. En Détaillé et Ultra, les crabes ont des pinces articulées et les mouettes des rémiges individuelles.
- **Menu → Graphismes → Ultra** ajoute des ombres de contact et du flou de profondeur sur WebGL 2, y compris dans les captures. Les autres profils évitent cette passe de rendu.

## Raccords de digues · 2.11

Sous **Bâtir → Mur** ou **Courbe**, laisse **Aimant** coché et trace une digue jusqu’au flanc d’un autre mur. Les deux bouts du trait peuvent rejoindre une extrémité ou former un T à moins de 0,42 unité, y compris en tracé libre. Les murs parallèles décalés restent séparés. Décoche Aimant pour ménager une petite ouverture. Les raccords changent la longueur et l’orientation du nouveau mur dès l’aperçu. Le calcul de l’eau utilise la même géométrie à la pose.

Les murs déjà posés restent en place. Pour vérifier les raccords et l’étanchéité, lance `node joints.test.cjs`.

## Sable et courants · 2.10

Dans **Menu → Graphismes**, choisis **Détaillé** pour voir les rides du sable, les ombres au pied des constructions et les remous près des berges. **Ultra** ajoute des grains visibles en gros plan, de petites ondulations en relief et des réseaux de lumière animés dans les faibles profondeurs. L’image est suréchantillonnée si le budget de 2 560 pixels sur le plus grand axe le permet.

En automatique, Ultra est accessible après une période fluide sur les appareils à pointeur fin qui annoncent au moins huit processeurs logiques et plus de 4 Go de mémoire si cette donnée est disponible. Le mode manuel permet de le tester sur tous les appareils.

## Palette et outils illustrés · 2.9.1

Survole une icône, sélectionne-la au clavier ou maintiens le doigt dessus pour lire son rôle. La première rangée présente les familles et la seconde leurs outils. Le cercle corail indique l’outil actif.

Le **chevron en haut à droite** regroupe les plages, la palette, le son, les marées, la météo, la vue au ras du sable et les commandes de simulation. Sur tablette et téléphone, il contient aussi le recentrage et la photo. Touche la plage ou utilise Échap pour replier le volet.

La **palette de peintre**, entre le palmier et le son, donne accès à cinq sables et cinq eaux. **Auto** reprend les couleurs du paysage ou du plateau. Les couleurs, le grain, la transparence et le liseré d’écume sont visuels. Les réglages de marée et d’érosion restent indépendants. Les choix sont conservés avec la plage, y compris lors de l’export JSON.

Choisis **Granit**, **Grès**, **Récif**, **Oyats** ou **Herbier** puis touche le terrain, même sous l’eau. Ces décors laissent passer l’eau. Pour construire une digue, utilise **Bâtir → Mur**.

**Essayer la crique des Aigrettes** ouvre un plateau aménagé. **Annuler** ramène à la plage précédente pendant la même session. Pour la garder après rechargement, enregistre-la dans la bibliothèque avant de changer de plage.

## Orienter un escalier

Dans **Bâtir → Escalier**, touche le sable pour poser un escalier fixe ou glisse du pied vers la marche haute pour choisir son orientation. Pour le faire pivoter à nouveau, appuie sur une marche puis glisse autour du pied. La rotation est libre et conserve la longueur. Elle fonctionne aussi sur un escalier adapté quand le tracé libre est désactivé.

## Tracé libre

Choisir **Eau → Rivière** ou **Douve**, **Bâtir → Mur** ou **Escalier**, puis cocher **Réglages → Tracé libre**. Glisser sur la plage et relâcher pour valider tout le tracé. Une rivière crée une seule source au départ et descend le long des méandres. Pour fermer un rempart, revenir près du point de départ. Le tracé respecte la symétrie des murs et suit le relief pour les chemins, les pavés et les escaliers adaptés. Annuler retire le geste entier. Décocher la case pour retrouver le tracé droit.

## [Laboratoire 3.0](https://jeremn.github.io/Lab/labs/estran/#laboratoire) · mode facultatif

Le jeu ouvre l’atelier 2.16. Dans **Menu → Laboratoire 3.0**, lancer une expérience sur une copie de la plage. L’interface de suivi et l’historique se chargent uniquement à la demande. Pour un premier essai, prendre le Fort des marées, ouvrir le Laboratoire, sélectionner ×4 puis **Marée → Vague ponctuelle → Lancer la vague**. Choisir la couche Érosion et laisser passer quelques secondes.

- **Plage** montre le paysage. **Courants** affiche les flux. **Humidité** colore en bleu le sable humide. **Érosion** compare les altitudes à l’état initial de l’expérience. Le corail signale une perte, le turquoise un dépôt. Cette couche inclut aussi les glissements et les effondrements.
- Le curseur conserve les 32 derniers instants à deux secondes de simulation d’intervalle, soit environ une minute. Le déplacer suspend la simulation. **Reprendre** continue à partir de cet instant et remplace la suite. Les instantanés concernent le terrain, les ouvrages, l’eau et le climat. La faune décorative n’est pas enregistrée.
- **Accéléré** rejoue les instants conservés. **Vidéo** exporte cette séquence sans son ni interface via MediaRecorder, en WebM ou MP4 selon le navigateur. Les deux commandes nécessitent au moins deux instants. La cadence réelle dépend de l’appareil.
- **← Atelier** ou Échap retrouve la plage d’origine. **Garder** applique l’instant affiché au jeu. Cette opération peut être annulée. La fermeture de l’onglet abandonne l’expérience temporaire.

## Construction · 2.9

Dans **Éditer → Plans**, délimiter plusieurs pièces puis choisir **Déplacer le groupe**. Tourner et toucher la destination. Annuler suffit pour ramener tout le groupe. Les plans enregistrés présentent une vignette 3D. Dans les réglages de construction, la répétition radiale répartit jusqu’à huit exemplaires autour du centre. **Bâtir → Escalier → Réglages** permet de tracer un chemin, des pavés ou une volée de marches entre deux points. Le tracé se réajuste au terrain.

## Paysages · 2.8

Dans **Plages → Sur mesure**, choisir un archipel, des falaises, une crique, une mangrove ou un volcan. Le sol peut être sableux, tassé, boueux ou mixte selon l’altitude. **Lien** partage les paramètres et la graine. Le destinataire voit un aperçu et choisit de créer la plage. **Image de relief** utilise la luminosité d’une image locale étirée au format du plateau. Les pixels noirs sont immergés, le gris moyen est au niveau de la mer et le blanc marque les sommets. Pour partager un relief importé ou une création modifiée, exporter la plage en JSON.

## Océan vivant · 2.7

Dans **Marée**, cocher **Océan vivant** pour augmenter le marnage, animer les déferlantes et prolonger l’écume sur le sable. Une vague exceptionnelle revient toutes les 24 secondes de simulation. Si Érosion du rivage est active, le sable suit les courants et se dépose quand ils ralentissent. La surface reste une grille sans rouleaux en surplomb. Le mode est désactivé à chaque ouverture et ne fait pas partie des sauvegardes. Le terrain déjà remodelé est conservé.

## Performances · 2.6

Sur téléphone, commencer avec **Menu → Graphismes → Automatique**. Pour limiter le nombre d’images et la chauffe, cocher **Économie d’énergie**. Cocher **Afficher les FPS** pour comparer sur une même plage. Voir [Performances et graphismes](#performances-et-graphismes) pour les détails.

## Immersion · 2.5

Toucher **l’œil**, à côté de la pause. La caméra descend au niveau du rivage et les outils s’effacent. Glisser horizontalement pour tourner autour du centre de la carte, verticalement pour incliner la vue. Pincer ou utiliser la molette pour approcher. Le curseur **Hauteur** règle la distance au-dessus du sable ou de l’eau. **Atelier** ou Échap rétablit le cadrage précédent.

- **Soir** oriente la vue vers le couchant, choisit un ciel clair et fixe l’heure à 17 h 38. Ces réglages restent actifs après le retour à l’atelier. Toucher l’heure pour relancer le cycle ou changer la météo.
- Les reflets de lumière sur l’eau et le sable humide suivent le soleil. Le profil Fluide conserve le dégradé du ciel et le disque solaire, avec moins de détails dans le ciel.
- Le bouton photo fonctionne aussi depuis la vue basse. Pour photographier le fort au coucher du soleil, choisir **Menu → Fort des marées**, puis **œil → Soir** et l’appareil photo.
- Avec des écouteurs, essayer **Menu → Cascade des pins**. Activer le son puis tourner autour de la source. La balance stéréo suit la caméra et le niveau du ruisseau dépend de la distance à la source active la plus proche. La sortie reste mono quand le navigateur ne propose pas de panoramique stéréo.

## Architecture · 2.4

Ouvrir **Menu → Fort des marées** puis toucher le tablier du pont devant la grande arche. L’outil **Vanne** est déjà sélectionné. Une seconde pression abaisse le pont. Cette démonstration remplace la scène en cours et peut être annulée.

- Dans **Bâtir → Tour → Réglages**, choisir parmi six formes, dont le pentagone et le dodécagone. Choisir ensuite une terrasse, une flèche ou un donjon à étages. Le fanion s’adapte à la hauteur du sommet.
- Dans **Bâtir → Mur** ou **Courbe**, les façades lisses, les contreforts et les meurtrières conservent la fonction de digue.
- Dans **Ouvrages → Pont-levis**, glisser de la charnière à la rive opposée. Le tablier se lève et s’abaisse avec **Vanne**. L’eau passe sous le pont dans les deux positions. La pause permet de le basculer instantanément.
- Dans **Éditer → Plans**, choisir **Sélectionner sur la plage**. Tracer un rectangle autour des pièces à garder, donner un nom au plan et enregistrer. La sélection retient les pièces dont le centre est dans le rectangle. Pour réutiliser un plan, toucher son nom, ajuster l’orientation avec **Tourner**, puis toucher le terrain. Annuler retire tout le groupe en une fois.
- Les plans restent dans le navigateur de cet appareil. Ils reprennent les pièces et leurs réglages. Le terrain et l’eau restent ceux de la destination. Les tunnels creusent leur passage à la pose. Pour transférer une création complète, exporter la plage depuis la galerie.

## Vie du littoral · 2.3

Toucher l’heure pour ouvrir **Ambiance**. Activer **Vie du littoral** et régler l’heure sur 22 h 30 pour observer les lucioles sur le sable et les lueurs bleues dans les petits fonds. Revenir à midi pour repérer les bancs de poissons. Les courants influencent leur trajet et les poissons évitent les hauts-fonds. Pendant une forte tempête, les oiseaux et les poissons disparaissent. Sur le sable, les crabes s’écartent du pinceau.

La préférence est mémorisée sur cet appareil. La faune est décorative et ses positions ne sont pas sauvegardées. Le profil Fluide limite le rendu à deux bancs de quatre poissons et 42 points lumineux, contre quatre bancs de six et 96 points pour les autres profils.

## Cascade des pins · 2.2

Ouvrir **Menu → Cascade des pins**. La marée est fixe et l’érosion désactivée sur cette carte. Dans **Ouvrages → Vanne**, toucher la source en amont pour couper ou rétablir le débit. Observer la chute et les remous depuis le pont en tournant la caméra. Annuler restaure la plage précédente.

- Dans **Eau → Rivière**, glisser du haut du terrain vers le rivage. Le tracé creuse un lit droit et pose une source au départ. Pour un parcours sinueux, creuser à la main et poser une source seule.
- Avec **Pompe**, glisser du point de prélèvement bleu vers la sortie jaune. La pompe peut remonter l’eau tant que la prise reste immergée. Choisir le débit dans Réglages avant de poser une pompe, une rivière ou une source.
- Tracer un **Seuil** entre les deux berges pour retenir l’eau. La cote choisie avant la pose est une altitude par rapport au niveau moyen de la mer. Seule l’eau qui dépasse cette cote peut franchir le barrage. Choisir une cote au-dessus du lit.
- Sélectionner **Tempête** dans Ambiance pour renforcer les vagues, le vent et la pluie. Les bassins fermés reçoivent la pluie.
- Utiliser la pause ou la barre d’espace pour suspendre la simulation tout en continuant à construire. Les vitesses vont de ×0,5 à ×4. Le moteur limite chaque image à 0,2 seconde de simulation, ce qui peut réduire l’accélération sur un appareil lent.

## Sculpture · 2.1

Dans **Sable → Ajouter → Réglages**, choisir du sable sec, du sable humide ou de la boue. La boue retient davantage l’humidité. La dureté règle la netteté du bord du pinceau. **Relief** crée une falaise ou des terrasses à l’altitude choisie. Les crabes laissent des traces que l’eau efface.

**Moule** propose étoile, coquillage, anneau et pyramide. Choisir **Copier un relief** puis toucher la zone à prélever. Le moule personnel reste disponible pendant la session. Régler la taille, la rotation et le sens de l’empreinte avant de toucher sa destination. Les empreintes déposées sont enregistrées avec le terrain.

## Essayer le Fort des marées

Choisir **Menu → Fort des marées**. Dans **Ouvrages → Vanne**, toucher la traverse de l’écluse à droite du fort. Le témoin vert indique que la mer communique avec les douves. Fermer au flot, passer à marée basse puis rouvrir pour observer le reflux. Cocher **Marée → Montrer les courants** pour afficher les flèches. Annuler permet de revenir à la plage précédente.

## Prise en main

- Glisser sur le sable pour ajouter de la matière, creuser ou lisser. La taille règle le rayon du pinceau et l’échelle des constructions.
- Poser une tour, une arche, un escalier ou un fanion sur le sable émergé. Dans Décor, choisir un fanion puis toucher une tour pour la pavoiser ou changer sa couleur.
- Tracer un mur en glissant entre deux points, même dans l’eau. Utiliser Tourner ou la touche R pour orienter une pièce.
- Retirer une construction en la touchant avec l’outil Retirer. Annuler et rétablir avec les flèches ou Ctrl/Cmd Z et Maj Ctrl/Cmd Z.
- Pour tourner autour de l’île, utiliser Caméra, le bouton droit ou deux doigts. Pour zoomer, pincer ou utiliser la molette.

## Atelier de construction

La flèche replie la barre de commandes. Les réglages disponibles dépendent de l’outil sélectionné.

- **Sable** propose une intensité de pinceau réglable. Dans **Eau**, glisser avec Douve pour tracer une coupe rectiligne à la profondeur choisie.
- **Bâtir** permet de personnaliser la hauteur des murs, des tours et des arches, les créneaux, l’épaisseur des murs et la forme des tours. Glisser pour fixer la longueur des ouvrages. La taille règle l’échelle. Le mode Courbe assemble des tronçons indépendants. Activer Continuer le rempart pour reprendre au dernier point, puis toucher Fin. L’alignement aimante les extrémités. La symétrie duplique les pièces par rapport à l’axe central de la carte.
- **Ouvrages** comprend pont, tunnel, aqueduc et écluse. Le tunnel creuse un passage et l’habille d’une voûte rectangulaire. Le terrain est une grille de hauteurs, donc le jeu ne gère pas plusieurs couches de sable superposées. Retirer le tunnel laisse la tranchée. Un aqueduc relie deux cases et transfère de l’eau selon leur différence de niveau, sans réservoir intermédiaire. Les écluses ont une position ouverte et une position fermée.
- **Éditer** permet de déplacer ou copier une pièce en touchant d’abord la pièce puis sa destination. Tourner change son orientation avant la pose. Les modifications restent annulables pendant la session.

## Paysages

Ouvrir **Ambiance → Paysage** ou **Plages → Sur mesure** pour choisir le lagon tropical, la baie boréale, l’anse fleurie ou la côte volcanique. L’eau et les arbres locaux suivent le paysage. Sur une carte sur mesure, la teinte de sable choisie est conservée. Le menu Décor donne aussi accès aux pins, aux arbres en fleurs, aux colonnes de basalte et aux fleurs.

## Performances et graphismes

**Menu → Graphismes** propose Automatique, Fluide, Équilibré, Détaillé et Ultra. En mode automatique, le profil initial dépend des indications de mémoire, du nombre de processeurs logiques et du pointeur tactile. Le navigateur mesure les intervalles entre images par périodes de 1,2 seconde. La qualité baisse après deux périodes lentes ou une période très lente. Si le profil Fluide reste lent, le jeu peut abaisser la résolution à 90 %, 80 % ou 70 % par axe. La qualité remonte par paliers après huit périodes fluides. Les réglages manuels gardent leur résolution.

**Économie d’énergie** limite le rendu à 30 images par seconde. En mode automatique, elle démarre sur Fluide et évite les remontées de qualité. Le réglage est conservé sur cet appareil. La pause suspend le rendu quand la vue reste immobile. Les interactions et les modifications restent visibles. Masquer l’onglet suspend la simulation et coupe le son.

Le menu indique **Physique en parallèle** lorsque le calcul de l’eau, des courants et de l’érosion utilise un Web Worker. La grille de 161 × 161 cases avance par pas de 1/60 s, regroupés par six ou douze en temps normal. Ultra recalcule les flux deux fois par pas (120 Hz de simulation) et peut afficher les résultats tous les trois pas, soit 20 mises à jour par seconde à vitesse normale. Le navigateur réutilise un tampon de transfert et ignore les résultats antérieurs à une modification. **Physique locale** utilise le même modèle sur le fil principal si le worker est indisponible, notamment si la page est ouverte directement depuis un fichier. Pour utiliser le worker après décompression, servir ce dossier en HTTP, par exemple avec `python3 -m http.server 8000`, puis ouvrir [localhost](http://localhost:8000/).

Le menu permet d’afficher les FPS et de basculer en plein écran sur les navigateurs compatibles. Les pièces répétées utilisent un niveau de détail réduit à distance. Les profils modifient la résolution du rendu, les ombres, les reflets et la densité de pluie visible. La grille, les sauvegardes et la cadence de pluie et d’érosion sont communes aux profils. Les trajectoires peuvent varier avec la précision des courants. Les gestes rapprochés sont regroupés pour limiter les écritures de sauvegarde. Sur un téléphone qui chauffe, essayer Fluide.

## Eau et sable

- **Seau** prélève de l’eau en touchant une surface mouillée puis la verse au prochain toucher. Le seau transporte un volume limité. Le remplissage, le versement et le tassement sont annulables.
- **Tasser** consolide le sable humide émergé. Le sable tassé fonce et résiste mieux au glissement et à l’érosion. La submersion et la sécheresse diminuent sa résistance. Le séchage dépend de l’ensoleillement, des nuages, du vent et de la pluie.
- Dans **Marée**, choisir des vagues calmes, une houle douce ou des vagues fortes. Choisir la provenance de la houle et l’amortissement de l’écoulement. Les oscillations se propagent depuis les bords. L’écume réagit aux courants en eau peu profonde. Le modèle à hauteur d’eau unique ne simule pas de rouleaux en trois dimensions.
- **Constructions fragiles** est désactivé par défaut. Les tours et arches inondées ou privées de soutien s’affaissent et finissent par laisser un tas de sable. Le compactage de leurs appuis ralentit les dégâts. Les murs font barrage tant qu’ils tiennent debout.

## Plages sur mesure

Dans **Plages → Sur mesure**, choisir un carré, un paysage ou un plateau allongé. Les douze terrains proposés vont du sable plein au volcan. On peut aussi importer une image de relief. L’aperçu indique le relief et les zones basses à marée moyenne. Une cuvette isolée peut rester sèche dans la simulation.

Pour démarrer à plat, choisir **Sable plein**, mettre le relief à zéro et laisser les décors désactivés. Creuser depuis le bord sous le niveau de la mer pour alimenter un canal. Les quatre côtés du plateau échangent de l’eau avec la mer. La grille de 161 colonnes comporte 161, 121 ou 81 rangées actives selon le format.

La teinte du sable est visuelle. La graine détermine les variations du relief, du tracé et des décors. Elle n’a aucun effet sur le sable plat sans décor. Les sauvegardes et exports conservent la carte modelée, son format, sa teinte et le fond.

Pour atteindre les coins, choisir **Caméra → Déplacer** ou maintenir Maj en glissant. Le bouton de recentrage rétablit la vue d’ensemble. En cours de geste, les outils s’effacent pour dégager la vue.

## Plages et sauvegardes

Toucher **Plages** en haut à gauche. Les dix îles, les cinq dioramas sont disponibles immédiatement. Le lagon communique avec la mer, tandis que le bassin de l’atoll fermé dépend de la pluie ou d’un chenal creusé à la main.

Dans **Créations**, nommer puis sauvegarder une plage pour créer une copie locale avec sa vignette. La galerie utilise IndexedDB. Exporter télécharge la scène actuelle au format `.estran.json`. Envoyer le fichier à un autre joueur, qui pourra choisir Importer. Le bouton Partager apparaît si le navigateur accepte le partage de fichiers JSON. Les fichiers contiennent le relief, les objets, l’eau, l’humidité, la marée et les options de physique. L’ambiance et la caméra restent propres à chaque appareil. L’import accepte les fichiers de 3 Mo maximum et jusqu’à 1 500 objets.

## Sculpture et précision

Dans **Lisser → Aplanir**, glisser depuis un point de référence pour reproduire sa hauteur. **Menu → Outils de précision** propose un pinceau carré, une grille magnétique de 0,25 unité et une rotation par pas de 15°. Dans le panneau de marée, **Sable meuble** active le glissement des pentes abruptes. Le sable humide tient mieux. Ce réglage est désactivé au départ.

## Ambiance et mode photo

Toucher l’heure sous la marée pour ouvrir Ambiance. Le cycle complet dure quatre minutes. Déplacer le curseur pour fixer l’heure. Les ombres suivent le soleil et les fenêtres des tours s’allument la nuit. En météo variable, le ciel évolue toutes les 32 secondes. La pluie humidifie le terrain et remplit progressivement les creux. Les points bas sont repérés en calculant le seuil le plus bas accessible depuis chaque case jusqu’à la mer, en tenant compte des murs. Les pentes drainées absorbent la pluie. Les enceintes entièrement murées ont une limite de 0,85 unité de profondeur ajoutée par la pluie. Le calcul du seuil est renouvelé après les travaux et, en cas d’érosion continue, une fois par seconde.

Activer les sons du rivage pour entendre le ressac, les sources, le vent et la pluie synthétisés avec Web Audio. Le bouton haut-parleur coupe ou réactive le son. Quitter ou masquer l’onglet arrête les sons. Au retour, toucher le haut-parleur pour les relancer.

L’appareil photo ou la touche P fige la scène. Glisser pour tourner, pincer ou utiliser la molette pour zoomer. Enregistrer le PNG exporte la vue à la résolution de rendu sans les commandes. Retour, P ou Échap réactive l’outil précédent.

## Décor et vie du rivage

Dans Décor, choisir un fanion, un palmier, un parasol, un coquillage, une étoile de mer, une pile de galets ou du bois flotté. Régler la taille et l’orientation avant de poser l’objet. Les crabes se promènent sur le sable, les oiseaux survolent la plage et les fanions ondulent.

Les plages sauvegardées conservent leurs objets. Pour voir la nouvelle scène, choisir Fort des marées dans le menu. Annuler permet de revenir à sa plage pendant la même session.

## Marées, chenaux et érosion

Le bouton sous la barre de commandes indique la marée. Choisir un cycle de 90 secondes, une montée vers la pleine mer, une descente vers la basse mer ou un niveau fixe. Fixer le niveau laisse les courants se stabiliser. L’érosion est désactivable séparément.

Creuser un bassin dans les terres le laisse sec, même sous le niveau de la mer. Ouvrir un chenal suffisamment profond depuis le rivage laisse l’eau avancer vers le bassin. Au reflux, l’eau peut rester piégée derrière un seuil. L’outil Ajouter permet de dresser une digue. Pour fermer un chenal avec l’outil Mur, relier les deux berges en prolongeant le mur sur le sable sec. L’eau contourne les extrémités libres. Retirer un tronçon rouvre le passage.

Les murs et les écluses fermées bloquent le courant. Les arches laissent passer l’eau. Les fondations suivent le terrain même si on creuse sous le mur. La simulation retire l’eau sur l’emprise du mur à la pose et conserve celle du bassin. Les vagues ne passent jamais par-dessus les murs, même à marée haute.

La simulation transporte de l’eau entre les cases voisines d’une grille de 161 × 161 points. Le sable humide sèche progressivement. Les courants déplacent un peu de sable des berges vers les cases immergées. Le modèle ne simule pas la nappe phréatique. Le sable ajouté dans l’eau remplace une partie de celle-ci.

Le navigateur conserve la plage, la marée et l’eau des bassins si le stockage local est disponible. Les anciennes plages sont reprises en remplissant uniquement les zones reliées à la mer. Les 35 dernières actions sont annulables pendant la session.

Pour vérifier l’écoulement sans navigateur, exécuter `node hydro.test.cjs` dans ce dossier.

Le projet utilise WebGL et une copie locale de Three.js 0.160.1, sous [licence MIT](LICENSE-three.txt). Les modèles, textures et effets sont générés par le code de l’expérience.
