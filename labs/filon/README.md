# Filon · Pilotage distant

Touchez une machine pour autoriser son fonctionnement au-delà de 36 blocs. Il faut relier un relais et un entrepôt au réseau. Une opération distante demande deux unités d’énergie de plus.

## Filon 3.0 · Vol et survie

Le bouton **Vol** en haut de l’écran permet d’activer séparément la gravité et la survie. Toutes deux sont désactivées par défaut, y compris pour les sauvegardes antérieures.

- **Gravité** active l’inertie et attire le vaisseau vers les gisements. L’attraction varie avec le minerai et les blocs retirés ou posés. Les points turquoise indiquent la trajectoire probable sur 2,6 secondes sans nouvelle poussée. Une croix orange prévient d’un choc. **Miner** freine momentanément. **Tracé** stabilise le vaisseau pendant le forage. Désactiver la gravité rétablit le réglage d’inertie de l’atelier.
- **Survie** consomme de l’oxygène hors du rayon de trois blocs autour de la base, plus rapidement pendant le forage. Dans **Vol**, une glace rend 40 points d’oxygène et deux cuivres réparent 30 points de coque. Les chocs au-delà de 2,4 blocs/s abîment le vaisseau. Les plaques de coque atténuent les dégâts. La base restaure les deux jauges gratuitement. À zéro, le secours ramène le vaisseau à la base et prélève une unité du minerai le plus abondant si la soute est chargée.

Les réglages et réserves sont conservés entre les ceintures. À la reprise, la vitesse repart de zéro. La gravité est une approximation locale par groupes de 4 × 4 blocs dans un rayon de 12 blocs. Le tracé ne tient pas compte des futures extractions.

[Ordinateur de vol mobile](vol-3.0.webp) · [Trajectoire sur bureau](orbite-3.0.webp)

## Filon 2.9 · Stations automatisées

Dans **Bâtir**, place un entrepôt, puis relie une foreuse ou une raffinerie en alignant des convoyeurs sur les cases voisines. Les panneaux ordinaires fonctionnent toujours. Le convoyeur permet un deuxième passage si la machine dispose d’un trajet continu par convoyeurs jusqu’à l’entrepôt principal. Les stocks d’un même réseau restent partagés.

En mode **Miner**, touche une machine pour consulter les stocks et la prévision du prochain cycle de trois secondes. Choisis ensuite une machine de la liste pour régler la priorité, la mettre en pause, filtrer le minerai d’une foreuse ou limiter le stock d’alliage visé par une raffinerie. Les règles sont enregistrées par ceinture et disparaissent au démontage.

Chaque réseau dispose de deux unités d’énergie par cycle. La base en ajoute cinq, une pile quatre, un relais deux et un panneau une. Une extraction coûte deux unités, un raffinage trois. À chaque passage les machines prioritaires travaillent en premier. Les seconds passages utilisent le solde. Les machines au-delà de 36 blocs se mettent en veille. Le bilan ne tient pas compte de tes déplacements ou de ton propre forage après fermeture du panneau.

[Commandes mobiles](station-2.9.webp) · [Convoyeurs sur bureau](convoyeurs-2.9.webp)

## Filon 2.8 · Galeries et châssis

**Tracé** immobilise le vaisseau. Glisse sur la roche dans le cercle de six blocs. Les numéros indiquent l’ordre de forage, y compris les obstacles entre la cible et le laser. Relâche pour creuser. Un nouveau tracé remplace le précédent. **Miner** rend la main au pilote et réactive le forage automatique.

Dans **Atelier → Châssis libre**, glisse depuis une case vide pour assembler plusieurs pièces. Pars d’une pièce pour effacer et récupérer le cuivre. **Miroir** reproduit le geste de l’autre côté du cockpit. Le coût, la vitesse maximale et la recharge solaire sont prévisualisés pendant le geste. Une pièce isolée ou un manque de cuivre invalide tout le geste. **Annuler** remonte jusqu’à 50 gestes tant que cet atelier reste ouvert.

Les pièces et les blocs extraits restent enregistrés au format précédent. Le tracé en cours et l’historique d’annulation sont temporaires.

[Atelier mobile](atelier-2.8.webp) · [Forage sur bureau](galerie-2.8.webp)

## Filon 2.7

Le vaisseau, les modules de coque, la plateforme, la foreuse, la raffinerie et les réserves sont modélisés dans Blender. Les trois minerais ont chacun huit variantes de roche. Les jets, les éclats et les lumières restent animés en jeu.

Les vues sont précalculées avec Cycles. Le dessin Canvas prend le relais pendant le chargement ou en cas d’échec. Pour régénérer la [planche](miniatures.webp) depuis la racine avec Blender 4.3, lance `blender -b -t 4 -P tools/miniatures.py -- filon`.

[Mobile en Max](apercu-2.7.webp) · [Bureau en Max](bureau-2.7.webp)

# Filon 2.6

