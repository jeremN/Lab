# Lab

[Accueil](index.html) · [Étoffe 1.0](labs/etoffe/) · [Florilège 0.1](labs/florilege/) · [Miso Patchwork 2.9](labs/patchwork/) · [Îlot 0.4](labs/ilot/) · [Havres 11.4 · Passe des brumes](labs/havres/index.html?brume#large) · [Vélins 3.0](labs/velins/) · [Miso 12.1](labs/miso/dix/) · [Estampe 5.0 · Sept tableaux](labs/estampe/) · [Miso 5.2 · Chat de poche](labs/miso/index.html) · [Épreuves 6.0 · Studio](labs/epreuves/studio.html) · [Alcôve · Visiter le Lab](labs/alcove/visite.html) · [Sillage](labs/sillage/index.html) · [Les Îles d’Ambre](labs/iles-ambre/index.html) · [Strates 3.0](labs/strates/index.html) · [Strates Worlds 5.1](labs/strates-worlds/index.html) · [Estran 2.16](labs/estran/index.html) · [Laboratoire 3.0](labs/estran/index.html#laboratoire) · [Clairière 4.0](labs/clairiere/index.html)

Ouvrir `index.html` dans un navigateur ou servir la racine du dépôt avec `python3 -m http.server 3000`. Aucun paquet à installer.

## Étoffe

[Étoffe](labs/etoffe/) permet de tirer le tissu au doigt, de modifier les pans du patron et de tester le tombé de neuf matières sur un mannequin en mouvement. Dans Galerie, ouvrez la [collection de sept tenues](labs/etoffe/collection.json) puis lancez le défilé. Les modèles sont enregistrés dans le navigateur. [Fonctionnement et limites de la simulation](labs/etoffe/README.md).

## Miso Patchwork

Dans **L’île**, choisissez le potager, la rivière, le fourneau ou la maison. Touchez deux fois un carré pour semer puis arroser. La récolte est prête huit secondes plus tard, même si vous quittez le jardin. Pour pêcher, attendez que le bouchon plonge et touchez à nouveau. Le mode détente double le délai.

Une courge est offerte pour la première commande de Nori. Chaque recette découverte allume une lanterne. Les six recettes débloquent quatre accessoires et la fête des lucioles. Les ingrédients sont décomptés uniquement à la fin de la fournée. Le potager propose aussi un fruit arc-en-ciel par tranche de trois récoltes dans Florilège sur le même navigateur, sans modifier cette sauvegarde.

Les coutures, les fournées et le carnet de l’île ont chacun une entrée dans le coffre du Lab. Pour reconstruire les [accessoires Blender](models/patchwork/camp.py) depuis la racine, lancez `CAMP_BLEND=/tmp/camp.blend blender -b --python-exit-code 1 -P models/patchwork/camp.py`. Lancez les tests avec `node --test tests/ile.mjs`, puis `python tests/patchwork.py` avec le Lab servi sur le port 8175 et Playwright installé.

[Le fourneau](labs/patchwork/feu.html) est accessible par la flamme. Maintenez la poêle ou le bouton, puis relâchez dans le vert. Trois réussites terminent la fournée. Touchez chaque chat pour le caresser. Le compteur local est indépendant du jardin. Pour reconstruire la scène et ses modèles, utilisez `PATCH_BLEND=/tmp/Fourneau.blend blender -b --python-exit-code 1 -P models/patchwork/fourneau.py` depuis la racine du Lab. Les chapeaux sont tressés dans Blender. Les fibres, les iris animés, les reflets, le feu, la vapeur et les mouvements sont ajoutés en WebGL.

[Miso Patchwork](labs/patchwork/) est un petit monde en tissu. Guidez le chaton jusqu’aux boutons rouges pour coudre 18 nouvelles pièces. Touchez pour marcher, glissez pour tourner, pincez ou utilisez la molette pour zoomer. La loupe lance le trajet vers le prochain bouton. La fleur permet de poser et retirer des décorations. Touchez l’astre pour alterner jour et nuit. Touchez une des cinq bobines du paysage pour lancer une pelote. Effleurez une fleur ou un pompon pour en faire jaillir des étincelles, ou touchez la rivière pour faire onduler le satin. La progression, les décorations et la lumière sont enregistrées localement dans `lab.patchwork.v1`, indépendamment de Miso.

Les maillages du [petit atelier Blender](models/patchwork/atelier.py) sont fournis dans le jeu. Pour les régénérer depuis la racine, lancer `blender -b --python-exit-code 1 -P models/patchwork/atelier.py` avec Blender 4.3. Le fichier de travail Patchwork-atelier.blend est alors créé à la racine. Le jeu réutilise Three.js fourni avec Clairière. Servir le Lab en HTTP pour charger les modules et les modèles.

## Valbrume

[Valbrume 0.1 · Le gué aux lucioles](labs/valbrume/) est un petit RPG en pixel art à défilement horizontal. Iris doit rendre le vent au moulin. Touchez le décor ou utilisez les flèches pour marcher. Le bouton du bas conduit à la prochaine étape et permet de parler aux habitants. Pendant le duel, frappez ou parez pour gagner des notes, puis faites sonner la cloche. La progression se conserve dans le navigateur à chaque étape, hors combat. Le bouton Rejouer relance la quête.

## Nouveautés du Lab

**[Sillage RTS 14.0](labs/sillage/rts/?campagne=1)** — Au quai, le curseur rapproche la caméra de la coque. Silence coupe la propulsion et le tir sans annuler l’ordre en cours. Le radar porte à 3 400 km avant modificateurs et révèle votre position à 5 500 km. Un survol vise la tangente de la lune puis coupe les moteurs. Surveillez la trajectoire, une approche trop rapide ou un départ mal placé peuvent conduire à une collision. Aborder demande une cible détectée à 45 % de coque ou moins, une distance inférieure à 42 km et une vitesse relative sous 800 m/s. Les coups au but donnent de l’expérience. Le quai et les infirmeries soignent les blessés.

Dans le hangar, les cales des stations accélèrent la construction. Ouvrez deux fronts pour exporter le minerai des soutes ou automatiser le fret de métal. Le rendement du minerai dépend des stocks et des fonderies. Tenir la majorité des relais dans trois systèmes pendant 600 secondes attribue l’hégémonie. Les campagnes locales continuent.

**[Flottaison 13.0](labs/flottaison/)** — Haute mer envoie une chaloupe vers une cité abandonnée. Prévoyez deux carburants et trois relèves hors ouragan. Les chocs latéraux avec la glace peuvent rompre une amarre. Une soudure protège la liaison de ce choc.

**[Clairière](labs/clairiere-next/) et [Faubourgs](labs/faubourgs/)** — Dans Jardin, placez un Marché ou une Cour fleurie près du bout d’un chemin. Les passants s’y arrêtent en journée.

**[Miso 13.0](labs/miso/dix/)** — Dans Jouer, essayez Cache-cache. Le chat se glisse derrière le bouton et bondit. Les deux chats du mode Duo se repoussent légèrement au contact.

## Saisons et routes planétaires

[Tournesols](labs/tournesols/) est un champ peint par le programme, en plein écran, qui suit le soleil à l’heure de l’appareil. `soleil.js` calcule la vraie position du soleil et de la lune : la ville vient du fuseau horaire, sans géolocalisation ni réseau. Hors de sa liste de villes, le calcul est approximatif. Le jour, chaque fleur vise le soleil au bout de sa tige ; la nuit, elle baisse la tête et revient vers l’est. On peut tirer le soleil, régler l’heure, accélérer la journée, ou ouvrir `?heure=07:30`. La peinture (`labs/ui/tournesols/fleurs.js`) est partagée avec l’expérience UI.

[Estampe](labs/estampe/) propose sept paysages tactiles en 3D. Balayez la neige, dessinez un cours d’eau, déplacez le soleil ou couchez les blés. Attirez aussi les carpes, éclairez les façades du village ou secouez les feuilles du bois. Le curseur modifie la palette en continu. Encrier ouvre [le jardin des encres](labs/estampe/jardin.html). Clairière Next et Faubourgs utilisent leurs options de papier existantes pour activer le lavis.

[Sillage 25.3](labs/sillage/) et Nacre partagent trois couches de poussière projetées à des profondeurs différentes, une seule sur les petits écrans du RTS. Les capteurs du RTS perdent jusqu’à 48 % de portée dans une poche ionisée. Au quai, le hangar permet de choisir des spécialistes pour les capteurs, le refroidissement ou la consommation d’ergols.

Dans la campagne, ouvrez **Objectif → Comptoir**. Choisissez un port, puis vérifiez la date de départ, la durée de vol et le prix de vente. Une seule cargaison peut être en route par système. Les Nomades pillent 58 % des ventes sans escorte. Le Directoire confisque la contrebande, même escortée. Pour intervenir, chaque faction doit contrôler un relais incontesté à l’arrivée et ne pas être sous pacte. La demande remonte tous les 400 jours commerciaux. Les résultats figurent dans le journal.

Les cargos suivent des transferts de Hohmann entre orbites circulaires coplanaires autour d’une étoile fictive. Une seconde de campagne représente un jour commercial. Les batailles gardent leur propre échelle en kilomètres et secondes. Les routes entre étoiles restent accélérées. Test des rendez-vous orbitaux et des ventes avec `node tests/sillage_comptoir.mjs`.

## Sillage RTS et Miso

[Sillage RTS 14.0 · Nacre](labs/sillage/rts/?campagne=1) démarre en pause. Vous commandez la Ligue de Nacre face au Directoire et aux Nomades. Le Directoire vise Traverse et défend sa base. Les Nomades privilégient les relais peu défendus. Chaque faction finance ses renforts avec les revenus de ses relais.

1. Épervier est déjà sélectionné. Touchez **Sélect. → Rempart → 2 Forge → ×100**. Pour prendre un relais, maintenez une unité de combat à moins de 370 km et sous 1,6 km/s de vitesse relative pendant 90 secondes. La présence de deux factions suspend la capture et les revenus. Forge rapporte 9 t/s et les autres relais 5 t/s.
2. À deux relais, choisissez **Fonderie** pour tenir Forge 360 s et gagner 24 kt, ou **Brèche** pour prendre Veille ou Bastion, réparer votre flotte et retarder les prochaines décisions adverses de 600 s. Relancez le temps après votre choix.
3. Gardez trois relais sans contestation pendant 480 s. Un rival qui en tient trois pendant 900 s gagne. La Ligue perd aussi après 720 s sans relais, ou si elle perd sa flotte et son réseau sans pouvoir construire de renfort.

Touchez l’objectif pour consulter la situation, les alertes et le journal. La campagne se sauvegarde dans ce navigateur toutes les 30 secondes simulées et à la fermeture de la page si le stockage local est disponible. La reprise se fait en pause. Le [vol libre](labs/sillage/rts/) reste indépendant.

Tests de campagne avec `node tests/sillage_campagne.mjs` et `python3 tests/sillage_campagne.py` (Chromium et Playwright).

**Commandement** — Au quai, choisissez une coque et un capitaine, puis équipez le vaisseau. Une conversion coûte 4 000 unités de métal. Un ordre direct rend la main au joueur. Essaim lance deux chasseurs au contact. En observation, Auto suit les combats et relance le temps si nécessaire.

**Routes stellaires** — Touchez l’objectif puis **Carte galactique · Transfert**. Désignez une des neuf autres étoiles, cochez les bâtiments et vérifiez le coût en ergols. **Transférer** envoie la flotte. **Voir** change de point de vue. Relancez le temps sur un front actif pour faire avancer tous les transits. Atlas reste dans son système. Un porte-aéronefs emmène son aile. Les coques gardent leurs dégâts et munitions. Une station peut recevoir un dépôt ou une fonderie dans le hangar.

**Traversée 3D** — Après le transfert, touchez ◉ devant le trajet. Faites glisser sur la vue pour tourner et réglez la vitesse du temps. Fermer remet la simulation en pause. Les convois adverses qui se croisent sur une même liaison échangent une salve automatique. Les pactes suspendent les nouveaux départs de renforts de la faction pendant 600 s. Le fret transfère 5 kt vers un autre front ouvert. En cas de blocus à l’arrivée, le métal retourne à la source.

Les dix fronts sont accessibles dès le départ. La simulation des systèmes ouverts se poursuit tant que le jeu tourne, sauf aux choix de campagne et sur les fronts terminés. Les renforts ennemis peuvent être interceptés à leur arrivée sur le front visé. Les capteurs de Vigie ont une portée doublée. Les premières parties de Nacre, Ambre et Cendre sont importées en conservant les anciennes clés. Gardez un seul onglet de jeu actif.

Tests de transfert avec `node tests/sillage_galaxie.mjs` et `python3 tests/sillage_galaxie.py` depuis la racine.

**Sauvegardes** — Sur l’accueil, fermez d’abord les jeux, puis ouvrez Sauvegardes. Copier conserve un point de reprise local par partie compatible. Restaurer recharge cette copie. L’export JSON est une archive de données sans import de fichier.

**Hangar et industrie** — Sélectionnez une coque puis **Quai 07 → Hangar 3D · Industrie**. Faites glisser la coque pour l’inspecter. Les livrées sont gratuites. Changer de moteur, de blindage ou de batterie coûte 2 kt par emplacement. Le rail rapide espace les tirs de missiles, la batterie missiles ralentit le rail. Atlas reste civil. La simulation se met en pause dans le hangar.

- Le chantier II accélère les nouvelles constructions pour 15 kt. Chaque station coûte 10 kt et ajoute 3 t/s. Elle répare les alliés dans un rayon de 240 km tant que le relais reste sous contrôle et sans contestation.
- Après la conquête d’un deuxième relais, choisissez la liaison dans le hangar. Atlas charge à Rade puis livre 12 kt à destination et repart. Un blocus le renvoie au quai. Prévoyez une escorte et surveillez le carburant.
- Le bouton **◉** passe en observation 3D. Changez de coque ou de cadrage sans toucher aux ordres. Les tirs sont automatiques. Utilisez les commandes de temps pour lancer la simulation et **Carte** pour reprendre la main.

**Commandes communes.** Sélectionnez une coque, touchez une destination, puis choisissez ×20. Un appui long suivi d’un glissement fixe la vitesse à l’arrivée. « Suite » met les ordres suivants en attente et « Dériver » coupe la propulsion.

- « Sélect. » permet de composer un groupe. « Flotte » sélectionne toutes les unités alliées encore en service. Choisissez ligne, delta ou colonne avant de placer le rendez-vous. La synchronisation vise une arrivée commune sur les ordres sans vitesse finale. Elle dépend de la poussée, du relief orbital et des dégâts.
- « Orbiter » propose cinq inclinaisons. Touchez un astre ou maintenez puis glissez pour choisir le rayon. Les destinations libres restent sur le plan de référence. Les lunes suivent des éphémérides circulaires inclinées et exercent une attraction en trois dimensions. Les prévisions de 40 minutes ignorent les dégâts.
- La vue 3D démarre en perspective. Glissez pour tourner, pincez ou utilisez la molette pour zoomer. Glissez à deux doigts ou avec le bouton droit pour déplacer le cadrage. « Coque » suit le vaisseau, « Trajectoire » élargit la vue et ⊙ revient au système. « 2D » retrouve la carte tactique. Les positions et distances sont simulées en kilomètres. Les coques ont une taille minimale à l’écran pour rester visibles à grande distance. Un astre peut masquer une unité. La carte 2D donne accès à ces contacts.
- Les tirs sont automatiques. Utilisez ➤ pendant une salve pour suivre un missile à ×1. Les canons électromagnétiques tirent des projectiles balistiques. Les défenses rapprochées ont un temps de recharge. Les impacts sont classés par direction en trois secteurs. Les brèches provoquent une fuite, les coups à la proue endommagent les batteries et les atteintes au réacteur diminuent la poussée. La rupture de coque produit des fragments visuels.
- Pour lancer une première rotation, sélectionnez **Atlas → Quai 07 → Fer 01**, puis ×100. Le vaisseau extrait jusqu’à 36 kt, rejoint le quai et y décharge le minerai. Les autres bâtiments peuvent transporter 6 kt. Le stock de chaque gisement est limité. Fer 02 est plus exposé aux interceptions. Le menu du quai donne accès aux caméras du chantier et des deux gisements.
- Sélectionnez une unité de combat puis **Quai 07 → Rejoindre Atlas** pour recevoir des ergols et des missiles à faible vitesse relative. Les transferts réduisent la cargaison d’Atlas. « Réparer au quai » restaure aussi la coque, le réacteur et les réserves. Les ordres logistiques concernent uniquement l’unité active.
- Le chantier démarre avec 20 kt. Une corvette coûte 18 kt et prend 180 secondes de simulation. Un croiseur coûte 48 kt et prend 420 secondes. Le métal est réservé au lancement, avec une seule construction simultanée et six alliés actifs au maximum. Le renfort rejoint la flotte au quai. Les stocks sont propres à la partie en cours.
- Test de logistique avec `node tests/sillage_logistique.mjs`.
- Test de simulation avec `node tests/sillage_rts.mjs` et de caméra avec `python3 tests/sillage_rts_camera.py` (Chromium et Playwright).

[Miso 12.1 · Mouvement](labs/miso/dix/) utilise des surfaces 3D générées directement dans le navigateur. Le regard précède le virage, la queue accompagne le bassin avec un léger retard et les deux pattes avant amortissent le bond l’une après l’autre. Les pattes arrière restent déployées à la réception, reviennent sous le bassin en décalé et gardent leur point d’appui pendant le freinage. Chaque omoplate suit sa patte. Le galop alterne des appuis décalés et une suspension basse. Sur les longues traversées, Miso conserve son élan entre les bonds. Le thorax, la taille et le bassin accompagnent les changements d’appui avec un décalage progressif. Touchez deux endroits à la suite pour changer la trajectoire en plein bond. Lancez la pelote ou faites-la glisser. Miso se ramasse sur ses pattes, frétille et bondit. Il peut manquer son premier saut ou renvoyer la pelote d’un coup de patte avant de la transporter dans sa gueule et de la reposer. Touchez-la pour la relancer ou touchez le sol pour la libérer. Dans **Jouer**, activez **Duo** pour inviter le second chat et **Rapporte** pour ramener la pelote à son point de départ. Caressez la tête ou le dos. **Son** active le ronronnement. La fréquence des jeux et des caresses est mémorisée localement pour chaque pelage. Le choix du pelage est partagé avec la 9.1. [Voir la capture](labs/miso/dix/duo120.webp).

[Miso 9.1 · Version précédente](labs/miso/six/) propose deux pelages sur le même squelette. « Roux » ou « Noir » change la robe et mémorise le choix. Étirement et bâillement, roulade et sommeil complètent les poses de base. Choisissez « Pelote » pour lancer la balle en la faisant glisser, puis touchez le sol pour arrêter le jeu. Touchez le sol pour faire bondir Miso vers votre doigt. Dix poses rythment le bond. Une nouvelle touche raccourcit la réception sans changer la trajectoire en plein vol. [Voir les bonds](labs/miso/six/bond91.webp). Les grands trajets se font en plusieurs bonds. À la course, les pattes arrière poussent le corps en suspension et les pattes avant amortissent la réception. Miso reste debout un instant avant de se rasseoir. Une fois le suivi activé, il suit aussi les déplacements de la souris. Marche et Course lui font traverser l’écran et faire demi-tour. Les 36 articulations sont pilotées par `squelette.mjs`. Pour recréer le fichier Blender et le maillage, lancez `blender -b -t 4 --python-exit-code 1 -P model.py` dans `labs/miso/six` avec Node.js 24 disponible. Les huit animations de démonstration sont générées avec le même code que dans le navigateur. [Voir la promenade](labs/miso/six/promenade90.webp). Les appuis se calculent pendant le déplacement avec un cycle propre à chaque allure. Les pattes compensent le déplacement du corps jusqu’au lever, dans la limite de leur extension. Les mouvements de la tête et du dos accompagnent les virages. Le contour utilise une passe GPU.

Le [rig Blender](labs/miso/six/Miso.blend) et les données web se régénèrent avec `blender -b -P labs/miso/six/model.py`. Les corrections procédurales du navigateur se trouvent dans `appuis.mjs`. Vérifiez les contacts avec `node tests/miso_appuis.mjs`. WebGL requis.

Servez ces deux expériences en HTTP. Les prototypes sont indépendants et ne lisent ni ne modifient les sauvegardes des jeux existants.

## Jeu mobile et reprise

Les parties restent dans le navigateur de l’appareil. Ouvrir un autre navigateur ou effacer les données du site fait perdre l’accès à ces sauvegardes. Si un autre onglet a enregistré une partie plus récente, un avertissement invite à recharger la page pour éviter de l’écraser. Une copie précédente peut servir à la reprise si la sauvegarde devient illisible, dans la limite de l’espace disponible et de la taille des données.

Dans **Strates** et **Strates Worlds**, pincez à deux doigts pour zoomer. La scène locale est mémorisée quand vous quittez la page ou passez en arrière-plan. Un lien partagé ouvre sa propre scène sans remplacer la vôtre. **Les Îles d’Ambre** reprend au dernier choix du joueur. Dans **Sillage**, les points de reprise dépendent du mode et ne conservent pas chaque instant du combat.

## Album du Lab

**Photos** sur l’accueil ouvre les images ajoutées avec **Album du Lab**. Dans les éditeurs Next et Faubourgs, cette commande se trouve dans **Historique et comparaison**. Dans Havres, ouvre **Mon port**. Dans Sillage, passe en mode photo en vol. Dans Strates, ouvre les réglages et dans Strates Worlds, le Studio. Les captures restent dans IndexedDB sur cet appareil. Télécharge les images à conserver avant de vider les données du navigateur.

## Ateliers et jeux

[Miso · Chat de poche](labs/miso/index.html) · Le chat est animé en 3D avec une caméra orthographique. La vue unique sur fond gris commence par un gros plan. Miso devient ensuite plus petit pour suivre le pointeur ou rejoindre ton doigt. Essaie [les transitions entre les poses](labs/miso/poses.webp) en touchant successivement Toilette, Pain de mie, Étirement et Pétrir avant la fin de chaque geste. Les préférences du chat se précisent avec les caresses et les jouets attrapés. Jouer propose en premier son favori. Essaie la souris mécanique qui ralentit à la fin de sa course. Dans + → Mon chat → Accessoire, choisis Grelot pour voir le collier suivre la nuque et le grelot osciller au rythme des pas. Lance un jouet pour voir [les coussinets quand Miso lève la patte](labs/miso/coussinets.webp?v=52). Au galop, son dos se plie et ses épaules suivent les appuis. Touche Dodo, attends que Miso soit endormi puis touche Réveil pour voir [son étirement](labs/miso/reveil.webp). Observe ses oreilles quand ton doigt change de côté et le mouvement de sa queue au repos. Le carnet permet de revenir au [rendu 2D](labs/miso/index.html?mode=2d), qui prend aussi le relais sans WebGL 2. Les deux modes utilisent la même sauvegarde. Touche le sol pour appeler Miso, gratte-lui le menton ou lance un des six jouets. Le bouton + ouvre le carnet pour choisir parmi six pelages, régler son caractère, retrouver les souvenirs et accueillir un deuxième chat dans « À deux ». Les deux chats partagent les soins. Dans « À deux », lance une poursuite, une toilette, un jeu de pattes ou un [tête-à-tête](labs/miso/museaux.webp) avec « Museaux ». Sur le modèle 3D, [caresse les joues, le menton, les oreilles et le dos](labs/miso/caresses.webp?v=52). Le compagnon réagit aussi. Maintiens le doigt immobile un instant sur le dos puis glisse vers le haut pour soulever Miso. Redescends doucement pour le poser ou relâche-le pour le voir amortir sa réception. Le mode photo capture la scène sans les commandes. Les huit dernières photos restent dans l’album local, touche une image pour la télécharger. La progression reste dans ce navigateur et les anciennes sauvegardes sont reprises. Après un premier chargement en ligne, le jeu fonctionne hors connexion sur les navigateurs compatibles. Pour l’installer, utilise le menu du navigateur ou « Sur l’écran d’accueil » dans le menu Partager de Safari. [Marche et galop au ralenti](labs/miso/allures.webp?v=51). [Demi-tour en 3D](labs/miso/tour.webp?v=42) · [Source Blender](labs/miso/source/Miso.blend).

[Les Îles d’Ambre · Escales](labs/iles-ambre/#escales) · Restaure les rives de trois villages et retrouve les vestiges du phare au rythme des marées.

[Les Îles d’Ambre · Veillée](labs/iles-ambre/#veillee) · Alterne entre le lac et le village nocturne avec le bouton lune ou soleil.

[Sillage · Cale](labs/sillage/dominion.html#cale) · Observe les propulseurs et la coupe des vaisseaux à quai.

**Réglages graphiques sur mobile**

Filon (aide), Braise (menu ☰) et Veille (conseil de nuit, campagne de 30 nuits) partagent le choix **Auto, Éco, Équilibré, Élevé, Ultra ou Max** sur ce navigateur. Auto ajuste la résolution à la cadence du jeu. Max maintient la densité de l’écran dans la limite de 8,4 millions de pixels et active les détails supplémentaires. Le menu indique la cadence et le temps P95 après deux secondes de mesure en jeu. Choisis Auto ou Équilibré si le téléphone chauffe.

Les autres jeux conservent leurs menus. Pour le rendu le plus fin, sélectionne **Cinématique** dans Estran, Clairière et Faubourgs, **Ultra · cinéma** dans Sillage ou **Ultra** dans Havres ou **Max** dans Émergence et Flottaison. Ces deux derniers partagent un réglage indépendant et adaptent le détail à la cadence mesurée. Coche **FPS** pour voir la résolution et les modèles chargés.

[Braise 4.0](labs/braise/) · [Campagne](labs/braise/index.html#front) · [Ligue](labs/braise/index.html#ligue) · [Directoire](labs/braise/index.html#directoire) · [Reprendre le pont](labs/braise/index.html#pont) · [Essayer les figurines](labs/braise/index.html#revue) · Développe une base atompunk, prends les villages et coupe les ponts de la vallée industrielle. [Commandes](labs/braise/README.md)

[Chantiers en cours](CHANTIERS.md) · Premiers changements des huit jeux et prochaines étapes.

[Veille 5.0](labs/veille/campaign.html) · [Le journal](labs/veille/campaign.html#journal) · [Les cinq tours](labs/veille/campaign.html#soleil) · [Visiter les guildes](labs/veille/campaign.html#quartiers) · [Les cinq nuits](labs/veille/campaign.html#ombres) · [Essayer les miroirs](labs/veille/campaign.html#optique) · Transforme le brasier en cathédrale solaire et défends six quartiers pendant trente nuits. [Partie courte](labs/veille/index.html)

[Filon 3.0](labs/filon/) · Mine des filons, récupère des épaves et automatise tes stations avec des drones et des raffineries. [Commandes](labs/filon/README.md)

[Sillage 25.1](labs/sillage/index.html) · [Titan](labs/sillage/index.html#titan) · [Vol libre et échelle 3D](labs/sillage/index.html#escale), [Bastide](labs/sillage/index.html#bastide), [Mante](labs/sillage/index.html#mante), [Cathédrale](labs/sillage/index.html#cathedrale), [Champ de tir libre](labs/sillage/index.html#demo), campagne, exploration, combat et hangar. [Guide des accès](labs/sillage/README.md)

[Sillage 25.1 · Flotte 3D](labs/sillage/flotte.html) · Compare les coques du hangar, dont les prototypes Isthme, Vesper et Palan.

[Sillage 20.0 · Dominion](labs/sillage/dominion.html) · Inspecte Écarlate et Salve puis engage une bataille en vol libre dans l’un des quatre secteurs.

[Flottaison 12.0](labs/flottaison/index.html) · Fais grandir des quartiers flottants et défends les passes contre les tempêtes. [Essayer les vagues](labs/flottaison/index.html#libre) · [Guide](labs/flottaison/README.md)

[Émergence 31.0](labs/emergence/monde.html?continent&reprise&orbite) · Choisis une cité et touche **Habitat** pour survoler les résidences ou **Usines** pour rejoindre la raffinerie. Après le premier vol, **Base 3D** montre le pas de tir. [Guide](labs/emergence/README.md)

[Bibliothèque commune](labs/shared/README.md) · Houle partagée par Estran, Havres et Flottaison, profils adaptatifs, suivi des performances et chargement progressif des modèles.

[Émergence · ancienne carte du Val 3.0](labs/emergence/monde.html?continent) · Observe quatre villages échanger des vivres et des savoirs sur 2 688 parcelles. [Retour au Val](labs/emergence/monde.html) · Cultive une vallée en 3D, suis ses lignées et observe les conséquences de tes aménagements sur mille générations. [Jardins](labs/emergence/index.html) et [réserve](labs/emergence/index.html#reserve) restent accessibles.

[Havres 11.3](labs/havres/index.html#large) · [Guide](labs/havres/README.md) · Attaque depuis la mer, débarque tes troupes et reconstruis les ports conquis. [Commande une escadre](labs/havres/index.html#escadre) ou harponne les navires et remorque les épaves. Pars d’Amarante vers treize ports, fonde ton port franc et explore les îles à pied. [La partie classique](labs/havres/index.html) propose un cycle jour et nuit, une houle multidirectionnelle, un chantier naval, des grains tropicaux, des abordages, dix ports, sept lignes marchandes et des batailles navales facultatives. [Essaie la passe des Brumes](labs/havres/index.html#passe) en sloop à marée montante. [Départ à Corail](labs/havres/index.html#corail).

[Faubourgs](labs/faubourgs/index.html) 3.7 partage le moteur de Clairière. Organise les chantiers, les métiers des familles et le commerce avec les bourgs voisins. Les deux jeux ont des sauvegardes distinctes.

[Sillage 15.7 · Démo Arsenal](labs/sillage/tactique.html#arsenal) fait combattre deux flottes en boucle. Choisis une arme, suis un missile ou observe un impact au ralenti. [Exploration de la station](labs/sillage/index.html#escale).

[Sillage 15.0](labs/sillage/tactique.html#orbite) ajoute la reconnaissance et le ravitaillement de la flotte, la lance énergétique et les inspections dans le [chantier Atlas](labs/sillage/index.html#escale).

[Sillage 14.1](labs/sillage/index.html#rempart) révise la proue et les matériaux du croiseur Rempart.

[Sillage](labs/sillage/README.md) 14.0 ajoute [dix décors 3D](labs/sillage/decors.html) aux secteurs de vol. La galerie des vaisseaux présente [Essaim](labs/sillage/index.html#essaim), [Spectre](labs/sillage/index.html#spectre), [Prisme](labs/sillage/index.html#prisme), [Flèche](labs/sillage/index.html#fleche), [Soute](labs/sillage/index.html#soute), [Nourrice](labs/sillage/index.html#nourrice), [Noria](labs/sillage/index.html#noria), [Basalte](labs/sillage/index.html#basalte), [Étau](labs/sillage/index.html#etau), [Élingue](labs/sillage/index.html#elingue), [Citadelle](labs/sillage/index.html#citadelle), [Foudre](labs/sillage/index.html#foudre), [Épervier](labs/sillage/index.html#epervier), [Cabestan](labs/sillage/index.html#cabestan), [Vigie B](labs/sillage/index.html#vigie), [Vigie A](labs/sillage/index.html#vigie-a), [Vigie C](labs/sillage/index.html#vigie-c), [le tanker Atlas](labs/sillage/index.html#tanker), [les hangars d’Alvéole](labs/sillage/index.html#alveole), [Halo et son habitat rotatif](labs/sillage/index.html#halo), [Chrysalide en 3D](labs/sillage/index.html#ruche), [la galerie 3D](labs/sillage/index.html#rempart), [Les veilleurs de Nacre](labs/sillage/tactique.html#orbite), [Le dernier rempart](labs/sillage/tactique.html), [L’Exode](labs/sillage/tactique.html#exode), un éditeur tactique, [une carte solaire](labs/sillage/frontiere.html#systeme) dans [Frontière](labs/sillage/frontiere.html), [une inspection en vue éclatée](labs/sillage/index.html#inspection), [une mission de sauvetage](labs/sillage/secours.html), dix-neuf coques à radiateurs articulés, des nébuleuses volumétriques, [une campagne de flotte en cinq secteurs](labs/sillage/index.html#flotte), une caméra 3D en vol, un comptoir, des journaux, [une livraison au chantier Atlas](labs/sillage/index.html#escale), [un hangar 3D et 95 variantes de coques](labs/sillage/index.html#hangar), un duel spatial, une campagne à embranchements et quatorze secteurs reliés en exploration continue. [Les routes commerciales](labs/sillage/index.html#routes) activent les mines et les convois. Servir le dossier avec HTTP pour les modules JavaScript.

Dans Estran et Clairière, la carte **Paysages** ouvre directement la galerie de plages ou la création de paysages. Dans Estran Next, le mode automatique garde l’éditeur complet pour les dioramas. **Tous les outils** permet aussi de quitter l’atelier WebGPU.

## Versions expérimentales Next

[Clairière Next 6.5](labs/clairiere-next/index.html) · [Estran Next 6.0](labs/estran-next/index.html)

Les deux jeux partagent les outils et le rendu Three.js des versions classiques avec des sauvegardes séparées. Ouvrir les pages en HTTPS ou sur localhost pour WebGPU. Le rendu WebGL reste disponible sans WebGPU. Les détails et les limites sont décrits dans les notes de [Clairière Next 6.5](labs/clairiere-next/README.md) et [Estran Next 5.0](labs/estran-next/README.md).

Clairière propose des bâtiments à contour libre, des cours, des ruisseaux et une année animée. Estran ajoute la coupe sous le sable, les châteaux érodables et le transport par le vent.

### Gestes dans l’atelier WebGPU

Dans l’atelier WebGPU, glisse avec deux doigts pour déplacer la carte, pince pour zoomer autour du milieu du geste et pivote pour tourner. À la souris, déplace la carte avec le bouton droit ou Maj + glisser. La molette zoome autour du pointeur. Avec **Caméra**, un doigt ou le bouton gauche fait tourner la vue.

Dans l’atelier WebGPU, choisis **Mur** sur Clairière ou **Mur tracé** sur Estran et glisse du départ à l’arrivée. Un point turquoise indique que le mur rejoint une tour, une extrémité ou le côté d’un autre mur. Touche l’aimant pour garder un passage ouvert. Ce réglage est indépendant de l’éditeur WebGL.

Maintiens le doigt pour voir le gabarit de la construction, puis glisse pour la tourner autour du point de départ. Le contour devient rouge si la pièce dépasse du terrain. Relâche pour poser ou ajoute un deuxième doigt pour annuler. Une tape réutilise la dernière orientation. À la souris, maintiens Maj après le début du geste pour tourner par pas de 15°. Sur Estran, la flèche de l’escalier indique la montée. Sur Clairière, le gabarit représente les murs de la maison ou de la tour, hors toiture.

Trace un chemin, des pavés ou un ruisseau sur Clairière. Sur Estran, fais glisser les outils de sable. Le trait est validé quand tu relâches le doigt. Un deuxième doigt annule le geste en cours. Les deux flèches permettent d’annuler ou de rétablir un tracé entier.

### Affichage et installation

Le démarrage automatique privilégie l’atelier WebGPU sur les appareils compatibles. **Tous les outils** revient à l’éditeur complet WebGL. Dans **Mon carnet** ou **Ma plage**, ouvre **Affichage et installation** pour choisir la vue de départ et viser 30, 60 ou 120 images par seconde. La cadence réelle dépend de la scène, de l’écran et du matériel. Le mode économie limite la cadence.

Pour jouer hors ligne, ouvre chaque jeu séparément en HTTPS ou sur localhost puis attends **Disponible hors ligne**. Utilise le bouton d’installation si le navigateur le propose ou son menu d’ajout à l’écran d’accueil. Une mise à jour du cache prend effet après fermeture des onglets du jeu.

Après modification des jeux ou de leurs dépendances, lance `python3 offline.py` à la racine et inclus les deux fichiers `sw.js` mis à jour dans la publication. Les tests `python3 tests/next_offline.py` et `python3 tests/next_worlds.py` vérifient le redémarrage sans réseau et les nouvelles interactions dans Chromium.

Dans **Mon carnet** ou **Ma plage**, ouvre **Historique et comparaison** pour retrouver jusqu’à cinq sauvegardes locales antérieures (IndexedDB, au moins 15 secondes entre deux archives automatiques), masquer les outils ou comparer deux vues de la session au curseur. Le test de scène dense mesure séparément un rendu WebGL de 12 000 instances à 640 × 480 avec lecture du résultat. Le diagnostic indique le poids des tableaux de géométrie, sans les textures ni les allocations du pilote. Sur les appareils tactiles et les profils économiques, la cadence baisse après sept secondes d’inactivité.

### Photo, vidéo et commandes tactiles

Dans **Mon carnet** ou **Ma plage**, ouvre **Photo et accéléré**. Les deux curseurs règlent le plan de netteté et le flou du PNG 4K. En vue extérieure, la caméra reprend le centre du cadrage et passe en 16:9 ou 9:16. La capture nécessite des ressources graphiques suffisantes. Pour enregistrer une construction, démarre un accéléré puis reviens au même endroit pour exporter la vidéo. Les modifications rapprochées sont regroupées. Le film conserve jusqu’à 120 vues dans l’onglet et nécessite la prise en charge de MediaRecorder et captureStream.

Sur écran tactile, une tape à deux doigts ouvre les outils courants à proximité du geste dans l’éditeur WebGL. Écarte ou rapproche les doigts pour zoomer, déplace-les ensemble pour faire glisser la carte et pivote pour changer l’angle. Dans les deux ateliers WebGPU, le profil automatique module la résolution en fonction de la durée des images sur adaptateur matériel.

Depuis la racine, lancer `python tests/next.py` avec Chromium et Playwright pour vérifier le calcul WebGPU logiciel, le repli sur le processeur, les sauvegardes et la conservation des volumes.

Au premier lancement, un test court mesure le temps de calcul et de synchronisation WebGPU. Le résultat partagé par les deux expériences est conservé sept jours sur l’appareil. Ouvre **Diagnostic graphique** sous le choix du rendu pour relancer le test, consulter le profil, les images par seconde, les dimensions du rendu et le moteur actif. Les cinq profils manuels sont Éco, Équilibré, Élevé, Ultra et Cinématique. Le mode automatique ajuste la charge en cours de jeu. Le test ne mesure pas la consommation électrique.

Le scénario `python tests/next_media.py` teste les raccourcis tactiles ainsi que les exports PNG 4K et vidéo dans Chromium. Les contrôles de changement de résolution et de géométrie Rust se lancent avec `node --test tests/refine.test.cjs`.

## Expériences UI

La section **Expériences UI** de l’accueil réunit quatre-vingt-quatre études d’interface dans `labs/ui/`. Les données et les marques sont fictives, et chaque page cite l’animation dont elle s’inspire.

- **Cellules** affiche les dossiers d’un projet, ses paquets ou un disque sous forme de cellules qui se divisent. **Ma liste** accepte la sortie de `du -h`, `tree`, `npm ls --all`, des lignes « nom taille » ou un dossier choisi sur l’appareil. La lecture reste dans le navigateur.
- **Écart**, **Éclat**, **Couronne**, **Averse**, **Mosaïque**, **Tracé** et **Relais** partagent le moteur de grains `labs/ui/grains.js`.
- **Accès** est une carte qu’on déplace et qu’on zoome (pincement, ou Ctrl et molette) : changer la règle ferme le chemin rouge.
- **Banc** rejoue cinquante essais d’un agent, puis détaille les échecs.
- **Liquide**, **Profil** et **Onde** dessinent leur décor au pixel avec le moteur `labs/ui/nuanceur.js` ; **Esquisse** est une maison en volume cernée de traits de crayon. Les quatre demandent WebGL 2, sans quoi le texte reste affiché seul.
- **Relief** et la vue depuis le fauteuil de **Salle** demandent WebGL 2. **Film** calcule chaque image à partir du temps : il se lit, se ralentit et se remonte au curseur.
- **Caféine** estime ce qu’il reste d’une journée de tasses à l’heure du coucher (absorption en une heure environ, demi-vie de cinq heures). C’est un modèle simple, pas un avis médical.
- **Couloirs** déroule le travail de trois agents sous un trait fixe : on peut tirer la frise pour remonter le temps.
- **Pile** range sept suivis d’agents dans une pile en boucle : on la tire, on la fait défiler aux flèches, et chaque graphique se lit au survol ou aux flèches gauche et droite.
- **Prise** relie deux outils : le bouton branche la fiche, ou bien on la descend à la main jusqu’au déclic.
- **Rameaux** simule un projet à plusieurs : les branches avancent seules, et on relit, accepte ou renvoie chaque demande, avec retour en arrière. L’équipe, les dates et les fichiers sont inventés ; la page n’appelle aucun service.
- **Montage** joue une mise en scène, caméra et curseur compris, sur une vraie interface : on peut l’interrompre à tout moment et s’en servir. Fichiers et invitations sont fictifs, rien n’est envoyé.
- **Domaine** et **Glose** reprennent deux composants en trois habillages chacun : des réglages DNS à copier et à valider, et un bloc de code expliqué ligne à ligne. La validation est simulée et l’explication est écrite d’avance, aucun service n’est appelé.
- **Fournil**, **Gorgées**, **Chemises** et **Nid** viennent d’une même vidéo. Quatre rendus sans aucune image : des cadrans faits de points, une carafe en gros pixels, des dossiers de verre et des œufs calculés par la carte graphique. Toutes les données sont inventées et la pluie de Chemises est un bruit filtré. Les chiffres de Gorgées viennent de Bodoni Moda, sous licence OFL (`labs/ui/gorgees/bodoni-LICENSE.txt`).
- **Entonnoir** compare trois provenances de la visite à l’abonnement. Les bandes sont rapportées à la première étape du mois, donc elles montrent des parts et non des volumes. Chiffres inventés ; un tableau équivalent est lu par les lecteurs d’écran.
- **Plan** montre un agent qui annonce son travail avant de le faire. Décocher une étape ou changer de modèle recalcule durée, coût et fichiers ; au-delà des crédits, le départ est bloqué. Tout est simulé : aucun modèle n’est appelé, aucun fichier n’est écrit.
- **Rideau** ferme et rouvre les sections d’une page sous un dégradé calculé en WebGL, au rythme du défilement. Il passe devant les textes sombres et derrière les clairs. Six formes, cinq matières et quatre teintes ; avec les animations réduites, il ne bouge qu’avec le défilement.
- **Phare** est un tableau de bord qui se lit comme une phrase. Toucher un chiffre montre son calcul ; les curseurs « Et si ? » réécrivent tout le tableau ; le phare balaie l’écran et s’arrête sur ce qui mérite un regard. Chiffres inventés, et modèle de simulation volontairement simple : il ne prévoit rien de réel.
- **Couchant** met une journée d’énergie dans trois téléphones. Une seule variable, l’heure, règle le ciel, l’encre, la lumière des maquettes 3D et toutes les mesures. Tirer le soleil sur sa courbe change l’heure. Mesures simulées ; three.js est celui de Clairière.
- **Récif** montre un envoi de fichier : le relevé se dessine à mesure qu’il arrive, puis on peut le faire tourner. L’envoi est simulé. Un vrai fichier déposé donne seulement son nom et son poids, rien n’est transmis ni lu.
- **Habits** donne quatre styles au même composant, une pile de versions. L’état est commun : ouvrir, voir en grand, restaurer ou annuler dans un style le fait dans les quatre.
- **Toile** est un dépôt de fichiers tendu comme un tissu. Une petite membrane simulée se creuse sous le fichier et ondule quand on le lâche ; son relief est tramé en cinq gris. Envois simulés, y compris l’échec du PDF. De vrais fichiers, seuls le nom et le poids sont lus.
- **Pointillés**, quatre cartes de tableau de bord dessinées avec le même point carré : activité par jour, gain selon la remise, résultat par semaine, deux offres face à face. La remise choisie dans l’une change les chiffres et la semaine promo d’une autre. Données inventées.
- **Pupitre** permet de suivre plusieurs agents de code à la fois. Une seule pastille, au-dessus du champ, change de forme selon ce que l’agent attend : accord, question, clé, limite, reconnexion, fichier trop lourd, dictée. Tout est simulé : aucun agent ne tourne, le micro n’est pas utilisé et rien ne quitte la page.
- **Accalmie** reprend l’interface de [Better T3](https://github.com/paolo-auletta/better-t3) : fils rangés selon ce qui attend, agents ouverts à côté, zone à entourer sur une image, références à tirer vers le message, limites en petits carrés. Dans le fil de l’affiche, l’agent simulé redessine l’image selon la demande. Les marques en points et les couleurs viennent du dépôt d’origine, sous licence MIT ; aucun vrai agent ne tourne.
- **Noyau** aligne huit orbes séparées, faites des mêmes points et de la même lumière. Chacune a son motif calculé : la houle, un tourbillon, un tunnel, les phases de la lune, des lames, une courbe de Lissajous, une trame de bosses et un cadran de coffre. Un même état les traverse toutes, chacune le joue à sa façon. Umbra et Vault vont le plus loin : la lune a ses cratères, ses étoiles, sa couronne et sa fissure ; le coffre cherche sa combinaison, montre sa serrure et ouvre sa porte. Avec `o.avis(1)` ou `o.avis(-1)`, elles réagissent à la réponse que tu t’apprêtes à donner. Les réglages sont dans `formes.js` ; les noms rappellent les loaders « Pixels » de [loading.dev](https://loading.dev/), qui ont inspiré ces motifs.
- **Agent** branche une de ces orbes sur un agent simulé, qui passe par quatorze états : veille, écoute, réflexion, recherche, outil, navigation, équipe, compactage, accord, réponse, fini, pause, erreur et nouvel essai. Par défaut, il porte **Finale**, qui réunit les motifs d’Orbe, Portal, Umbra et Offset : chaque état prend celui qui le raconte le mieux, et le nouveau motif repousse l’ancien sans couper, même si l’état change en route. La table `finale` de `formes.js` dit quel motif va à quel état. Pour un vrai agent, `formes.js` et `orbes.js` du dossier `noyau` suffisent, après `grains.js` : `orbe(canvas, { nom: 'finale' }).etat('outil')`, et `.niveau(0 à 1)` pour la voix ou les mots. Plusieurs idées d’états viennent de [Thinking Orbs](https://www.thinkingorbs.com/) de Yogesh, de [thinking-orbs](https://libraries.dev/orbs) de Jakub Antalik et de [Murmur](https://murmur.krispuckett.com/) de Kris Puckett ; le code est écrit pour cette sphère.
- **Quatuor** réunit quatre cartes de travail : crédits, base de connaissances, déploiement progressif et plan de chargement. Le rangement des colis, le volume, le poids et l’équilibre du conteneur sont recalculés à chaque arrêt retiré (`chargement.js`) ; les fichiers ajoutés ne quittent pas la page, seuls leur nombre et leur poids sont lus.
- **Éphémère** fabrique un outil à partir d’une phrase, puis le froisse. Le modèle ne rend pas de code : il décrit l’outil en JSON dans un vocabulaire de treize blocs, vérifié par `outil.js`, avec un calculateur sans `eval`. Il est lu par le modèle intégré à Chrome quand il existe, sinon par un lecteur maison (`lecteur.js`) qui reconnaît une quinzaine de besoins. Ce qui vient de la phrase est écrit en bleu, ce que la machine suppose est imprimé en gris. L’idée des interfaces jetables vient d’un [article de recherche](https://arxiv.org/pdf/2609.06770).
- **Nervure** dessine une infrastructure et la fait tourner. `moteur.js` suit chaque requête de lien en lien et lit les options écrites en jaune : une règle sans `PUT` refuse, un port faux ne répond pas, un serveur coupé échoue jusqu’à ce que le répartiteur le contourne. Rien n’est tiré au sort dans les pannes, et `tests/nervure.test.cjs` les vérifie sans navigateur.
- **Miroir** montre ce que la machine croit savoir de toi, tracé dans la buée : net quand elle est sûre, embué quand elle devine. `reflet.js` tient une règle, aucune croyance sans preuve : un extrait exact du texte, ou une autre croyance. Effacer une preuve emporte ce qui en découle. Ce que répond un modèle passe par le même tri, qui écarte aussi les sujets intimes. `buee.js` peint un masque à plat et le nuanceur en fait une vitre. Même ordre de lecteurs qu’Éphémère, et `tests/miroir.test.cjs` vérifie le tri et les déductions.
- **Mains nues** fait prendre les mots de Limaille à la main, devant la caméra : pincer, approcher pour fondre, écarter pour ouvrir, balayer. `mains.js` lit les gestes et fait de la main un nuage de particules, à la manière d’Orbe, `sens-mains.js` fond et ouvre les mots avec le modèle de sens. Le suivi des mains est MediaPipe (Apache 2.0), hébergé dans `labs/ui/mains-nues/mediapipe` (22 Mo, chargés seulement si on allume la caméra). `suivi.js` l’isole et lui ferme le réseau, car la bibliothèque envoie d’ordinaire des mesures d’usage à Google. La caméra demande la page en ligne ; souris et doigts marchent aussi en `file://`.
- **Caractère** règle la personnalité d’une IA en tirant une orbe pointillée par huit traits, et sa réponse se réécrit mot à mot. `voix.js` contient les cinq situations et toutes les phrases possibles, chacune reliée au trait qui l’a écrite ; `argile.js` déforme et éclaire l’orbe. Indocile et très curieuse, elle se réveille et touche elle-même à ses réglages. `cerveau.js` permet de lui parler librement avec le modèle de Chrome ou Claude, quand la page y a accès.
- **L’interdit** mène une orbe de la machine à l’humaine, puis au navigateur de Dune : le vent prend le visage et ses grains se referment en sarcophage. `corps.js` sculpte la tête et le sarcophage par le calcul, chaque grain gardant ses deux places. `nuee.js` est le moteur commun des scènes de sable (WebGL 2, tout se calcule sur la carte graphique). Au bout du curseur, un bouton plie l’espace.
- **Forêt** montre un raisonnement qu’on peut contester. Chaque arbre est une hypothèse, ses branches d’or sont des sources, ses traits bleus des déductions. `preuves.js` pèse le tout pour de vrai : retirer une source fait tomber sa branche et la déduction qui en dépend, puis recalcule la confiance. Un arbre écarté retombe en sable et peut repousser.
- **Oculus** fait réfléchir un bâtiment : sept anneaux de pierre, un par étape, et le jour n’avance que si leurs fentes s’alignent. L’effort se règle à trois, cinq ou sept anneaux, la réponse change avec, et augmenter l’effort reprend le travail là où il en était. Les textes sont dans `questions.js`.
- **Sous le sable** cache trois tâches de fond : on n’en voit que le sillage. Frapper le sol fait remonter la plus proche, qui s’arrête pour répondre ; une seule remonte d’elle-même, parce qu’elle a une vraie question. Une tâche finie laisse une butte. `taches.js` les fait avancer au vrai temps, même scène hors de l’écran.
- **Soleil noir** est une lettre écrite à deux. `plume.js` garde l’auteur de chaque caractère (main, machine, collé) à travers les retouches, le copier-coller et l’annulation. Une lumière noire le révèle : la main pâlit, la machine reste à l’encre. La machine pioche dans des phrases toutes faites.
- **Face cachée** fait tomber une question libre sur un globe : la face éclairée est ce qu’une machine a lu, le reste est dans le noir. `savoir.js` range la question par le sens des mots (`sens.js`), puis des règles lisibles disent s’il y fait jour : souvenir personnel, avenir, actualité, date précise, calcul. Ce n’est pas une IA qui répond. Dans le noir, on peut lui apprendre la réponse, et elle la retrouve tant que la page est ouverte.
- **Lignée** reprend la forêt pour parler d’hérédité : un arbre est une personne, une branche une paire de chromosomes, avec un brin de chaque parent. `genes.js` recoupe vraiment les chromosomes à chaque naissance (longueurs réelles, environ 42 coupes chez la mère et 26 chez le père) et suit chaque fragment jusqu’à son ancêtre : toutes les parts affichées viennent de là. Un seul gène par trait, pour simplifier ; la famille est inventée.
- **Premier contact** reprend le parcours de [@jbedln](https://x.com/jbedln/status/2094703791933448602) : le portfolio se décale et une conversation s’ouvre à côté. La carte des questions, ancrée en bas, grandit vers le haut. `franc.js` compose la réponse et le verdict à partir des choix, avec des règles lisibles ; il peut répondre « tu n’as pas besoin de moi ». Rien n’est envoyé.
- **Limaille** fait de n’importe quel mot un aimant : 788 mots s’orientent et s’approchent selon leur sens. Deux aimants font ressortir, en doré, ce qui se trouve entre eux.
- **Élan** devine sur quel album la souris va cliquer et le charge avant le clic, d’après une idée de [@itsnoahd](https://x.com/itsnoahd/status/2137306864530653344). `modele.js` est un réseau de 233 nombres qui note chaque cible avec neuf indices du geste ; `poids.js` vient de `node labs/ui/elan/entraine.cjs 480000`, sur des gestes simulés. Il s’ajuste ensuite à chaque clic, dans la page seulement. Au doigt, on glisse d’un album à l’autre sans le lever : s’arrêter ouvre l’album. Le tableau compare attente et chargements inutiles avec le survol et la vitesse prolongée.
- **Horizon** est un trou noir en points, calculé rayon par rayon : la caméra se promène autour, une touche envoie une onde de lumière, et on peut y plonger. D’après le trou noir de samacquaviva.com, code refait ici.
- **Galeries** en réunit quatre, à faire glisser : un carrousel en arc, une diagonale, des colonnes qui se découvrent en biais et une bande dont les cadres gonflent avec la vitesse. Les paysages sont calculés. D’après un tweet de @juli_fella.
- **Attaches** relie des panneaux par une languette qui s’amincit quand on tire, casse, puis se ressoude au contact. À côté, une étiquette de saison dont le talon se détache. D’après un tweet de @juli_fella.
- **Lever** passe d’une section claire à une section noire comme une planète qui monte devant le soleil, puis repart en aube. D’après un tweet de @juli_fella.
- **Déplie** fait arriver la section suivante comme une carte, qui s’élargit à toute la page pendant le défilement. D’après un tweet de @juli_fella.
- **Saisons** pose un décor vivant sur un champ de saisie : neige qu’on balaie, fleurs qui se couchent, eau qui ondule, tas de feuilles qu’on disperse. La saison du jour s’affiche d’abord. D’après un tweet de @evancoutre.
- **Arbre** enracine un arbre dans un champ de saisie. Un curseur fait défiler l’année : il fleurit, verdit, roussit, se dénude, prend la neige. Chaque lettre tapée envoie de la sève jusqu’à un rameau. Suite de Saisons.
- **Standard** présente un agent vocal en six cartes animées : échange, voix, visage, relais, chiffrement, transcription. Chaque carte tourne en boucle et répond à la main. D’après un tweet de @marcelkargul.
- **Maquette** montre un atelier d’automatisation en 3D isométrique : plateau à étages, barres, coffre de verre, feuilles de trace. Tout pivote sous la main. D’après un tweet de @marcelkargul.
- **Diorama** pose un bout de côte sur une table : une mer simulée qui déferle, mousse et gicle au pied d’un phare. On remue l’eau au doigt, on tourne autour, la nuit allume le phare. D’après Intertidal de jeantimex.
- **Logogramme** dessine une phrase en un cercle d’encre dont chaque branche est un nombre de son sens. Tirer une branche déplace vraiment le point, et les mots lus changent. Idée venue de *Premier Contact*, dessin original.
- **Profondeur** se zoome comme une carte : un mot, une phrase, un paragraphe, puis chaque phrase qui s’ouvre, pour trois lecteurs. Les textes ont été écrits d’avance par une IA ; la page ne génère rien. La police est Newsreader (OFL).
- Limaille et Logogramme partagent un petit modèle de sens (`mots.js`, `sens.js`) : 5 600 mots sur 72 nombres, réduits depuis les vecteurs français de [spaCy](https://github.com/explosion/spacy-models) (CC0). Il pèse 640 ko, tourne dans la page et n’envoie rien. Il porte les biais des textes du web dont il vient.
- **Manies** montre cinq détails d’interface à manipuler : verre qui plie, coins à courbure continue, survol qui suit la liste, flèches à la main et sons réglables. Le fond au pinceau est calculé par un nuanceur ; l’écriture est Caveat (OFL).
- **Tournesols** est un écran de connexion dont le champ entier est peint par le programme, puis se retourne fleur par fleur. La connexion est simulée ; le titre est en Newsreader (OFL).
- **Accord** fait dépendre le geste du risque : un clic approuve une action sans danger, mais il faut maintenir le bouton pour toucher à la production.
- **Plus tard** ouvre un bouton d’envoi en réglette d’horaires ; la barre choisie devient l’aiguille de l’horloge. Rien n’est envoyé.
- **Vases** montre une migration de base comme deux vases qui se vident l’un dans l’autre ; on choisit la version visée dans la liste. Aucune base n’est touchée.
- **Contre-jour** est une page d’accueil dont la silhouette floue et les signes sont calculés au pixel ; le pointeur sert de lampe. Le téléchargement est simulé.
- **Envoi**, **Orbe**, **Vitrine**, **Filaire**, **Bouclier**, **Seuil**, **Palette** et **Modes** fonctionnent sans.

La police Geist est distribuée sous licence OFL (`labs/ui/geist-LICENSE.txt`). Vérifier les pages et la lecture des listes avec `node --test tests/ui.test.cjs`.

## Ajouter une expérience

1. Créer `labs/mon-lab/index.html` avec ses fichiers locaux.
2. Dans le fichier `index.html` à la racine, dupliquer le lien `<a class="lab">` dans la grille.
3. Remplacer le titre, le chemin du lien et les images de couverture et d’icône. Pour une icône individuelle, garder uniquement `background-image` dans son style. Le premier jeu utilise une portion de sa planche de personnages.
4. Ajouter un lien de retour vers `../../index.html` dans la nouvelle expérience.

Les liens relatifs permettent de servir le site dans un sous-dossier, notamment avec GitHub Pages depuis la racine de `main`.

## Publication

Le [workflow GitHub Actions](https://github.com/jeremN/Lab/actions/workflows/pages.yml) publie [le Lab](https://jeremn.github.io/Lab/) sur GitHub Pages à chaque push sur `main`. Il peut aussi être lancé manuellement depuis Actions. Le site inclut `index.html`, `lab.css`, `lab.svg` et tout le dossier `labs/`.
