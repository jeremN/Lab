# Veille 5.0 · Les trente nuits

[Lire le journal de la campagne](campaign.html#journal) · [Journal sur mobile](journal.webp) · [Expéditions sur bureau](expeditions.webp)

**Journal ◆** signale une décision disponible. Chaque chapitre dure cinq nuits. Tu peux choisir une réponse une seule fois ou laisser passer le chapitre. Les effets affichés s’appliquent immédiatement. Feuillette les pages précédentes pour retrouver tes décisions. Une ancienne partie reprend à son chapitre actuel, sans choix rétroactif.

**Expéditions** partage une seule équipe entre quatre destinations. Le Silence interrompt sa marche. La date de retour en tient compte et les voyages qui dépasseraient la nuit 30 sont indisponibles en campagne. Les voyages déjà lancés avant la mise à jour continuent vers les ruines.

| Destination | Coût initial | Marche | Retour |
| --- | --- | --- | --- |
| Ruines | 3 huiles | 3 étapes | 5 bois et 3 huiles, avec une colonie possible dès la nuit 8 |
| Scierie | 2 huiles | 2 étapes | 6 bois |
| Col | 4 huiles | 4 étapes | 8 huiles et la clé de l’observatoire |
| Observatoire | 5 huiles | 4 étapes | Carte du ciel et −8 peur, une seule fois |

Quatre épilogues de victoire et deux de défaite dépendent des habitants, de la peur, des voyages, des choix et de la dernière aurore. Le mode infini conserve les voyages sans imposer les chapitres. La partie courte reste indépendante.

La campagne utilise le gestionnaire de sauvegardes partagé du Lab. Une copie précédente permet de récupérer un état valide et deux onglets ne peuvent plus écraser silencieusement leur progression respective.

## Veille 4.4 · La cathédrale solaire

[Les cinq tours sans sauvegarde](campaign.html#soleil) · [Campagne](campaign.html) · [Portrait](cathedrale.webp) · [Bureau](soleil.webp)

La visite commence face à la cathédrale. Utilise les flèches pour comparer les cinq mécanismes. Reviens à la cathédrale, touche son nom puis **Aurore** et **Retour à la cité**. Compare les brèches prévues en vue générale et passe la nuit pour dépenser les deux charges.

En campagne, touche la tour puis **Observer la tour** pour voir son mécanisme de près. Chaque amélioration remplace le niveau précédent. La cathédrale conserve le balayage et la direction du phare. Le [guide des Fournaises](FOURNAISES.md) détaille les coûts et les capacités.

## Veille 4.3 · Les guildes

[Visite sans sauvegarde](campaign.html#quartiers) · [Vue mobile](guildes-mobile.webp) · [Vue bureau](guildes.webp)

Dans la [campagne](campaign.html), sélectionne un quartier, ouvre **Réseau** et touche **Observer ce quartier**. Les flèches passent d’une rue à l’autre. **Vue générale** retrouve la ville entière. Pendant un chantier, la caméra revient au-dessus du plan pour placer les bâtiments.

Chaque nuit, un quartier relié, sans froid ni brèche et comptant au moins trois habitants gagne un palier de cohésion. Sinon, il en perd un. Les anciennes villes démarrent au palier zéro sans perdre leurs bâtiments.

| Palier | Évolution |
| --- | --- |
| 0 · Campement | Maisons mansardées et ateliers à sheds |
| 1 · Voisinage | Première nuit stable |
| 2 · Atelier | Passerelles sur l’anneau extérieur |
| 3 · Guilde | Maisons à tourelle, remparts et −1 de peur par nuit sauf pendant le Silence |

Les remparts signalent une guilde ou un bastion construit. Seul le bastion occupé arrête la Marée noire. Les distilleries et hospices utilisent les nouveaux modèles. Les deux bibliothèques se régénèrent depuis la racine avec `blender -b -t 4 -P tools/rues.py -- atelier`. Éco garde les maillages légers. Auto utilise les modèles détaillés en visite. Élevé et Max les chargent aussi en vue générale.

## Veille 4.2 · Les cinq nuits

[Campagne](campaign.html) · [Exercice sans sauvegarde](campaign.html#ombres) · [Prévision mobile](menace.webp) · [Marée noire sur bureau](maree.webp)

L’exercice commence à la nuit 21. Ouvre **Prévoir**, regarde quelles équipes attirent les Veilleurs puis touche la Verrière et passe ses ouvriers au repos. Compare les brèches et les arrivées prévues avant de valider la nuit.

| Menace | Effet | Parade |
| --- | --- | --- |
| Veilleurs | +2 de force dans une rue attaquée dont les ouvriers travaillent | Donner une nuit de repos |
| Brume | −2 de portée dans une rue alimentée attaquée, −1 dès la Couronne | Relais ou lumière d’un projecteur, même réfléchie |
| Marée noire | +2 de corruption par brèche, +1 dans la rue suivante, dans le sens horaire | Un bastion occupé ou les secours bloquent la propagation |
| Silence | Les éclaireurs n’avancent pas et le repos ne réduit plus la peur | Sanctuaires et veillée commune |
| Éclipse | Le foyer perd ses deux huiles de production et le besoin de chaleur double | Stocker l’huile et chauffer davantage |

Le cycle se renouvelle toutes les cinq nuits. L’ordre des quatre premières manifestations dépend de la graine et du cycle. L’éclipse revient toujours en dernier. Les six quartiers sont attaqués toutes les dix nuits. La prévision annonce aussi la menace suivante. Les anciennes villes conservent leurs ressources et leur jour, avec les nouvelles règles dès la prochaine nuit. La partie courte reste indépendante.

## Veille 4.1 · Les rues de verre

[Campagne](campaign.html) · [Exercice sans sauvegarde](campaign.html#optique) · [Portrait](optique-mobile.webp) · [Bureau](optique-bureau.webp)

Dans l’exercice, ouvre **Forges · Réseau** et oriente le projecteur vers l’Abbaye. Le rayon doré quitte la Verrière et le Canal perd son reflet bleu. Observe les brèches prévues, puis règle la chaufferie pour combattre le froid de la dixième nuit.

- **Réseau** indique pour chaque rue sa chaleur, sa connexion et sa portée face à la vague. Le panneau précise aussi la fatigue et la corruption du quartier choisi.
- **Projecteur** — 3 bois. Chaque appareil allumé dans un quartier relié dépense une huile par nuit. Il ajoute 6 de portée dans une rue voisine. Les appareils d’un quartier partagent leur direction et leur interrupteur.
- **Miroir** — 2 bois. Le premier miroir de la rue visée renvoie le rayon une seule fois vers la rue suivante, dans le même sens. Il ajoute 4 de portée sans combustible. Un rayon ne rétablit ni les emplois ni la liaison au réseau.
- **Obstacles** — Les hospices, sanctuaires, distilleries et bastions bâtis par le joueur peuvent intercepter un rayon ou limiter la portée centrale. Le chantier avertit avant la dépense. Les maisons de décor ne comptent pas.
- **Vapeur** — Même lumière coupée, la chaleur arrive par les conduites. Les quatre puissances donnent de 0 à 3 degrés et un hospice ajoute un degré par quartier équipé. Le besoin est de 1, ou 2 durant une éclipse. Chaque quartier habité sous ce seuil ajoute 2 de peur avant les autres effets.

La campagne et la survie infinie gardent la clé de sauvegarde existante. Les obstacles et le froid s’appliquent aussi aux anciennes villes. Vérifie **Prévoir** avant de passer la nuit. La partie courte garde ses règles.

## Veille 4.0 · Les convois

Dans la [campagne](campaign.html), ouvre **Prévoir → Accueil prioritaire**. Choisis un quartier et vérifie les transferts à l’aube avant de valider la nuit. Si le refuge est plein, éteint ou percé, les autres quartiers accessibles prennent le relais. Les anciennes parties utilisent la proximité par défaut.

Les porteurs de lanternes suivent l’anneau extérieur puis la rue de leur quartier. Les silhouettes de chaudières et les volutes des fronts rendent les limites de la ville visibles. La densité du brouillard dépend du réglage graphique.

## Veille 3.0

Fais évoluer le brasier en phare pour repousser les vagues de ténèbres dans la campagne de trente nuits ou en mode infini. Consulte [Les Fournaises](FOURNAISES.md) pour les coûts, la portée du feu et les éclipses. La partie courte conserve ses règles.

[Mobile](apercu-3.0.webp) · [Bureau](bureau-3.0.webp)

# Veille 2.5

Le phare domine une cuvette glaciaire bordée de sapins. Les conduites de vapeur relient les quartiers au cœur de la cité. Observe les lampes le long des axes pour distinguer les rues alimentées des rues éteintes.

[Mobile en Max](apercu-2.5.webp) · [Bureau en Max](bureau-2.5.webp)

# Veille 2.4

Dans **Prévoir**, choisis un quartier marqué ◆, puis rouvre la prévision et touche **Protéger**. Le phare réserve deux huiles pour couvrir ce quartier pendant la prochaine nuit, même durant une éclipse. Le faisceau empêche les attaques et les départs, sans rétablir le réseau des lampes. Une seule cible à la fois. Ouvre **Prévoir** pour libérer le faisceau avant la nuit. La décision est enregistrée avec ta partie.

[Aperçu mobile](apercu-2.4.webp) · [Aperçu bureau](bureau-2.4.webp)

# Veille 2.3

Dans Bâtir, choisis un plan pour rapprocher la caméra. Les cercles turquoise suggèrent des emplacements libres. Tu peux aussi toucher tout autre emplacement valide entre les anneaux. Après la pose, la caméra revient à la vue de la cité. Les cinq bâtiments disposent de silhouettes distinctes.

[Aperçu mobile](apercu-2.3.webp) · [Aperçu bureau](bureau-2.3.webp)

# Veille 2.2

Touche **Prévoir** pour simuler la nuit sans avancer la partie. Le bilan inclut les déplacements, la perte de relais et les retours des éclaireurs. Touche un quartier pour le sélectionner et ajuster ses métiers avant la nuit.

[Aperçu mobile](apercu-2.2.webp)

# Veille 2.1

Le phare balaie les toits des six quartiers. Les chutes de neige deviennent plus intenses pendant les éclipses.

# Veille · Les trente nuits

[Campagne 3D](campaign.html) · [Partie courte](index.html)

Le phare alimente directement les Forges et le Faubourg. Chaque quartier éclairé relaie la lumière vers ses voisins. Essaie de couper les deux sources pour voir où il faut implanter des relais. Le nombre sur une étiquette indique les habitants. Les losanges annoncent les attaques.

- Commence par affecter des habitants à la production d’huile et de bois. Après trois nuits de travail, ils se reposent. Vérifie le bilan avant de passer la nuit.
- Ouvre **Bâtir** et touche une parcelle entre les anneaux. Un bastion a besoin de trois résidents. Un relais permet de franchir un secteur éteint et disparaît s’il intercepte une attaque. La disposition des six secteurs est fixe. La construction est libre sur la couronne extérieure avec quatre emplacements par secteur.
- Le conseil ☰ ouvre les décrets, les lentilles et les expéditions. Deux colonies peuvent contribuer à la production. Une peur de 70 entraîne des émeutes. À 100, ou sous 24 habitants, la cité tombe.
- Une éclipse frappe toutes les cinq nuits. Tous les dix jours elle touche toute la carte. La survie infinie se lance depuis le conseil et remplace la campagne après confirmation.

Les sauvegardes des parties courtes et longues sont indépendantes. La campagne utilise WebGL 2. Sans cette prise en charge, le jeu ouvre le format court.
