# Braise 4.0 · Le front industriel

[Choisir un secteur](index.html#front) · [Carte sur mobile](front-mobile.webp) · [Terrain sur bureau](front-bureau.webp)

Douze opérations se jouent sur six régions, avec une variante de terrain par opération. Envoie une escouade au village le plus proche pour ouvrir la campagne. Une fois le village pris, garde-le trente secondes. Tu peux aussi gagner en éliminant les QG adverses. La dernière défense du Complexe 47 compte deux QG.

- Conquiers les deux branches de chaque front avant de passer au suivant. Les secteurs gagnés restent rejouables. Les étoiles rapportent chacune 15 crédits au départ des prochaines batailles, une seule fois par secteur.
- Le briefing annonce l’événement des 40 secondes. Prépare une défense antiaérienne en cas de raid aérien. En partie, ouvre le menu pour suivre le défi secondaire et le statut de l’événement.
- Pour jouer l’autre camp, change de faction dans **Nouvelle partie**, puis ouvre la carte de campagne. Chaque faction conserve ses conquêtes et ses étoiles. Une seule bataille en cours est sauvegardée. Lancer une escarmouche remplace cette bataille mais conserve les conquêtes. Les campagnes 3.5 retrouvent leur compteur et leurs victoires précédentes.
- Dans les réglages d’escarmouche, choisis les crédits, la brume et le rythme des décisions adverses. Le commandant ennemi peut choisir un autre pont, rappeler ses troupes pour défendre la base, reconstruire sa production et payer pour réparer ses unités en repli.

Les tests automatisés couvrent les conditions de victoire, les itinéraires et la reprise. La difficulté de chaque opération reste à équilibrer en parties complètes.

## Braise 3.5 · Deux doctrines

[Essayer la Ligue](index.html#ligue) · [Essayer le Directoire](index.html#directoire) · [Mobile](ligue.webp) · [Bureau](directoire.webp) · [Canon en action](rail.webp)

Dans chaque exercice, le laboratoire est opérationnel et la charge est pleine. Touche **Rayon** ou **Rail**, puis vise l’usine adverse près de tes lignes. **Retour** retrouve ta partie. Les exercices n’écrivent rien dans ta sauvegarde.

- **Ligue** — Approche une Libellule à huit cases d’une cible. Toutes les trois secondes, elle marque les ennemis proches pendant cinq secondes. Le losange turquoise indique que les attaques infligent 25 % de dégâts supplémentaires. Attends ce signal avant de déclencher le rayon orbital.
- **Directoire** — Les nouveaux marcheurs et dirigeables coûtent 20 % de moins et gagnent 20 % de résistance. Le canon longe la voie orientale avant de tirer six obus. Si l’alimentation tombe, rétablis le courant pour terminer la salve.

Les deux camps gardent leurs anciennes unités. Les bonus de fabrication ne modifient pas les véhicules déjà présents dans les sauvegardes.

## Braise 3.4 · Reprendre le pont

[Exercice du Génie](index.html#pont) · [Capture mobile](pont-mobile.webp) · [Capture bureau](pont.webp)

Le Génie est déjà en route dans cet exercice sans sauvegarde. Attends que les planches rejoignent l’autre rive, puis envoie le Bison contre le blindé rouge. Une escouade attend dans le transport. Le bouton **Retour** recharge la partie normale.

- **Reconstruire** — En bataille, forme le Génie à la caserne pour 55 crédits. Dans **Ordres → Reconstruire**, touche la croix jaune. Une équipe disponible rejoint la berge et travaille huit secondes. Un ordre de déplacement ou la perte de l’équipe interrompt le travail. Relance le chantier pour conserver la progression. Le barrage réparé alimente de nouveau son village.
- **Débarquer** — Place une escouade à moins de trois cases d’un transport. Sélectionne le véhicule puis **Ordres → Embarquer**. Pour sortir, choisis **Débarquer** puis touche une case accessible à quatre cases maximum. L’escouade rejoint sa destination à pied. Un transport qui tombe avec le pont entraîne ses passagers.
- **Combattre** — La tourelle pivote indépendamment de la caisse et attend d’être alignée. Les maillons suivent la distance parcourue. Les bâtiments fument sous 65 % de vie et perdent des éléments sous 32 %. Après destruction, leurs ruines et les carcasses restent franchissables. La partie conserve les 48 dernières destructions.

Les anciennes sauvegardes gardent leur terrain. Les ponts manquants sont retrouvés à partir des cases d’eau et du tracé initial. Les anciennes marques de destruction restent génériques.

![Le Bison tire, le toit bascule et la charpente tombe](effondrement.webp)

## Braise 3.3 · Les manœuvres

[Essayer les figurines](index.html#revue) · [Vue sur téléphone](revue-mobile.webp) · [Vue sur bureau](revue.webp)

Dans les manœuvres, les trois nouvelles unités sont déjà déployées. Touche une figurine puis un point du terrain pour la déplacer. Tu peux zoomer et faire pivoter le plateau avec deux doigts. La partie d’exercice ne s’enregistre pas. **Retour** recharge la bataille en cours.

| Unité | Production | Coût | Emploi |
| --- | --- | --- | --- |
| Bison | Usine | 98 | Deux tirs successifs de 17 dégâts sur une cible terrestre. |
| Échasse | Usine | 82 | Marche à pleine vitesse dans les bois. Les deux jambes suivent le déplacement et la cabine vise la cible. |
| Argonaute | Aérodrome | 145 | Survole les cours d’eau. Les bombes de zone peuvent enflammer les forêts. Sensible à la DCA. |

En partie normale, utilise **Former**. Les unités produites et les commandes en attente sont sauvegardées. Les exportations Blender de poche et détaillées utilisent le même assemblage. Les lunettes des fantassins, les marquages et l’atelier ouvert de l’usine sont visibles au zoom.

Pour régénérer les deux bibliothèques depuis la racine du dépôt, exécuter `KIT=pocket blender -b -t 4 -P tools/atelier.py -- atelier` puis `KIT=1 blender -b -t 4 -P tools/atelier.py -- atelier`.

## Braise 3.2 · Les hauts de la vallée

Le relief change la portée des armes terrestres. Sur un plateau de plus de 0,9 case de haut, sélectionne un blindé pour voir son bonus de 1,5 case. Les falaises rocheuses bloquent les troupes, les routes en pente restent praticables.

**Ravitaillement** — Envoie une escouade au village et tiens la place quatre secondes. Quand la locomotive passe en gare, le propriétaire reçoit 60 crédits. Sur la Vallée et en Hiver atomique, le village ouest contrôle aussi le barrage du pont sud, marqué en jaune. Une frappe peut couper les 6 unités d’énergie qu’il fournit.

**Feux de forêt** — Les explosions de zone creusent des cratères et enflamment les bois. Chaque foyer se propage aux arbres voisins après deux secondes et brûle six secondes. Les unités au sol des deux camps subissent des dégâts. Ouvre **Ordres → Éteindre** puis touche le feu pour sauver le couvert dans un rayon de 3,5 cases. Coût de 25 crédits. Les routes et l’eau stoppent le feu.

Les sauvegardes 3.1 conservent leurs cases, leurs unités et leurs ressources. Les rues nouvelles apparaissent en relançant une carte. Les hauteurs sont recalculées au chargement. Les incendies, les cendres et les 64 derniers cratères sont enregistrés avec la partie.

## Braise 3.1 · Les six fronts

Lance une **nouvelle escarmouche** pour voir les cartes révisées. La Vallée garde ses trois ponts. Radium creuse un défilé sinueux. Au Port Mercure, deux chenaux encadrent les villages. En Hiver atomique, les fjords resserrent le front. Nouvelle Aurore suit un canal en escalier et le Complexe 47 se défend derrière une douve circulaire. Les positions des bases et du minerai changent aussi.

Un tir de barrage peut couper une traversée sans détruire le pont du chenal voisin. Le dernier accès aux objectifs est protégé. Les blindés, les fantassins et les transports ont reçu de nouvelles pièces dans les deux exports Blender. Les parties existantes conservent leur terrain.

## Braise 3.0 · La vallée industrielle

[Jouer](index.html) · [Capture mobile](apercu-3.0.webp) · [Capture bureau](bureau-3.0.webp) · [Parties de la 2.0](classique.html)

La partie démarre en escarmouche dans la vallée. Dans le menu, choisis une faction et une carte pour une nouvelle escarmouche, ou commence la campagne dans la vallée. Une victoire en campagne permet d’enchaîner sur la carte suivante. La 3.0 possède une sauvegarde locale distincte de celle du mode classique. Une nouvelle bataille remplace la précédente.

## Sur le terrain

- Glisse pour déplacer la caméra. Pince et tourne avec deux doigts. La molette, les boutons de zoom, la rotation et la mini-carte fonctionnent aussi à la souris.
- Touche une unité puis le terrain ou une cible. Pour sélectionner plusieurs troupes, maintiens le doigt avant de tracer un cadre. Sur ordinateur, Maj et glisser fonctionne également.
- Mémorise ta sélection par appui long sur Groupe. Change de groupe dans Ordres. II arrête le temps pendant la préparation des ordres.
- Touche Bâtir puis le terrain ou maintiens une case pour un choix rapide. Commence par une centrale. Une réserve électrique négative suspend les files, les défenses électriques et le déchargement du minerai.
- Les collecteurs font la navette vers les gisements libres. Une escouade seule sur la place d’un village pendant quatre secondes le capture et apporte deux crédits par seconde.
- Dans Ordres, choisis Ralliement puis un emplacement pour les renforts. Les transports embarquent les escouades proches. Un convoi QG se déploie sur sa position hors des ponts.
- Les bois ralentissent les véhicules et réduisent les dégâts. Les tirs de zone abattent les arbres et peuvent couper un pont. La dernière traversée reste ouverte. Le brouillard et l’inclinaison se règlent dans le menu.
- La Ligue se déplace plus vite. Le Directoire renforce le blindage des chars. Une fois le laboratoire alimenté et la charge complète, vise au sol pour déclencher un rayon ou un barrage.

## Campagne

| Terrain | Objectif alternatif à la destruction des QG |
| --- | --- |
| Vallée industrielle | Garder au moins un village pendant 30 secondes |
| Radium | Rapporter huit cargaisons |
| Port Mercure | Tenir 180 secondes |
| Hiver atomique | Garder les deux villages pendant 20 secondes |
| Nouvelle Aurore | Détruire douze unités ou bâtiments |
| Complexe 47 | Détruire tous les QG ennemis |

Ces six variantes reposent sur une même grille de 64 × 44 cases. Elles modifient les biomes, les obstacles, les routes et les passages. Le train est décoratif. Les positions des bases et des deux villages restent fixes.

## Cartes et rendu

Dans Éditeur, génère un relief ou sélectionne un pinceau puis touche les cases une à une. Rouvre les outils par Ordres. Le lien de partage encode le terrain et jusqu’à 180 modifications, sans l’état de la bataille. La sauvegarde reste intacte jusqu’à Jouer. L’éditeur ne vérifie pas que les deux bases restent reliées après modification.

Les deux jeux de maillages utilisent les mêmes modèles Blender. Le plateau, les villages et les figurines sont rendus en 3D avec Three.js. La vue générale utilise les modèles allégés. Le zoom ou la qualité Max chargent les figurines détaillées. Éco conserve les modèles légers et désactive les ombres. Si WebGL est indisponible, le mode classique reste accessible.

Régénérer les deux bibliothèques depuis la racine du dépôt avec Blender 4.3.

```sh
KIT=pocket blender -b -t 4 -P tools/atelier.py -- atelier
KIT=1 blender -b -t 4 -P tools/atelier.py -- atelier
```

# Braise 2.0 · L’atelier des écluses

[Scène de référence sous Blender](atelier.webp) · [Jouer en classique](classique.html)

Sélectionne un blindé puis touche **2×** pour examiner sa peinture et son mécanisme autour de sa position actuelle. **1×** rend la vue d’ensemble. En pause, choisis **Pause tactique** pour garder les commandes et arrêter le temps. Touche ▶ pour relancer la bataille.

Le menu de pause propose trois missions sur le même plateau. Les deux écluses conservent les règles de la version 1.0. Dans Le blocus, garde les deux ponts sans interruption pendant 20 secondes. Dans Convoi de nuit, résiste 120 secondes à des renforts plus fréquents. Détruire la citadelle rouge fonctionne aussi pour ces deux missions. La sauvegarde reste commune aux trois missions. Changer de mission remplace la bataille en cours après confirmation.

Le terrain, les bosquets et la résine sont précalculés sous Cycles. Les sept assemblages mobiles et bâtiments utilisent les maillages Blender dans une scène Three.js orthographique. Le relief des figurines est projeté au-dessus du plan tactique. La peinture, les reflets et les ombres de contact sont simulés en jeu. Le mode Éco ou une indisponibilité de WebGL réutilisent les figurines précalculées de la version 1.0.

Depuis la racine du dépôt avec Blender 4.3, ces commandes régénèrent respectivement la scène de référence et le fichier .blend dans le dossier parent du dépôt, le terrain et les maillages.

```sh
blender -b -t 4 -P tools/atelier.py -- atelier
PLATE=1 blender -b -t 4 -P tools/atelier.py -- atelier
KIT=1 blender -b -t 4 -P tools/atelier.py -- atelier
```

# Braise 1.0

Le champ de bataille repose sur un socle en coupe avec des berges en relief et des ponts à treillis. Le plateau est incliné en paysage et vu de dessus en portrait. Ouvre la pause pour changer de vue. Le jeu mémorise ce choix et corrige la visée tactile selon la perspective.

[Mobile](apercu-1.0.webp) · [Bureau](bureau-1.0.webp)

# Braise 0.9

Les deux camps disposent de bâtiments et de véhicules modélisés dans Blender. Les blindés, les dirigeables et les tourelles utilisent seize vues par camp. La visée reste continue entre les vues. Les arbres utilisent cinq silhouettes.

Les vues sont précalculées avec Cycles. Le dessin Canvas prend le relais pendant le chargement ou en cas d’échec. Pour régénérer la [planche](miniatures.webp) depuis la racine avec Blender 4.3, lance `blender -b -t 4 -P tools/miniatures.py -- braise`.

[Mobile en Max](apercu-0.9.webp) · [Bureau en Max](bureau-0.9.webp)

# Braise 0.8

Repère la fonderie à ses verrières, les extracteurs à leur volant et les bastions à leurs canons doubles. Les dirigeables ont des empennages aux couleurs de leur camp. Les impacts projettent des étincelles suivies de fumée.

[Mobile en Max](apercu-0.8.webp) · [Bureau en Max](bureau-0.8.webp)

# Braise 0.7

Les fonderies ont des toitures en dents de scie et des fours incandescents. Les écluses tournent au fil du courant et les deux rives se couvrent de bosquets. Le terrain est mis en cache et recalculé au changement d’orientation ou de qualité.

[Mobile en Max](apercu-0.7.webp) · [Bureau en Max](bureau-0.7.webp)

# Braise 0.6

Sélectionne des blindés puis touche la roue près du pont. Quatre secondes de présence sans blindé ennemi suffisent à prendre l’écluse. Elle rapporte un engrenage par seconde même si tu repars. La présence des deux camps bloque la capture et le revenu. Si un ennemi commence à reprendre le pont, le revenu reste suspendu. Les aéronefs ne peuvent pas capturer une écluse.

[Aperçu mobile](apercu-0.6.webp) · [Aperçu bureau](bureau-0.6.webp)

# Braise 0.5

Glisse un cadre autour des blindés et aéronefs alliés, puis relâche pour les sélectionner. Touche ensuite un point de destination ou un ennemi. Un cadre vide conserve la sélection. Les bâtiments et les troupes adverses restent exclus.

[Aperçu mobile](apercu-0.5.webp) · [Aperçu bureau](bureau-0.5.webp)

# Braise 0.4

Touche la citadelle turquoise puis la carte pour fixer le ralliement des prochains renforts. Touche la citadelle deux fois pour retirer le drapeau. Les blindés affichent le trajet par les ponts. Les anneaux turquoise signalent les filons exploitables et les points turquoise indiquent où construire un bastion.

[Aperçu mobile](apercu-0.4.webp)

# Braise 0.3

Les cercles indiquent la portée des troupes sélectionnées. Un panache de fumée signale une unité sous 55 % de résistance.

# Braise 0.2 · Feu concentré

Touche un ennemi pour le désigner à la sélection. Tes troupes le poursuivent jusqu’à portée de tir. **Tenir** annule cette priorité.

# Braise 0.1 · Les deux écluses

Une escarmouche steampunk en temps réel contre l’ordinateur. La Compagnie turquoise et la Ligue rouge se disputent les ateliers d’une vallée coupée par deux écluses. Détruis la citadelle adverse avant la chute de la tienne.

- Sélectionne une unité ou toute l’escadre puis touche le terrain. Les unités tirent automatiquement. Tenir annule la marche.
- Les blindés passent par les ponts. Les aéronefs franchissent le fleuve et peuvent attaquer l’économie adverse.
- Installe un extracteur sur le gisement doré de ta rive pour financer les renforts. Les bastions défendent les passages. La construction nécessite une unité amie à proximité.
- La vapeur se recharge. À partir de 50 %, une surpression double la cadence de tir pendant sept secondes.
- En portrait, ta base est en bas. En paysage, elle est à gauche. La pause ouvre le guide et la commande de redémarrage. La bataille est enregistrée dans ce navigateur.

Les graphismes et le moteur sont propres au Lab. La [séquence d’Aaron Layton](https://x.com/AaronLayton/status/2134726448825184403) donne un exemple de lisibilité des combats au-dessus d’une rivière. Cette première carte propose deux itinéraires et une réserve de vapeur commune. Aucun fichier de Command & Conquer n’est requis.