La poussée règle la longueur des jets. Les traînées persistent pendant les virages, les nacelles sont ventilées et chaque module de coque possède son propre habillage. Le forage détache des fragments et révèle de nouvelles arêtes.

[Mobile en Max](apercu-2.6.webp) · [Bureau en Max](bureau-2.6.webp)

# Filon 2.5

Les filons affleurent sur les arêtes des roches. Des éclats jaillissent au contact du laser. Le vaisseau reçoit des nacelles blindées et la piste de recharge se repère au H lumineux.

[Mobile en Max](apercu-2.5.webp) · [Bureau en Max](bureau-2.5.webp)

# Filon 2.4

Chaque cycle de production montre les transferts des foreuses et raffineries vers leur entrepôt. Les marqueurs empruntent les modules reliés par les côtés. Les ressources sont créditées dès la production. Touche une machine pour vérifier les stocks, repérer les foreuses sans minerai à portée ou masquer les flux pour la session.

[Aperçu mobile](apercu-2.4.webp) · [Aperçu bureau](bureau-2.4.webp)

# Filon 2.3

Dans Bâtir, choisis une pièce et glisse dans les deux tiers supérieurs pour la voir au-dessus du doigt. Un contour rouge indique un emplacement refusé. Pour une foreuse, le cercle indique la portée de trois blocs. Un trait rejoint le minerai exploitable le plus proche. Un cercle orange signale une zone sans minerai. Relâche pour poser la pièce.

[Aperçu mobile](apercu-2.3.webp) · [Aperçu bureau](bureau-2.3.webp)

# Filon 2.2

Touche les minerais en haut pour ouvrir le radar. Choisis cuivre, glace ou prisme pour baliser le bloc naturel le plus proche dans un rayon de 18 blocs. La balise est temporaire et disparaît après extraction, changement de ceinture ou rechargement.

[Aperçu mobile](apercu-2.2.webp)

# Filon 2.1

Le laser chauffe les veines de minerai et fait apparaître des fissures. Les étincelles des tuyères restent dans le sillage du vaisseau.

# Filon 2.0 · Châssis libre

Dans **Atelier**, choisis une pièce et touche une case de la grille 5 × 5. Chaque plaque augmente la masse. Les tuyères augmentent la vitesse limite et les panneaux produisent du courant. Touche une pièce pour la retirer contre remboursement. Garde une liaison par les côtés jusqu’au cockpit.

Le mode inertiel conserve la vitesse après relâchement. **Miner** freine. Pour atterrir, approche à moins de trois cases d’une base, d’un panneau ou d’un relais et ralentis à 1,5 case/s au maximum. La plateforme charge automatiquement les réserves du réseau toutes les trois secondes. Glisse pour repartir.

# Filon 1.0

Glisse dans la scène pour piloter, relâche pour freiner. Le laser attaque la roche proche. Touche un bloc pour viser un filon. Le cuivre est orange, la glace bleue, les prismes violets et l’alliage vert. Les fragments dérivent avant d’être aspirés dans un rayon de cinq cases.

## Premier trajet

- Bâtis un relais avec 6 cuivre et 3 glace. La flèche turquoise indique la base. Touche un relais pour voyager sur le réseau.
- Suis la flèche orange vers la première épave en (8, −8). Touche-la à six cases ou moins puis approche pour aspirer le butin.
- Dans l’atelier, équipe le laser double, la batterie, le tracteur, le hangar ou les turbines. Dans Réorganiser les modules, sélectionne un équipement puis sa nouvelle position. Les deux côtés du vaisseau sont symétriques. Le tracteur double la portée et les deux drones rapportent les fragments jusqu’à 24 cases.
- Un portail permet de rejoindre les orbites de Nérée, Ione et Ferrum. Ces trois biomes se répètent avec des terrains générés et favorisent respectivement la glace, les prismes et le cuivre. Touche la base pour retrouver une ceinture visitée.

## Stations

Dans Bâtir, touche une case libre ou glisse dans les deux tiers supérieurs pour viser au-dessus du doigt. Pilote en bas de l’écran. Démonter restitue les matériaux et le contenu du module. Les minerais reposés se minent sur commande.

Place une foreuse à trois cases ou moins d’un gisement. Relie-la par les côtés à un entrepôt et une raffinerie, directement ou via des panneaux. Toutes les trois secondes, la foreuse extrait un bloc naturel et la raffinerie convertit 2 cuivre et 1 glace en 1 alliage. Sans entrepôt, les fragments restent sur place. Touche une machine en mode Miner pour déposer des matières premières ou récupérer le stock. Les machines fonctionnent à 36 cases ou moins du vaisseau.

Les piles, relais et bases rechargent le vaisseau. Base lance le retour automatique. À sec, le remorquage coûte un minerai si disponible.

La partie reste dans ce navigateur. Les anciennes ceintures conservent leur géologie. Visite une nouvelle ceinture pour trouver les cavités cristallines. La simulation s’arrête dans les menus et en arrière-plan. Sauvegarde toutes les trois secondes et après construction, hors remorquage.
