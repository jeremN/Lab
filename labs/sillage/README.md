# Sillage 35.0 · Chantiers orbitaux

**Sillage → Quais → Visiter le chantier 3D** ouvre le quai sélectionné en temps réel. Le cargo, le remorqueur et l’escorte restent des unités de soutien. Sur un emplacement libre, la vue 3D propose le modèle spécialisé du quai. Utiliser le tableau des quais pour commander un autre modèle. L’aperçu montre la coque complète avant commande, puis les sections apparaissent au rythme de la production. Quitter la vue n’interrompt pas la commande.

**Sillage RTS → Campagne → Quai 07 → Chantier 3D** donne accès à Épervier et Rempart. Le chantier utilise directement la file de construction, le métal livré par les mineurs, les effectifs et le temps de simulation du système. Lancer le temps pour terminer la commande. Le bouton Transferts ouvre la carte des systèmes et les contrôles de sélection de la flotte. Une unité terminée est soumise aux règles habituelles de transfert et de carburant. Ce chantier est indépendant du stock logistique du jeu de pilotage.

Une station alliée disputée subit des dégâts à raison d’un portique par 90 secondes simulées. Un blocus seul détruit un portique en 180 secondes. Les trois portiques sont visibles dans le chantier. Le blocus réduit la cadence de 42 points et chaque portique perdu de 15 points, avant bonus. Réparer restaure jusqu’à un portique pour 2 000 t. Les anciennes sauvegardes sans champ yard.loss35 commencent intactes.

**Visite** — Glisser pour regarder autour de soi. Maintenir les boutons + et − pour zoomer, longer la galerie ou déplacer l’ascenseur. La navette effectue un trajet automatique. Les points de vue intérieurs sont des parcours guidés. Le choix du décor est indépendant du système de campagne. Les quatre décors partagent l’installation de production.

**Rendu** — Auto adapte la résolution et les ombres au type de pointeur et au nombre de cœurs disponibles. Éco réduit la définition et désactive les faisceaux. Max active les ombres et les éclairages locaux. Les faisceaux sont des volumes transparents et les réflexions sont approximatives. Le chantier montre des modèles modulaires dédiés. Les modèles tactiques de la flotte restent indépendants.

Depuis labs/sillage, lancer `blender -b -P foundry.py` pour reconstruire foundry.bin. Le générateur utilise les fonctions de port.py. Le visualiseur réemploie artisan.json, les textures minérales et Three.js. Le chargement nécessite WebGL et DecompressionStream. Les tests de compatibilité se lancent depuis la racine avec `node --test tests/sillage*.mjs`.

## Sillage 30.0 · Les chantiers de Port Nacre

Dans l’accueil WebGL, **Échelles** suit un technicien de la passerelle extérieure de Cathédrale jusqu’au plan d’ensemble des deux chantiers de 8 km. Le curseur interrompt la visite pour cadrer une photo. En mouvement réduit, lancer la lecture manuellement. La distance affichée correspond à la distance entre la caméra et sa cible. **Photo libre** conserve sa caméra indépendante.

Les éléments de maintenance sont générés avec `blender -b -P artisan.py` depuis ce dossier. Le visiteur charge artisan.json à la première ouverture. La profondeur de champ est calculée dans focus30.js à partir du tampon de profondeur, uniquement pendant la visite. La poussière est éclairée par une approximation du faisceau dans le repère du hangar.

**Quais** gère une flottille logistique distincte des quatre géants exposés. Sélectionner un modèle puis Construire. Les étapes de construction sont indiquées dans le tableau de bord. Chaque quai garde son unité après sa mise en service. Libérer recycle la moitié du métal. Les affectations sont modifiables.

- Convoi rapporte 3 t toutes les 30 secondes, en plus de la livraison de base de 6 t. Le stock est limité à 200 t.
- Entretien réduit le coût des réparations après les duels et combats d’escadre. Le blindage, la poussée, le bouclier et l’arme sont communs à ces deux modes. L’usure alimente le rendu du hangar et limite la santé de départ.
- Renfort RTS accélère la production de 6 % par unité dans le système actif de la campagne Nacre si une station alliée est sous contrôle. Les unités logistiques restent au port.
- Chaque modèle double l’effet de sa spécialité. Les livraisons et constructions suivent l’horloge locale, même une fois le jeu fermé.

Les deux jeux lisent la clé locale `sillage.port.v1` sur la même origine. Le chantier ne réécrit aucune sauvegarde de campagne. Si la clé est illisible, les changements restent temporaires.

## 28.0 · Vol orbital

**Vol orbital** relie la vue des quais extérieurs au verrouillage de la coque en cale. **Hangar** conserve l’approche courte. La préférence système de réduction des animations passe directement à la cale. Le son reste désactivé au départ. Le bouton de son active la ventilation et les purges pendant la visite.

**Photo libre** ouvre une caméra autour du chantier ou du géant sélectionné. Faire glisser pour tourner, pincer pour zoomer et déplacer deux doigts pour décaler le cadrage. La souris propose aussi la molette et Maj + glisser. Les boutons +, −, Déplacer et Recentrer sont disponibles sur écran tactile. **Photo PNG** enregistre le rendu sans interface. La même caméra est accessible avec **Photo** en cale.

Pour observer l’assemblage, choisir un des quatre géants puis ouvrir **Photo libre**. Le curseur révèle le maillage par couches depuis la quille. La progression, les manutentions et le raccord de ravitaillement sont des animations de présentation sans effet sur la campagne.

## Reproduire les rendus

- Exécuter `python patina28.py` dans ce dossier avec NumPy et Pillow pour les cartes de surface 2 048 et 1 024 pixels. Le choix du format dépend du pointeur tactile.
- Exécuter `node labs/sillage/port-review.cjs` depuis la racine du dépôt avec Playwright et Chromium pour exporter trois vues vers le dossier temporaire /tmp.
- Exécuter `blender -b -P port-light.py` depuis ce dossier. Le script reproduit les caméras dans Cycles et produit deck-light.png par échantillonnage hémisphérique des géométries fixes. Le calcul du rebond diffus est limité au pont de référence. Les autres variantes réutilisent cette approximation. Les reflets des éclairages sont projetés sur le sol. Les rendus Cycles servent de référence de géométrie et d’éclairage et ne comprennent ni le ciel ni les effets de post-traitement WebGL.

## Les grands chantiers

Sur l’accueil 3D, choisir un chantier sous le nom de la coque. **Port Nacre** accueille les premières manœuvres, **Le Mausolée** possède des pylônes sombres et un balisage rouge, **L’Héliostat** des gradins ocre, **La Basilique** des contreforts élancés et **La Fosse** une charpente à ciel ouvert. La sélection est locale à la visite. La baie dépend du gabarit du vaisseau. Les grandes unités restent en chantier ouvert.

Le second menu passe de l’approche aux quais extérieurs et à quatre points de vue. La traverse de 15,4 km porte les amarrages d’Obélisque (1,4 km), Oracle (380 m), Cathédrale et Couronne (8 km chacune). Ces quatre expositions partagent les maillages et matériaux de Sillage RTS. Elles conservent la coque jouable sélectionnée pour les missions. Le retour à l’approche est automatique lors de l’entrée au hangar.

Les quais extérieurs sont chargés à la demande dans outer.js et nécessitent DecompressionStream. Les versions détaillées se chargent en sélectionnant une vue rapprochée. Les portiques, le berceau et le sas suivent une chorégraphie de présentation. Les projecteurs, la brume intégrée aux parois, les particules et les reflets locaux sont des approximations temps réel. En mode Économie, l’accueil 3D reste désactivé.

Le pont de la 26.2 monte en fin d’accostage. La hauteur du berceau est calculée sur les sommets de la coque au-dessus du vérin. La lumière de travail varie au passage des rampes. La couronne et les plateformes de ravitaillement entourent les trois premières baies. Le grand chantier reste ouvert.

En 26.1, le sas octogonal et le plateau de maintenance encadrent la coque. La lumière diffusée dans la cale est intégrée du point de vue jusqu’aux surfaces du port, en 14 échantillons par rayon ou 7 avec pointeur tactile. Les halos ponctuels sont regroupés en un seul appel de dessin. Les accumulateurs et les patins hydrauliques proviennent de port.py.

[Accueil orbital](index.html) → **Hangar** pour entrer au port. Toucher la coque pour inspecter les systèmes ou sélectionner Armement. Réglages donne accès aux livrées, aux pièces mobiles et aux autres éclairages. Explorer et Combat ramènent au départ avec la coque jouable sélectionnée. Les spécimens Halo et Chrysalide restent en exposition. Galerie et décors conserve les autres visites.

Le niveau Économie conserve l’accueil léger. La préférence système de réduction des animations passe directement à l’étape suivante. Le bouton Passer et Échap permettent de raccourcir un trajet.

Les dimensions de référence proviennent de architecture.js. Les baies mesurent 98, 198, 550 et 1 050 mètres. La coque est normalisée sur une longueur de 3,38 unités. Atlas utilise la cale sèche pour ses raccords. Les bras ciblent les sommets de la coque au repos. Les ouvriers et remorqueurs gardent une taille constante en mètres. L’accostage est une animation de présentation, sans simulation de collisions.

Exécuter `blender -b -P port.py` dans ce dossier pour produire port.json. Le module port.js instancie les éléments et gère le cadrage, les navettes et le soudage. Aucune sauvegarde de partie supplémentaire.

# Sillage 25.2 · Impacts

Dans le [champ de tir](index.html#demo), tirer sur la cible puis ouvrir Cible ∞ pour activer le bouclier. Les six arcs intérieurs donnent la pression des compartiments le long des deux flancs. La partie claire indique l’air restant, les repères orange signalent un feu. La couronne bleue indique le bouclier actif. Les déformations suivent la rotation de la cible. Les filaments de la lance, ondes secondaires et braises supplémentaires sont désactivés à qualité réduite ou si les animations réduites sont demandées.

# Sillage 25.1 · Vesper et Palan

[Vesper en exploration](index.html?coque=vesper#escale) et [Palan en tactique](tactique.html?coque=palan) sont interchangeables dans les deux sélecteurs. Vesper gagne en accélération au prix de sa résistance. Le transporteur Palan emporte une défense de bord pour ces missions. La démo Arsenal conserve son équipement. Les maillages de vol sont générés avec `blender -b -P models/sillage/vol.py` depuis la racine du Lab. Le mode éco utilise les sections simplifiées.

Dans **Hangar → Comparer**, choisir une coque et activer **Poussée**. Les deux prototypes sont disponibles à l’inspection. Vesper survole aussi Titan.

| Prototype | Épure | Projections WebGL | Blender |
|---|---|---|---|
| [Vesper](flotte.html#vesper) · 392 m | [Six vues](concepts/vesper.png) | [Comparer](planches/vesper.webp) | [Frégate](../../models/sillage/vesper.blend) |
| [Palan](flotte.html#palan) · 336 m | [Six vues](concepts/palan.png) | [Comparer](planches/palan.webp) | [Transporteur](../../models/sillage/palan.blend) |

Vesper remplace la version à anneau. Les deux dérives laissent passer le jet et les échangeurs suivent les flancs. Palan sépare la chaîne propulsive des quatre citernes. Dans Dominion, les adversaires corrigent leur vitesse de rapprochement en conservant la dérive latérale. Les touches transmettent une impulsion et les accessoires proches du point d’impact peuvent se détacher. La longueur des jets de freinage dépend de l’orientation des tuyères par rapport à la vitesse.

Depuis la racine du dépôt, générer les épures avec NumPy et Pillow, puis les maillages et les projections.

```sh
python models/sillage/epures.py
for m in vesper palan; do
  blender -b --python-exit-code 1 -P models/sillage/salve_blend.py -- "$m"
done
python models/sillage/planches.py vesper palan
```

## Sillage 24.24 · Dard

[Hangar](index.html#dard) · [Concept à six vues](concepts/dard.png) · [Projections WebGL](planches/dard.webp) · [Source Blender](../../models/sillage/Dard.blend)

La proue de cet intercepteur de 108 m se divise autour du rail de visée. Les deux longerons portent chacun six écailles. Dans le hangar, ouvrir **Réglages** et faire glisser **Écailles** pour découvrir les guides en commençant par la poupe. La commande **Ouïes moteur** relève séparément les volets au-dessus des conduites de cuivre.

En vol détaillé, la poussée et la demande de refroidissement commandent le déploiement. Chaque plaque conserve sa zone de détachement. Le mode Éco utilise la coque simplifiée. Les caractéristiques du vaisseau et les données de sauvegarde sont inchangées.

```sh
blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- Dard
python models/sillage/bake.py dard
python models/sillage/cale.py dard
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py dard
```

# Sillage 24.23 · Les trois Vigie

[Planche des trois silhouettes](concepts/vigie-abc.png) · [Revue de la flotte](planches/revue.webp)

| Hangar | Commande dans Réglages | Six vues | Source |
| --- | --- | --- | --- |
| [Vigie B · Renseignement](index.html#vigie) | **Repli radar** fait pivoter les deux antennes autour de leurs longerons. | [Concept](concepts/vigie.png) · [WebGL](planches/vigie.webp) | [Blender](../../models/sillage/Vigie.blend) |
| [Vigie A · Furtif](index.html#vigie-a) | **Évents** soulève les douze lames devant les deux tuyères plates. | [Concept](concepts/vigie-a.png) · [WebGL](planches/vigie-a.webp) | [Blender](../../models/sillage/Vigie-A.blend) |
| [Vigie C · Interception](index.html#vigie-c) | **Obturateur** protège la lentille verte de la nacelle déportée. | [Concept](concepts/vigie-c.png) · [WebGL](planches/vigie-c.webp) | [Blender](../../models/sillage/Vigie-C.blend) |

Depuis le menu principal, choisir une coque dans le hangar puis toucher **Retour**. Le jeu mémorise la variante sur cet appareil pour les vues détaillées. Les trois versions gardent les caractéristiques de la frégate de 80 m et les mêmes sauvegardes. Le mode Éco utilise une silhouette simplifiée commune. Les spécialités sont visuelles.

Chaque fichier Blender contient la planche de conception, les pièces éditables et les UV. Les vues WebGL montrent la coque au repos avec ses équipements de jeu. Les volets moteur restent indépendants de la commande principale.

```sh
for ship in Vigie Vigie-A Vigie-C; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- "$ship"
done
python models/sillage/bake.py vigie vigie-a vigie-c
python models/sillage/cale.py vigie vigie-a vigie-c
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py vigie vigie-a vigie-c
```

# Sillage 24.22 · Vigie et Atlas

La [Vigie d’origine](https://github.com/jeremN/Lab/blob/7aec7fd/models/sillage/Vigie.blend) a été remplacée en 24.23.

| Hangar | Mécanisme | Six vues | Source |
| --- | --- | --- | --- |
| Vigie · 80 m | Deux têtes binoculaires sur couronnes tournantes | [Concept](https://github.com/jeremN/Lab/blob/7aec7fd/labs/sillage/concepts/vigie.png) · [WebGL](https://github.com/jeremN/Lab/blob/7aec7fd/labs/sillage/planches/vigie.webp) | [Blender](https://github.com/jeremN/Lab/blob/7aec7fd/models/sillage/Vigie.blend) |
| [Atlas · 146 m](index.html#tanker) | Deux cuves longitudinales et deux raccords à trois étages | [Concept](concepts/atlas.png) · [WebGL](planches/atlas.webp) | [Blender](../../models/sillage/Atlas.blend) |

Dans **Réglages**, déplacer **Balayage** pour orienter les quatre lentilles de Vigie vers les flancs. Les pare-soleil et les télémètres tournent avec les têtes optiques. **Ouïes moteur** relève les volets au-dessus des deux nacelles.

Sur Atlas, déplacer **Raccords** pour observer les manchons télescopiques et les griffes de fermeture. Les raccords sortent latéralement sous les conduites de vapeur. Le lien du [hangar](index.html#tanker) reste distinct de la [carte du vol libre](index.html#atlas).

Les planches WebGL montrent les mécanismes au repos. Les sources Blender contiennent les concepts, les pièces éditables et les UV. Le jeu anime les pièces et ajoute les tuyères et les éléments de refroidissement. Le mode Éco conserve les silhouettes simplifiées.

```sh
for ship in Vigie Atlas; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- "$ship"
done
python models/sillage/bake.py vigie atlas
python models/sillage/cale.py vigie atlas
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py vigie atlas
```

# Sillage 24.21 · Citadelle et Épervier

| Hangar | Mécanisme | Six vues | Source |
| --- | --- | --- | --- |
| [Citadelle · 218 m](index.html#citadelle) | Six pistes balisées et douze portes escamotables | [Concept](concepts/citadelle.png) · [WebGL](planches/citadelle.webp) | [Blender](../../models/sillage/Citadelle.blend) |
| [Épervier · 52 m](index.html#epervier) | Ailes ajourées à flèche variable et quatorze volets de refroidissement | [Concept](concepts/epervier.png) · [WebGL](planches/epervier.webp) | [Blender](../../models/sillage/Epervier.blend) |

Dans **Réglages**, déplacer **Hangars** pour ouvrir les baies de Citadelle depuis la poupe vers la proue. Chaque paire de portes recule avant de coulisser dans le blindage. En vol, les départs et les retours des drones déclenchent la manœuvre.

Sur Épervier, **Flèche des ailes** commande les deux pivots et **Ouïes moteur** relève les volets au-dessus des nacelles. En vol, la poussée règle la position des ailes.

Les planches WebGL montrent Citadelle baies ouvertes et Épervier ailes repliées. Les sources Blender contiennent les concepts, les pièces éditables et les UV. Le jeu anime les portes et les ailes, puis ajoute les tuyères et les éléments de refroidissement. Le mode Éco conserve les silhouettes simplifiées.

```sh
for ship in Citadelle Epervier; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- "$ship"
done
python models/sillage/bake.py citadelle epervier
python models/sillage/cale.py citadelle epervier
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py citadelle epervier
```

# Sillage 24.20 · Noria et Foudre

| Hangar | Mécanisme | Six vues | Source |
| --- | --- | --- | --- |
| [Noria · 108 m](index.html#noria) | Trois paires de caisses sur fourches télescopiques | [Concept](concepts/noria.png) · [WebGL](planches/noria.webp) | [Blender](../../models/sillage/Noria.blend) |
| [Foudre · 112 m](index.html#foudre) | Deux canons à recul axial avec bobines de cuivre et rails de guidage | [Concept](concepts/foudre.png) · [WebGL](planches/foudre.webp) | [Blender](../../models/sillage/Foudre.blend) |

Dans **Réglages**, déplacer **Fret** pour écarter les caisses de Noria en commençant par l’arrière. La vue arrière du concept fixe le nombre de tuyères à deux. Les portes et leurs crémones restent solidaires des cadres. **Présenter le fret** joue un cycle complet.

Sur Foudre, **Recul** permet d’examiner les glissières à mi-course. **Essai de recul** enchaîne trois impulsions. Les deux planches WebGL montrent les coques au repos, avec les radiateurs du jeu au-dessus des moteurs. Les sources Blender contiennent les planches de conception et les pièces éditables. Les animations utilisent les groupes de pièces dans `flottille.js`. Le mode Éco conserve les silhouettes légères.

```sh
for ship in Noria Foudre; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- "$ship"
done
python models/sillage/bake.py noria foudre
python models/sillage/cale.py noria foudre
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py noria foudre
```

# Sillage 24.19 · Soute et Nourrice

| Hangar | Mécanisme | Six vues | Source |
| --- | --- | --- | --- |
| [Soute · 177 m](index.html#soute) | Trois cuves cryogéniques sur berceaux ouverts, deux conduites pivotantes | [Concept](concepts/soute.png) · [WebGL](planches/soute.webp) | [Blender](../../models/sillage/Soute.blend) |
| [Nourrice · 139 m](index.html#nourrice) | Quatre bras à double articulation avec anneaux d’amarrage éclairés | [Concept](concepts/nourrice.png) · [WebGL](planches/nourrice.webp) | [Blender](../../models/sillage/Nourrice.blend) |

Dans **Réglages**, déplacer **Conduites** ou **Bras** pour examiner les articulations à mi-course. Les planches WebGL montrent Soute en configuration de vol et Nourrice bras déployés. Les moteurs resserrés laissent passer les anneaux arrière pendant la manœuvre.

Les fichiers Blender intègrent les planches de conception et les pièces éditables. Le jeu anime les mécanismes dans le hangar sans simuler le transfert de carburant. Le mode Éco conserve les silhouettes simplifiées.

```sh
for ship in Soute Nourrice; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- "$ship"
done
python models/sillage/bake.py soute nourrice
python models/sillage/cale.py soute nourrice
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py soute nourrice
```

# Sillage 24.18 · Flèche et Essaim

| Hangar | Mécanisme | Six vues | Source |
| --- | --- | --- | --- |
| [Flèche · 38 m](index.html#fleche) | Deux éventails de six lames, axes étagés et ouïes moteur | [Concept](concepts/fleche.png) · [WebGL](planches/fleche.webp) | [Blender](../../models/sillage/Fleche.blend) |
| [Essaim · 186 m](index.html#essaim) | Six baies traversées par des rails de lancement, douze portes et six drones | [Concept](concepts/essaim.png) · [WebGL](planches/essaim.webp) | [Blender](../../models/sillage/Essaim.blend) |

Dans **Réglages**, déplacer **Éventail** pour contrôler les lames de Flèche. Leurs angles de butée diffèrent pour que les lames se superposent au repos et se séparent en mouvement. **Ouïes moteur** commande les volets au-dessus des deux propulseurs.

Sur Essaim, déplacer **Baies** pour inspecter les drones stationnés. **Lancer les drones** déclenche une sortie par paires puis leur rappel avant la fermeture. Cette démonstration du hangar utilise six instances du [drone existant](../../models/sillage/Drone.blend). Elle ne change pas les effectifs en combat.

Les planches WebGL montrent les lames déployées et les portes ouvertes. Les fichiers Blender contiennent les pièces éditables des coques et les planches de conception. Le jeu anime les mécanismes et ajoute les drones et les ouïes. Le mode Éco conserve les silhouettes simplifiées.

```sh
for ship in Fleche Essaim; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- "$ship"
done
python models/sillage/bake.py fleche essaim
python models/sillage/cale.py fleche essaim
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py fleche essaim
```

# Sillage 24.17 · Spectre et Prisme

| Hangar | Mécanisme | Six vues | Source |
| --- | --- | --- | --- |
| [Spectre · 88 m](index.html#spectre) | Laboratoire à douze modules, six rayons en treillis et moyeu tournant | [Concept](concepts/spectre.png) · [WebGL](planches/spectre.webp) | [Blender](../../models/sillage/Spectre.blend) |
| [Prisme · 64 m](index.html#prisme) | Observatoire à dix-huit facettes, six volets et trépied télescopique | [Concept](concepts/prisme.png) · [WebGL](planches/prisme.webp) | [Blender](../../models/sillage/Prisme.blend) |

Dans **Réglages**, déplacer **Angle** pour orienter l’anneau de Spectre ou **Optique** pour arrêter le déploiement de Prisme à mi-course. Les boutons **Faire tourner l’anneau** et **Déployer le télescope** lancent les cycles complets. Le mode Éco conserve les silhouettes simplifiées.

L’anneau tourne autour du tunnel fixe. Sur Prisme, les volets commencent à s’écarter avant que les trois glissières n’avancent le miroir secondaire. Le hangar distingue le poli des facettes de la couverture thermique. Ces mécanismes sont animés dans le jeu. Les fichiers Blender contiennent les pièces éditables, les UV et la planche de conception de chaque appareil.

Les planches WebGL utilisent les modèles du hangar. Les cinq projections orthographiques partagent une échelle par vaisseau. Prisme est présenté déployé. Pour reproduire cette passe depuis la racine du dépôt, exécuter les commandes suivantes.

```sh
for ship in Spectre Prisme; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- "$ship"
done
python models/sillage/bake.py spectre prisme
python models/sillage/cale.py spectre prisme
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py spectre prisme
```

# Sillage 24.16 · Basalte et Élingue

| Hangar | Mécanisme | Six vues | Source |
| --- | --- | --- | --- |
| [Basalte · 94 m](index.html#basalte) | Trépans contrarotatifs, mandrins, carters segmentés et cabine centrale | [Concept](concepts/basalte.png) · [WebGL](planches/basalte.webp) | [Blender](../../models/sillage/Basalte.blend) |
| [Élingue · 67 m](index.html#elingue) | Fourches télescopiques à galets, portique en treillis et cabine décalée | [Concept](concepts/elingue.png) · [WebGL](planches/elingue.webp) | [Blender](../../models/sillage/Elingue.blend) |

Dans **Réglages**, utiliser **Avance** ou **Course** pour examiner la translation à l’arrêt. **Lancer les trépans** déclenche trois tours avec accélération puis freinage. Sur Élingue, **Sortir les fourches** montre le coulissement du premier étage suivi de l’allongement du second. Les mécanismes détaillés sont animés dans le jeu. Le mode Éco utilise les formes simplifiées.

Les planches WebGL montrent les outils rentrés. Chaque fichier Blender embarque sa planche de conception. Pour reconstruire les modèles et vérifier les commandes depuis la racine du dépôt, exécuter les commandes suivantes.

```sh
for ship in Basalte Elingue; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- "$ship"
done
python models/sillage/bake.py basalte elingue
python models/sillage/cale.py basalte elingue
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py basalte elingue
```

# Sillage 24.15 · Cabestan et Étau

Dans **Réglages**, déplacer **Ouverture** pour immobiliser la pince à la position voulue. Le bouton de manœuvre lance un cycle complet. Sur les modèles détaillés, les deux mécanismes utilisent chacun douze groupes mobiles. Le mode Éco conserve les silhouettes simplifiées.

| Hangar | Mécanisme | Six vues | Source |
| --- | --- | --- | --- |
| [Cabestan · 162 m](index.html#cabestan) | Bras articulés, vérins à double ancrage, patins et tambour de treuil | [Concept](concepts/cabestan.png) · [WebGL](planches/cabestan.webp) | [Blender](../../models/sillage/Cabestan.blend) |
| [Étau · 73 m](index.html#etau) | Mors parallèles, guides, chemises télescopiques et dents rapportées | [Concept](concepts/etau.png) · [WebGL](planches/etau.webp) | [Blender](../../models/sillage/Etau.blend) |

Les vues du dessus des concepts guident le sens de fermeture des deux outils. Les projections WebGL montrent la géométrie effectivement jouée, avec Étau ouvert à 55 % pour dégager les dents. Les fichiers Blender contiennent les planches et les éléments séparés. Le jeu anime les pièces dans `flottille.js`.

```sh
for ship in Cabestan Etau; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/flottille.py -- "$ship"
done
python models/sillage/bake.py cabestan etau
python models/sillage/cale.py cabestan etau
python models/sillage/revue.py
node --test tests/flottille.test.mjs
python tests/coques2415.py
```

# Sillage 24.14 · Bastide, Orque et Cathédrale

Dans le hangar 3D, les liens **Concept** et **Modèle · 6 vues** apparaissent sous les dimensions de chaque bâtiment. Les planches de contrôle utilisent le maillage texturé du hangar, sa livrée de série et un éclairage fixe. La rotation et les réglages de la partie restent indépendants de ces images.

| Vaisseau | Détail à examiner | Planches | Source |
| --- | --- | --- | --- |
| [Bastide · 312 m](index.html#bastide) | Bouclier frontal, couloir traversant, conduites et passerelle décalée | [Concept](concepts/bastide.png) · [WebGL](planches/bastide.webp) | [Blender](../../models/sillage/Bastide.blend) |
| [Orque · 219 m](index.html#orque) | Proue arrondie, courbure des ailes, dérive et ventre ivoire | [Concept](concepts/orque.png) · [WebGL](planches/orque.webp) | [Blender](../../models/sillage/Orque.blend) |
| [Cathédrale · 504 m](index.html#cathedrale) | Cinq travées, contreforts, antennes et nacelles arrière | [Concept](concepts/cathedrale.png) · [WebGL](planches/cathedrale.webp) | [Blender](../../models/sillage/Cathedrale.blend) |

Dans **Réglages**, essayer **Blindage** puis **Transit et poussée** sur les deux nefs. Sur Orque, ouvrir les radiateurs. Le mode Éco utilise des profils simplifiés. Le modèle détaillé charge les textures de couleur et de relief adaptées à la qualité choisie, de 1 024 à 4 096 pixels. Les pièces animées du moteur de jeu complètent la structure exportée depuis Blender.

[Comparer les 39 silhouettes](planches/revue.webp)

Pour reconstruire et contrôler cette passe depuis la racine du dépôt, utiliser les commandes suivantes.

```sh
for ship in Bastide Orque Cathedrale; do
  blender -b -t 4 --python-exit-code 1 -P models/sillage/arsenal.py -- "$ship" || exit 1
done
python models/sillage/bake.py bastide orque cathedrale
python models/sillage/cale.py
python models/sillage/revue.py
node --test tests/nefs.test.mjs tests/pressure.test.mjs tests/sillage*.test.mjs
python tests/coques2414.py
```

## Sillage 24.13 · Écarlate II C, Isthme et Vesper

Chaque vaisseau dispose de sa propre planche de conception et de six projections du maillage affiché en jeu. Dans le hangar, choisir un détail puis glisser pour tourner autour de la pièce. **Recentrer** rétablit la vue d’ensemble.

| Coque | Inspection | Planches | Source Blender |
| --- | --- | --- | --- |
| [Écarlate II C](flotte.html#ecarlate-ii-c) · 448 m | [Tranchant](flotte.html?vue=tranchant#ecarlate-ii-c) · [Fourche](flotte.html?vue=fourche#ecarlate-ii-c) | [Concept](concepts/ecarlate-ii-c.png) · [WebGL](planches/ecarlate-ii-c.webp) | [29 262 triangles](../../models/sillage/ecarlate-ii-c.blend) |
| [Isthme](flotte.html#isthme) · 624 m | [Hangars](flotte.html?vue=hangars#isthme) · [Pistes](flotte.html?vue=pistes#isthme) | [Concept](concepts/isthme.png) · [WebGL](planches/isthme.webp) | [44 460 triangles](../../models/sillage/isthme.blend) |
| [Vesper](flotte.html#vesper) · 392 m | [Anneau](flotte.html?vue=anneau#vesper) · [Ailettes](flotte.html?vue=ailettes#vesper) | [Concept](concepts/vesper.png) · [WebGL](planches/vesper.webp) | [35 840 triangles](../../models/sillage/vesper.blend) |

Le 03 conserve la lame haute du croquis initial, plus marquée que sur la vue de profil de la planche. Ses quatre sorties carrées sont ouvertes. Il est jouable dans [Dominion](dominion.html#ecarlate-ii-c).

Isthme et Vesper sont des prototypes du hangar et du [survol de Titan](index.html#titan). Les quatre jets du porte-escadre suivent ses deux coques. Les hangars sur deux niveaux, la suspension du réacteur et les ailettes sont fixes. Les projections de dessus et de face fixent la largeur de Vesper. La planche comparative des [39 silhouettes](planches/revue.webp) utilise une échelle propre à chaque case.

Depuis la racine du dépôt, régénérer les sources, contrôler les ouvertures et rendre les planches de jeu avec les commandes suivantes.

```sh
for ship in ecarlate-ii-c isthme vesper; do
  blender -b -t 3 --python-exit-code 1 -P models/sillage/salve_blend.py -- "$ship" || exit 1
  blender -b "models/sillage/$ship.blend" --python-exit-code 1 -P tests/fleet2413.py || exit 1
done
blender -b -t 3 --python-exit-code 1 -P models/sillage/dominion.py
python models/sillage/planches.py ecarlate-ii-c isthme vesper
python models/sillage/revue.py
python tests/patina.py
python tests/ecarlate248.py ecarlate-ii-c
python tests/prototypes.py
python tests/titan.py
```

## Sillage 24.12 · Écarlate II B

[Croiseur entier](flotte.html#ecarlate-ii-b) · [Biseau](flotte.html?vue=biseau#ecarlate-ii-b) · [Passerelle](flotte.html?vue=passerelle#ecarlate-ii-b) · [Concept en six vues](concepts/ecarlate-ii-b.png) · [Projections WebGL](planches/ecarlate-ii-b.webp) · [Dominion](dominion.html#ecarlate-ii-b) · [Source Blender](https://raw.githubusercontent.com/jeremN/Lab/main/models/sillage/ecarlate-ii-b.blend)

Dans le hangar, choisir **Écarlate → Série II → B**. **Biseau** montre le retrait de la quille sous le rail et les joues portant le 02. **Passerelle** cadre les deux ponts vitrés, le réflecteur et ses supports. Glisser pour tourner, pincer pour zoomer et toucher **Recentrer** pour retrouver la vue d’ensemble.

Le modèle de 448 m suit les contours du dessin de profil et la poupe à six moteurs, malgré les quatre sorties apparentes sur le dessus de la planche. La parabole et les tourelles sont fixes. Les 56 286 triangles sont répartis en 25 lots WebGL.

## Revue de la flotte en 24.12

[Comparer les 39 silhouettes actualisées en 24.13](planches/revue.webp). Chaque case utilise sa propre échelle. Les teintes servent à lire les volumes. Cette revue comprend 11 coques JSON du hangar et 28 modèles binaires, drone inclus. Elle exclut les éléments de décor et les versions procédurales du mode Éco. Les pièces mobiles sont représentées au repos.

| Priorité de reprise | Observation et travail proposé |
| --- | --- |
| Écarlate II C | Distinguer sa lame et ses bras de ceux du I C, dernière variante sans concept dédié de cette série. |
| Isthme, Vesper | Rendre lisibles les accès aux hangars et la suspension de l’anneau en vue de côté. |
| Bastide, Orque, Cathédrale | Différencier les entrées, la hauteur des ponts et la découpe des trois coques traversantes. |
| Cabestan, Étau | Distinguer les articulations des pinces de remorquage et des mors de récupération. |
| Rempart, Zénith, Chrysalide | Reprendre les surfaces en conservant les profils propres aux trois bâtiments et les points d’attache. |

Pour chaque reprise, valider le concept à six vues avant Blender, puis contrôler la silhouette de jeu, les attaches, la variante économique et la lisibilité sur écran tactile.

```sh
blender -b -t 3 --python-exit-code 1 -P models/sillage/salve_blend.py -- ecarlate-ii-b
blender -b models/sillage/ecarlate-ii-b.blend --python-exit-code 1 -P tests/ecarlate_chisel.py
python tests/patina.py
python models/sillage/planches.py ecarlate-ii-b
python tests/ecarlate248.py ecarlate-ii-b
python models/sillage/revue.py
```

## Sillage 24.11 · Écarlate II A

[Croiseur entier](flotte.html#ecarlate-ii-a) · [Étrave](flotte.html?vue=etrave#ecarlate-ii-a) · [Vérins](flotte.html?vue=verins#ecarlate-ii-a) · [Concept en six vues](concepts/ecarlate-ii-a.png) · [Projections WebGL](planches/ecarlate-ii-a.webp) · [Dominion](dominion.html#ecarlate-ii-a) · [Source Blender](https://raw.githubusercontent.com/jeremN/Lab/main/models/sillage/ecarlate-ii-a.blend)

Dans le hangar, choisir **Écarlate → Série II → A**. Le bouton **Étrave** cadre les deux lèvres métalliques du rail et le blindage écarlate. **Vérins** permet de voir les tiges, bagues et conduites dans les logements latéraux. Glisser pour tourner autour du détail, pincer pour zoomer et toucher **Recentrer** pour revenir au croiseur entier.

Le croiseur de 448 m porte quatre vérins fixes, des persiennes inclinées et une passerelle en gradins. Pour résoudre la différence entre le dessus et l’arrière de la planche, le modèle suit la poupe et le profil avec deux colonnes de trois moteurs. Le maillage WebGL regroupe 69 140 triangles en 26 lots.

Pour reconstruire la source avec sa planche incorporée et contrôler la géométrie depuis la racine du dépôt, utiliser les commandes suivantes.

```sh
blender -b -t 3 --python-exit-code 1 -P models/sillage/salve_blend.py -- ecarlate-ii-a
blender -b models/sillage/ecarlate-ii-a.blend --python-exit-code 1 -P tests/ecarlate_prow.py
python tests/patina.py
python models/sillage/planches.py ecarlate-ii-a
python tests/ecarlate248.py ecarlate-ii-a
```

## Sillage 24.10 · Écarlate I C

[Croiseur entier](flotte.html#ecarlate-c) · [Lame](flotte.html?vue=lame#ecarlate-c) · [Radiateurs](flotte.html?vue=radiateurs#ecarlate-c) · [Concept en six vues](concepts/ecarlate-c.png) · [Projections WebGL](planches/ecarlate-c.webp) · [Dominion](dominion.html#ecarlate-c) · [Source Blender](https://raw.githubusercontent.com/jeremN/Lab/main/models/sillage/ecarlate-c.blend)

Dans le hangar, choisir **Écarlate → Série I → C**, puis **Lame** ou **Radiateurs**. Le glissement fait tourner la vue autour de la pièce choisie. Pincer pour examiner les détails. **Recentrer** rétablit le cadrage d’ensemble.

La lame du croiseur de 448 m présente deux lèvres métalliques autour du rail axial. Ses plaques rouges suivent la pente du tranchant. À l’arrière, chaque bras porte deux rangées de 32 ailettes de cuivre reliées aux collecteurs. La teinte chaude des ailettes est un effet de matériau fixe. Le jeu rassemble les pièces éditables dans Blender en 26 lots pour un total de 42 932 triangles.

Pour reconstruire la source et vérifier les ouvertures des radiateurs depuis la racine du dépôt, utiliser les commandes suivantes.

```sh
blender -b -t 3 --python-exit-code 1 -P models/sillage/salve_blend.py -- ecarlate-c
blender -b models/sillage/ecarlate-c.blend --python-exit-code 1 -P tests/ecarlate_lance.py
blender -b -t 3 --python-exit-code 1 -P models/sillage/series.py
python tests/patina.py
python models/sillage/planches.py ecarlate-c
python tests/ecarlate248.py ecarlate-c
```

## Sillage 24.9 · Écarlate I B

[Inspecter la cale](flotte.html?vue=cale#ecarlate-b) · [Croiseur entier](flotte.html#ecarlate-b) · [Concept en six vues](concepts/ecarlate-b.png) · [Projections WebGL](planches/ecarlate-b.webp) · [Dominion](dominion.html#ecarlate-b) · [Source Blender](https://raw.githubusercontent.com/jeremN/Lab/main/models/sillage/ecarlate-b.blend)

Dans le hangar, choisir **Écarlate → Série I → B → Cale**. Faire glisser pour tourner autour du berceau et pincer pour examiner le palan. **Recentrer** rétablit la vue d’ensemble du croiseur de 448 m.

La cale s’ouvre sur bâbord. Deux rails bordent le berceau de lancement et une coursive protégée surplombe la navette. La grue jaune repose sur une couronne de rotation. Son crochet passe dans l’anneau de levage. La grue et la navette sont statiques. L’éclairage des lampes de la cale est calculé dans le matériau WebGL.

La source Blender contient la planche et les sous-ensembles de bâbord séparés par fonction. Le jeu les regroupe par matériau pour la vue éclatée et les dégâts. Le maillage compte 41 384 triangles. Pour le reconstruire et vérifier les dégagements depuis la racine du dépôt, utiliser les commandes suivantes.

```sh
blender -b -t 3 --python-exit-code 1 -P models/sillage/salve_blend.py -- ecarlate-b
blender -b models/sillage/ecarlate-b.blend --python-exit-code 1 -P tests/ecarlate_dock.py
blender -b -t 3 --python-exit-code 1 -P models/sillage/series.py
python tests/patina.py
python models/sillage/planches.py ecarlate-b
python tests/ecarlate248.py ecarlate-b
```

## Sillage 24.8 · Écarlate I A

[Concept en six vues](concepts/ecarlate.png) · [Projections WebGL](planches/ecarlate.webp) · [Hangar](flotte.html#ecarlate) · [Dominion](dominion.html#ecarlate) · [Source Blender](https://raw.githubusercontent.com/jeremN/Lab/main/models/sillage/ecarlate.blend)

Les mâchoires rouges encadrent le rail axial. Sur chaque flanc, deux groupes de six rétrofusées précèdent les batteries et les radiateurs en cuivre. La passerelle surplombe les treillis de poupe. Pour les cotes du croiseur de 448 m, le profil et la vue arrière du concept priment sur le dessus et le dessous qui montrent les moteurs côte à côte. Les quatre moteurs sont superposés sur le modèle. Les projections WebGL donnent les dimensions relatives réelles.

Le maillage passe de 113 188 à 61 848 triangles. La source contient la planche et les matériaux de base. Le jeu ajoute l’usure et les effets lumineux. Pour régénérer la source, lancer `blender -b -t 3 --python-exit-code 1 -P models/sillage/salve_blend.py -- ecarlate`. Pour recalculer aussi les sorties des rétrofusées des neuf coques, lancer `blender -b -t 3 --python-exit-code 1 -P models/sillage/series.py`.

## Sillage 24.7 · Salve C-218

[Concept en six vues](concepts/salve-c.png) · [Projections WebGL](planches/salve-c.webp) · [Hangar](flotte.html#salve-c) · [Dominion](dominion.html#salve-c) · [Source Blender](https://raw.githubusercontent.com/jeremN/Lab/main/models/sillage/salve-c.blend)

Les deux étraves de la corvette de 216 m restent séparées jusqu’à la traverse arrière. Celle-ci porte une tourelle à deux tubes. Chaque coque accueille deux rangées de quatre cellules, des échangeurs ventraux et un moteur sous un carénage octogonal. La vue de dessus fixe l’écartement des coques et le profil détermine leur hauteur. La vue avant du concept utilise une perspective.

Le modèle compte 15 724 triangles. La source contient la planche et les matériaux de base. Les effets de surface sont appliqués en WebGL. Pour reconstruire la source et le maillage, lancer `blender -b -t 3 --python-exit-code 1 -P models/sillage/salve_blend.py -- salve-c`. Pour régénérer aussi les axes des rétrofusées, lancer `blender -b -t 3 --python-exit-code 1 -P models/sillage/series.py`.

## Sillage 24.6 · Salve B-406

[Concept en six vues](concepts/salve-b.png) · [Projections WebGL](planches/salve-b.webp) · [Hangar](flotte.html#salve-b) · [Dominion](dominion.html#salve-b) · [Source Blender](https://raw.githubusercontent.com/jeremN/Lab/main/models/sillage/salve-b.blend)

La coque de 216 m s’élargit de la pointe jusqu’au carénage octogonal des quatre tuyères. Les deux batteries suivent la disposition symétrique de la vue de dessus. Chaque flanc découvre huit cellules sous le pli du blindage ivoire. La face ventrale porte les échangeurs et les trappes de maintenance.

Le modèle WebGL compte 21 430 triangles. La source Blender contient la planche et les matériaux de base. Le jeu ajoute l’usure et les effets lumineux. Pour reconstruire la source et le maillage, lancer `blender -b -t 3 --python-exit-code 1 -P models/sillage/salve_blend.py -- salve-b` à la racine du dépôt.

## Sillage 24.5.3 · Salve A-731

[Concept avant modélisation](concepts/salve.png) · [Modèle en six vues](planches/salve.webp) · [Hangar interactif](flotte.html#salve) · [Source Blender](https://raw.githubusercontent.com/jeremN/Lab/main/models/sillage/salve.blend)

[Comparer les flancs avant et après](planches/salve-flancs.webp) · En haut, la 24.5.2. En bas, la 24.5.3.

Les plaques latérales s’inclinent depuis les capots jusqu’à la ceinture de coque. La bande rouge épouse le pli du blindage. Les trappes du dessous suivent la pente du ventre et le canon dorsal conserve une seule paire de tubes. Le test des flancs mesure la pente à trois endroits sur chaque bord.

[Comparer les rendus du hangar](planches/salve-avant-apres.webp) · La version 24.5.1 est en haut et la version 24.5.2 en bas.

Les plaques du pont, les joints des capots, les cadres de la verrière et les colliers des nacelles sont modélisés. Le maillage de Salve A compte 31 768 triangles. Sa finition ivoire réduit le contraste des gravures et concentre les éclats de métal sur les arêtes. Les autres variantes gardent leur finition.

Les deux flancs de Salve A suivent désormais la même ligne de blindage depuis la proue. Trois cellules apparaissent de profil devant chaque capot de magasin. Le test `tests/salve_flanks.py` contrôle leur visibilité et l’alignement des plaques de chaque côté.

La planche de conception fixe le contour en vue de dessus et les hauteurs de profil. La proue et la poupe sont des interprétations en perspective. Pour le modèle de 216 m, les axes des deux moteurs suivent la vue de dessus. Leur face avant est blindée. Les deux tuyères s’ouvrent vers l’arrière.

Les panneaux ventraux, longerons, magasins et carénages sont modélisés. Les matériaux et l’usure sont calculés dans le jeu. Le fichier Blender contient les pièces avec les matériaux de base et la planche dans l’éditeur d’images. Pour le régénérer depuis la racine du dépôt, lancer `blender -b -t 3 --python-exit-code 1 -P models/sillage/salve_blend.py`.

## Sillage 24.4 · Les neuf coques du Dominion

Dans [Flotte 3D](flotte.html#salve), **Planche · 6 vues** ouvre les projections du modèle sélectionné. Les vues de dessus, profil, dessous, face et arrière partagent la même échelle sur chaque planche. La vue de trois quarts montre le volume en perspective. Pour comparer les 216 m de Salve aux 448 m d’Écarlate à la même échelle, utilise **Comparer** dans le hangar.

| Planches | A | B | C |
| --- | --- | --- | --- |
| Salve | [A-731 · nacelles sur longerons](planches/salve.webp) | [B-406 · pointe et poupe intégrée](planches/salve-b.webp) | [C-218 · double flèche](planches/salve-c.webp) |
| Écarlate I | [Mâchoires et batteries](planches/ecarlate.webp) | [Cale et grue](planches/ecarlate-b.webp) | [Lame et radiateurs](planches/ecarlate-c.webp) |
| Écarlate II | [01 · front haut](planches/ecarlate-ii-a.webp) | [02 · passerelle étagée](planches/ecarlate-ii-b.webp) | [03 · éventail](planches/ecarlate-ii-c.webp) |

[Préparer les futures planches et vérifier les maillages](../../models/sillage/PLANCHES.md)

## Sillage 24.3 · Les deux séries d’Écarlate

Dans **Flotte 3D**, sélectionne Écarlate, puis **Série I** ou **Série II**. Le changement de série conserve la lettre. **Comparer** montre deux coques à la même échelle. **Ouvrir Dominion** embarque la coque principale. Les variantes partagent les mêmes caractéristiques de vol et de combat.

| Variante | Série I | Série II |
| --- | --- | --- |
| A | [Batteries en galerie et proue fendue](flotte.html#ecarlate) | [01 · Face verticale et trois étages de moteurs](flotte.html#ecarlate-ii-a) |
| B | [Cale de réparation et portiques](flotte.html#ecarlate-b) | [02 · Étrave inclinée et passerelle haute](flotte.html#ecarlate-ii-b) |
| C | [Lame verticale et poupe bifide](flotte.html#ecarlate-c) | [03 · Coque en éventail et deux bras propulseurs](flotte.html#ecarlate-ii-c) |

[Les six Écarlate dans le moteur WebGL](ecarlate243.webp) · [Les trois Salve](salve243.webp)

Les trappes, conduites, couronnes de verrouillage et supports des magasins sont modélisés. Les vis, fines rainures et grilles de surface utilisent une texture de relief filtrée selon la distance. Le script `models/sillage/finish.py` produit les deux textures partagées. Les modèles et les axes des rétrofusées sont générés par `models/sillage/series.py`. Les tests `tests/patina.py` et `tests/series243.py` contrôlent respectivement les maillages et le passage du hangar à Dominion.

## Sillage 24.2 · Profils et mécanique du Dominion

[Salve](flotte.html#salve) · [Écarlate A](flotte.html#ecarlate) · [B et sa cale](flotte.html#ecarlate-b) · [C et sa lame](flotte.html#ecarlate-c) · [Les six coques](series242.webp)

Dans **Flotte 3D**, fais pivoter la coque ou sélectionne **Volume** pour examiner la forme sans peinture. **Rétros** allume les tuyères. Pour les trois variantes d’Écarlate, les cloches circulaires sont construites après la mise en forme du blindage.

![Écarlate A, B et C. Anciennes formes à gauche, nouvelles formes à droite.](profils242.webp)

La largeur maximale du quart avant, exprimée en pourcentage de la longueur du maillage, passe de 29,2 à 18,2 pour A, de 29,2 à 16,2 pour B et de 25,5 à 16,1 pour C. La lame de C garde sa hauteur. Les angles de prise de vue sont identiques dans chaque paire.

Les magasins de Salve montrent leurs vérins et leurs verrous. Certains capots sont représentés en position fermée. Les jupes des moteurs sont segmentées et les anneaux internes apparaissent en vue arrière. Les capots et la navette de la cale de B sont fixes.

Une texture d’environnement HDR commune aux six coques fournit les reflets. Son éclairage est fixe. La sixième entrée des groupes exportés par Blender contient le masque d’usure des chanfreins. Lancer `python tests/patina.py` pour contrôler les données exportées et les proportions.

## Sillage 24.1 · Salve et Écarlate

[Inspecter Salve](flotte.html#salve) · [Inspecter Écarlate](flotte.html#ecarlate) · [Les six variantes en haute définition](series241.webp)

Les captures ci-dessous montrent les modèles 24.0 à gauche et 24.1 à droite, avec les mêmes angles et le même éclairage dans le comparateur WebGL.

![En haut, les magasins et les conduites de Salve. En bas, les galeries de tir et les treillis d’Écarlate.](avant-apres-241.webp)

Les coques ont désormais des ombres de contact calculées dans Blender. La cinquième entrée des groupes de maillage contient la visibilité ambiante par sommet, encodée en base64. Les autres coques conservent leur format à quatre entrées. Le shader des deux séries projette le relief, les éclats de peinture et la patine dans les coordonnées locales de chaque module. Les ombres de contact sont figées dans la position assemblée, y compris dans la vue en coupe.

Depuis la racine du dépôt, régénérer les géométries avec `blender -b -t 3 --python-exit-code 1 -P models/sillage/series.py`. Pour recréer la texture partagée, lancer `python models/sillage/finish.py` avec NumPy, Pillow et SciPy.

## Sillage 24.0 · Six coques du Dominion

[Salve](flotte.html#salve) et [Écarlate](flotte.html#ecarlate) disposent chacune de trois architectures. Dans **Flotte 3D**, choisis A, B ou C, puis **Rétros** pour examiner les jets en rotation. **Comparer** permet de choisir une autre variante dans la seconde fiche. Les deux vues partagent la même échelle.

| Version | Salve · 216 m | Écarlate · 448 m |
| --- | --- | --- |
| A | Nacelles indépendantes, magasins de flanc | Proue fendue, quatre moteurs superposés |
| B | [Aile delta, quatre moteurs intégrés](flotte.html#salve-b) | [Cale à tribord, portiques et passerelle à bâbord](flotte.html#ecarlate-b) |
| C | [Deux étraves reliées par une selle arrière](flotte.html#salve-c) | [Étrave verticale et poupe bifide](flotte.html#ecarlate-c) |

**Ouvrir Dominion** embarque la variante principale. En inspection, **Rétros** déclenche une impulsion et **Coupe** sépare les modules. En vol, **Freiner** dissipe 85 % de la vitesse en 0,8 seconde sans poussée. La perte d’un flanc éteint ses jets. Les performances restent communes aux trois variantes de chaque classe. Le choix de coque voyage dans le lien, sans modifier la sauvegarde.

![Les six variantes dans le comparateur, Salve à gauche et Écarlate à droite](series24.webp)

Depuis la racine, `blender -b -t 3 --python-exit-code 1 -P models/sillage/series.py` reconstruit les six maillages et les points de sortie de chaque tuyère dans `nozzles.js`. Les panaches sont intégrés dans le shader sur le volume local de chaque jet.

## Sillage 23.0 · Titan

[Survoler Titan](index.html#titan) ouvre le plan de vol du chantier. Choisis **Décoller** pour suivre Isthme. Les balises s’allument le long de la cale, les bras pivotent, les remorqueurs s’écartent et le porte-escadre allume ses moteurs. **Retour au vol** ou une poussée redonne la caméra au pilote. La démo ne remplace pas la sauvegarde de vol libre.

Dans une partie normale, rejoins le secteur du chantier Atlas, sélectionne **Vue 3D** puis **Titan · Survol**. L’anneau de 3,96 km de diamètre se situe en contrebas du plan de vol. Le chantier et ses navires constituent un décor animé. Les contrats et l’accostage se gèrent toujours à la station Atlas.

## Quatre architectures

- [Isthme](flotte.html#isthme) porte un pont de lancement longitudinal entre deux hangars de longueurs différentes, avec un îlot de commandement décalé à bâbord.
- [Vesper](flotte.html#vesper) présente un anneau ouvert, des bobines segmentées et deux épaules qui se prolongent jusqu’aux moteurs.
- [Écarlate](flotte.html#ecarlate) aligne deux rails autour du canon axial et superpose quatre moteurs à la poupe.
- [Salve](flotte.html#salve) porte seize silos répartis sur deux magasins latéraux courts et deux tourelles derrière la passerelle.

Le bouton **Volume** du comparateur neutralise les matériaux. Les deux dernières coques se pilotent aussi dans [Dominion](dominion.html). Les longueurs et les équipements sont fictifs.

[Comparaison avant à gauche et après à droite](flotte23.webp) · [Sortie de cale](titan23.webp) · [Vue mobile](titan23-mobile.webp)

Depuis la racine du dépôt, `blender -b -t 3 -P models/sillage/dominion.py` produit les quatre coques et le secteur de chantier. Le moteur instancie ce dernier 24 fois. Les groupes destructibles de Dominion restent séparés lors de l’export.

## Sillage 22.1 · Profondeur de champ

En [vol libre](index.html#escale), décolle puis touche **Vue 3D**. La caméra suit la coque et indique la distance au prochain objectif. Touche **Vue libre** pour tourner autour du vaisseau et pince ou utilise la molette pour prendre du recul.

- Les secteurs font 12 km de diamètre à raison de 60 m par unité. Pour dépasser les routes commerciales, contourne les deux portes par le haut ou le bas en vue tactique. Trois ceintures de roches occupent la périphérie. Le déplacement et les collisions de navigation restent sur un plan. Les formations en altitude servent de repères visuels.
- En perspective, Vigie mesure 80 m, le cargo 400 m et Atlas 1,2 km. Le [comparateur](flotte.html) utilise la même échelle dans les deux cadres. La vue tactique garde des silhouettes agrandies.
- Au [champ de tir](index.html#demo), lance une nuée et ouvre le ralenti **Missile**. Le corps mesure 6 m hors propulseur largable. Les torpilles du combat tactique mesurent 20 m selon son échelle de rendu. Les volumes de touche restent adaptés au jeu.
- Dans les [batailles tactiques](tactique.html), les modèles 3D sont de nouveau centrés sur leurs marqueurs, y compris après un changement de format.

[Chantier Atlas](profondeur.webp) · [Nébuleuse sur mobile](profondeur-mobile.webp) · [Caméra missile](poursuite.webp)

## Sillage 22.0 · Contrats Atlas

En [vol libre](index.html#escale), décolle ou reprends ton vol. Touche le nom du secteur en haut de l’écran pour ouvrir la carte stellaire. Le chantier propose une intervention par secteur. Un seul contrat peut être actif à la fois.

- **Secours** rapporte 130 crédits et un rang du Collectif. Rejoins le signal, puis approche la capsule à moins de 1,05 unité par seconde de vitesse relative.
- **Récupération** rapporte 165 crédits et un rang de la Ligue. Capture la boîte noire à moins de 0,7 unité par seconde. Elle ajoute deux unités de masse si la gestion du carburant est activée.

Maintiens **Guide** ou **G** pour stabiliser le vaisseau pendant une seconde à chaque rencontre, passer les portes du trajet retour et accoster au chantier Atlas. Le paiement a lieu à quai. Le comptoir permet de changer de coque. Tu peux suspendre le guidage depuis la carte, puis reprendre la mission sans perdre la cargaison. Les étapes terminées sont sauvegardées localement. Le temps de stabilisation en cours repart à zéro après rechargement.

Les traversées reconnaissent aussi Bastide, Mante, Cathédrale, Dard et Orque. Cathédrale peut lancer huit drones avec la touche E ou le bouton **Drones**. La reprise du vol libre accepte les 25 coques du catalogue.

[Tableau des contrats sur mobile](contrats-mobile.webp) · [Retour à Atlas sur bureau](retour-atlas.webp) · [Hangar](index.html#mante) · [Champ de tir](index.html#demo)

## Sillage 21.4 · À bord

Dans le [champ de tir](index.html#demo), choisis Mante, Bastide et Nuée. Tire une salve, puis touche la flèche circulaire à côté du son. Recule d’environ une demi-seconde, choisis **Missile** et appuie sur **Lire**. La caméra suit le premier missile en vol ou revient en poursuite si aucun missile n’est présent.

En duel, en escadre et au champ de tir, la relecture suspend la partie. Les huit dernières secondes restent en mémoire à 24 échantillons par seconde. Choisis la vitesse normale, la moitié ou le quart. La vue **Pont** se place au-dessus de la coque. Glisse sur l’image pour passer en orbite. Le curseur du bas règle la focale. **Album** et **PNG** enregistrent l’image sans interface. **Retour** reprend le combat. Restaurer la cible ou lancer une nouvelle partie efface la séquence.

La relecture WebGL reconstruit les positions en 3D à partir du combat sur plan. Elle réutilise les modèles disponibles et ne conserve ni le son ni tous les effets tactiques ou poses mécaniques. La sauvegarde ne contient aucune séquence.

[Poursuite sur mobile](poursuite-mobile.webp) · [Photo depuis la caméra missile](camera-missile.webp)

## Sillage 21.3 · Échos

Dans le [champ de tir](index.html#demo), pilote Mante face à Bastide avec **Nuée**. Ouvre **Cible ∞**, active le ralenti et le bouclier permanent. Compare une salve sans défense aux options **Leurres** puis **Brouillage**. Restaure la cible entre les essais pour effacer les projectiles, réinitialiser les défenses et comparer les compteurs.

- Les propulseurs orange se détachent avant la convergence des six missiles. Le jet devient bleu. Les missiles attirés par les leurres passent au rose et ceux qui perdent le verrouillage au violet.
- En duel, déclenche une esquive dès le lancement pour émettre deux leurres à portée des missiles. Le circuit **Bouclier** brouille les missiles entrants. Les tourelles anticipent le déplacement et leurs balles peuvent intercepter un autre missile sur leur trajet.
- Les balles de mitrailleuse qui entament la coque peuvent la traverser avec une vitesse réduite. Le bouclier se creuse et ondule autour du point touché.

[Leurres sur mobile](leurres-mobile.webp) · [Brouillage sur bureau](brouillage-bureau.webp)

Le combat et le champ de tir restent sur un plan. La déformation du bouclier est un effet de surface et ne modifie pas la zone de collision. Les contremesures de la cible ne modifient pas les sauvegardes.

## Sillage 21.2 · Sous pression

Au [champ de tir](index.html#demo), choisis Bastide comme cible. Essaie le plasma de flanc, puis le rail après avoir restauré la cible. Dans **Cible ∞**, choisis **Moteurs** et vise deux fois le même moteur pour provoquer une rupture. La cible reste ancrée et récupère ses points de coque pour prolonger les essais.

En duel et en escadre, chaque flanc possède trois compartiments. L’alerte indique la pression restante dans un compartiment touché, en priorité celui en feu. AR, MIL et AV désignent l’arrière, le milieu et l’avant. G et D indiquent le côté du vaisseau. Une fuite de gaz produit un recul et le feu s’éteint sous 16 % de pression. Le rail peut percer un deuxième compartiment en sortie. Un seul moteur en panne dévie la poussée. Les plaques arrachées héritent du mouvement du vaisseau.

Pour isoler les brèches, sélectionne **Bouclier** et relâche les commandes pendant quatre secondes hors surchauffe et à l’abri des tirs. Les points de coque perdus ne reviennent pas. La simulation utilise six réserves d’air indépendantes, sans circulation de gaz entre les pièces. Les avaries restent propres à la sortie en cours.

[Plasma sur mobile](plasma-mobile.webp) · [Rail sur bureau](rail-bureau.webp) · [Rupture du réacteur](rupture-bureau.webp)

## Sillage 21.1 · Nefs traversantes

Ouvre [Bastide](index.html#bastide), [Mante](index.html#mante) ou [Cathédrale](index.html#cathedrale). Dans **Réglages**, arrête la rotation et touche **Blindage** pour écarter les douze panneaux et inspecter les membrures. **Transit et poussée** fait traverser le hangar par une navette et oriente les tuyères. La navette suit un trajet de démonstration, sans collision simulée.

Dans le [champ de tir](index.html#demo), choisis une nef comme appareil ou comme cible. Les tuyères du pilote suivent les commandes de rotation. Le profil Éco en vol utilise une géométrie simplifiée. Les identifiants des anciens vaisseaux et le format des sauvegardes restent inchangés.

[Bastide ouverte sur bureau](bastide-ouverte.webp) · [Mante sur mobile](mante-hangar.webp)

## Sillage 21.0 · Les coursiers

Observe [Dard](index.html#dard) et [Orque](index.html#orque) au hangar. Les deux coques Blender ont douze plaques détachables chacune et des cartes de relief en trois résolutions.

Dans le [champ de tir](index.html#demo), choisis Dard, Orque comme cible et Vecteur comme arme. Ouvre **Cible ∞**, active **Astéroïde écran** et compare le tir direct aux deux arcs à la position de départ. Le point de passage est fixé au lancement. Les tirs trop courts ou lointains conservent la correction normale. La dernière zone arrachée apparaît au compteur.

## Sillage 20.7 · Champ de tir

Deux tourelles orientables protègent automatiquement ton vaisseau en duel et en escadre. Les adversaires Agile et Expert lancent des missiles. Le niveau Calme conserve le duel sans nuée adverse.

Dans **Cible ∞**, coche **Nuées vers moi** puis **Reprendre** pour recevoir six missiles d’exercice toutes les quatre secondes. Les tirs qui passent sont inoffensifs. Coche **Tourelles de la cible** pour tester tes propres missiles face à une défense. Le ralenti permet de suivre les rafales.

[Décoller en démo](index.html#demo) · [Capture sur écran mobile](champ-de-tir.webp)

Dans **Combat → Démo · Champ de tir**, choisis ton vaisseau et la cible parmi les coques du duel. La cible reste sur place, ne riposte pas et récupère toute sa vie après chaque impact. La démo ne donne aucune récompense.

- Pilote avec les commandes de vol habituelles. Relâche pour conserver ton élan, freine avec Maj ou **Freiner**. Tire avec F ou le bouton de l’arme.
- **Mitrailleuse** en démo, duel et escadre · Maintiens le tir pour tirer environ quinze balles par seconde. Une balle sur trois est traçante. Huit impacts sur la même coque enlèvent un point de vie. Tire par courtes rafales pour limiter la dispersion et éviter la coupure thermique.
- Change d’arme en vol. Essaie **Nuée** puis ouvre **Cible ∞** et active le ralenti et les tourelles de la cible. Les deux étages se séparent avant l’approche finale.
- Pour tester les conduites, choisis **Moteurs**, vise le même moteur deux fois au **Rail**. L’angle d’approche compte. La visée sur un moteur prend la main sur la souris. **Centre** réactive la souris.
- **Restaurer la cible** remet le blindage, efface les tirs et remet les compteurs à zéro. **Changer de vaisseau** ouvre les deux sélecteurs.

En combat, choisis le circuit **Bouclier** puis reste quatre secondes sans tir, poussée ni surchauffe pour isoler une panne. Les points de coque perdus restent à réparer. Les victoires en duel, escadre et campagne débloquent chacune une épave en exploration, respectivement en orbite, au relais et à la lune. Approche à moins de 2,2 u/s pour toucher 75 crédits une fois par épave et par expédition.

## Sillage 20.4 · Milan

[Hangar du Milan](index.html#milan) · [Combat](index.html#combat) · [Capture du hangar](milan.webp) · [Nuée en vol](salve-milan.webp)

Dans le hangar, ouvre **Réglages → Soute et batteries** pour déployer le magasin et tester les tourelles. En mode Économie, la coque simplifiée conserve les batteries. La soute détaillée nécessite le modèle Blender.

Dans **Combat**, sélectionne le Milan et une arme, puis lance **Duel orbital** ou **Escadre**. La salve alterne les canons. La nuée disperse six missiles. Le plasma brûle la cible, la lance exige de garder le cap et les ions retardent la riposte. Le rail et sa variante à correction limitée traversent une coque sans bouclier et perdent de la puissance à la sortie.

Une fuite orange indique un réacteur touché. Présente l’autre flanc ou répare en escadre. Un deuxième coup direct sur la même conduite peut détruire le navire. Sur une coque à 55 % ou moins, un perforant à pleine puissance peut déclencher la rupture au premier coup.

Le carnet de vol conserve quatre distinctions et leurs bonus dans ce navigateur. Les sauvegardes des modes restent séparées. La reprise d’exploration continue conserve l’état de vol du pilote. Le trafic et les objets mobiles du secteur sont recréés.

# Sillage 20.3 · Accueil

**Campagne** ouvre Les voix de la Passe. **Explorer** réunit le vol libre et la traversée. **Combat** donne accès au duel, aux escadres, à Tactique (dont la démo Arsenal) et à Dominion. **Hangar** regroupe inspection, comparaison et décors. Les progressions restent indépendantes.

Anciens scénarios en accès direct · [Frontière](frontiere.html) · [Sauvetage](secours.html)

# Sillage 20.2 · [Flotte 3D](flotte.html)

Le bouton [Volume](volumes.webp) neutralise les matériaux pour inspecter les formes. Les deux prototypes utilisent des profils et des contours modélisés dans Blender.

Rotation au doigt ou aux flèches, zoom à deux doigts ou à la molette. Comparer synchronise les angles et adapte le cadrage à chaque coque. Longueurs fictives. Isthme et Vesper sont des prototypes en inspection uniquement, avec des caractéristiques indicatives. Écarlate et Salve sont jouables dans Dominion.

# Sillage 20.0 · Prises de guerre

Dans [Dominion](dominion.html), approche à 38 m d’un ennemi à mi-coque ou en panne et maintiens **Prise** pendant deux secondes. L’équipage capturé rejoint les alliés. Une victoire finance l’arsenal du hangar. Les blindages et radiateurs achetés persistent entre les missions. Les deux coques Écarlate et Salve sont exportées par le script Blender du dossier models/sillage.

# Sillage 18.0 · Dominion

[Inspection et campagne](dominion.html) constitue un mode indépendant. Les commandes historiques de Tactique et Frontière restent disponibles. Touche une pièce pour simuler un impact. Coupe ouvre les flancs et soulève la passerelle. ×0,25 ralentit la dispersion des fragments. Réparer restaure le modèle.

Sélectionne un secteur pour combattre. Glisse pour viser, maintiens Poussée ou Tirer, presse Freiner pour réduire la dérive. Cibler suit automatiquement l’adversaire le plus proche. Perdre les propulseurs réduit la poussée. Les batteries de Salve sont liées aux flancs. Chaque conquête augmente les renforts. Une défaite peut céder deux secteurs. La carte est enregistrée localement après chaque bataille.

Les deux châssis sont reproductibles depuis la racine avec `blender -b -t 2 -P models/sillage/dominion.py`. Le script exporte des maillages triangulés par sous-ensemble. Les matériaux et les variantes des autres factions sont assemblés au chargement. Les effets de fuite sont visuels. L’anneau est un décor.

# Sillage 15.7 · Vol en trois dimensions

[Démo Arsenal](tactique.html#arsenal) · [Nuée en vol](nuee157.png) · [Approche des torpilles](torpilles157.png)

Dans **Cinéma**, la caméra en perspective accompagne la montée, le virage puis la plongée. Sélectionne **Nuée** ou **Torpilles** et **×0,25** pour suivre un projectile. Les moteurs éclairent les coques proches et les impacts font onduler le bouclier. **Ensemble** permet de comparer les trajectoires.

Dans Arsenal et les combats tactiques, les missiles et torpilles ont une position et une vitesse sur trois axes. Ils héritent de la vitesse du lanceur. Le jeu cherche le premier contact sur chaque segment parcouru, en tenant compte du déplacement des cibles. Les astéroïdes utilisent des sphères et les bâtiments des ellipsoïdes orientés. Un projectile peut survoler une coque, passer dessous ou rencontrer son bouclier. La défense antimissile vérifie la portée et les obstacles en trois dimensions. Les vaisseaux et l’artillerie classique restent sur le plan tactique.

# Sillage 15.6 · Propulsion

[Nuée sur mobile](nuee156.png) · [Torpilles en vol](torpilles156.png)

Dans [Arsenal](tactique.html#arsenal), choisis **Torpilles** ou **Nuée** puis **Cinéma** et **×0,25** pour observer les corps segmentés, les ailettes et la sortie des gaz. Les moteurs des petits missiles brûlent en orange et ceux des torpilles en bleu. Le panache se disperse après l’impact.

Les mêmes projectiles équipent les combats tactiques. Le relief des trajectoires est visuel. Le guidage, les interceptions et les collisions utilisent toujours le plan tactique. Le rendu de secours sans WebGL conserve des silhouettes en deux dimensions.

# Sillage 15.5 · Arsenal

[Voir la démo Arsenal](tactique.html#arsenal) lance un combat automatique entre deux flottes de trois vaisseaux. Les munitions sont illimitées et les vaisseaux détruits reviennent au bout de trois secondes. La démo utilise une carte séparée et ne sauvegarde aucune progression.

- **Armement** fait défiler la nuée de 36 missiles, les torpilles, la lance laser, la défense antimissile et l’artillerie. Sélectionne une arme pour répéter sa démonstration. La défense antimissile déclenche des tirs ennemis vers le cuirassé.
- **Cinéma** suit les projectiles et s’attarde sur l’impact. **Ensemble** montre les deux flottes. Cette vue est sélectionnée au départ si la réduction des animations est activée sur l’appareil.
- En caméra **Libre**, glisse pour cadrer, touche un vaisseau pour le suivre et utilise les boutons de zoom. Ces commandes restent disponibles en pause.
- **Vitesse** propose ×1, ×0,5, ×0,25 et ×0,1. **Pause** fige la simulation.

# Sillage 15.4 · Marche libre

Dans [Exploration](index.html#escale), accoste à la station. Ouvre la carte stellaire puis **Visiter le pont de service → Visite 3D → Marche libre**. Avance avec le joystick et glisse sur la vue pour regarder autour de toi. Sur clavier, utilise ZQSD ou WASD et les flèches. Le triangle de la mini-carte indique ta position et ton orientation.

Les portes latérales de la coursive relient le sas, l’atelier, les radiateurs et la cale sèche. Les services deviennent disponibles à l’entrée dans une salle. **Guidage** réactive les trajets automatiques. Si tu es dans la coursive, le guidage te ramène au sas.

# Sillage 15.3 · À bord de la station

Après amarrage, ouvre la carte stellaire puis **Visiter le pont de service → Visite 3D**. Choisis le sas, les radiateurs, l’atelier ou la cale sèche. La caméra suit la coursive entre les compartiments. Glisse pour regarder autour de toi. Les actions utilisent les mêmes stocks que le plan du pont. Le plan reste disponible si WebGL est indisponible. Le réglage système de réduction des animations rend les transitions instantanées.

# Sillage 15.2 · Nuée

Dans [Tactique](tactique.html), choisis **Salve → Nuée** avant le départ ou pendant la pause. Sélectionne une cible pour concentrer le tir ou laisse les six vagues de six missiles se répartir entre les ennemis. Les rochers peuvent les intercepter. En mode Orbite, une nuée consomme une salve. Les torpilles restent le choix initial.

La priorité **Armes** charge la lance pendant 1,25 seconde. Changer de priorité interrompt le tir. Une brèche entraîne une fuite temporaire que l’équipage peut colmater. L’arc vert indique la réserve de poussée, qui remonte au repos.

En exploration, après amarrage, ouvre la carte stellaire puis **Visiter le pont de service**. Ce plan interactif propose trois compartiments. L’eau refroidit la coque et recharge le bouclier, le silicium répare trois points de coque et les fibres permettent de fabriquer des voiles contre 32 crédits. Le comptoir fournit les lots.

# Sillage 15.1 · Épervier

[Épervier](index.html#epervier) reçoit une verrière segmentée et des ailes articulées ajourées. Dans **Réglages**, lance **Déployer les ailes**. La corvette utilise les nouvelles cartes de matière et de relief de 1 024 à 4 096 pixels selon le profil. Le mode Éco conserve la géométrie légère.

# Sillage 15.0 · Les lignes de Nacre

[Commander la flotte](tactique.html#orbite) · [Duel tactique](tactique.html) · [Approcher Atlas](index.html#escale)

**15.0 · Reconnaissance et ravitaillement.** Dans Orbite, **Opérations → Écho Halo** révèle les points de coque et de bouclier des adversaires et les entrées de la prochaine vague pendant neuf secondes. Le relais doit être intact. Il recharge en 18 secondes. Tu disposes de trois salves de torpilles. Pour deux alliages, **Navette** expédie un ravitaillement depuis la station. Couvre le trajet jusqu’à ton cuirassé. Trois secondes cumulées à moins de huit unités d’un ennemi suffisent à perdre la livraison. Une épave récupérée rapporte quatre alliages.

**14.5 · Inspection.** À moins de quatre unités du cargo ou après amarrage à Atlas, ouvre la carte stellaire puis **Inspecter**. Touche une partie du modèle pour centrer la rotation sur elle. Pince pour zoomer et utilise ◎ pour recadrer. La simulation reste en pause jusqu’au retour en vol. L’indicateur Δv montre la vitesse relative à l’approche.

**14.3 et 14.4 · Combat tactique.** Les missiles héritent de la vitesse de lancement et accélèrent vers un point d’interception. Les frégates tentent de les éviter et cherchent à contourner les obstacles. Un impact absorbé de plus de trois points surcharge temporairement le secteur de bouclier touché. Pendant 2,6 secondes, il ne bloque plus que 45 % des dégâts suivants au maximum. Sur l’arche civile, le bouclier reste uniforme.

En priorité **Armes**, le bouton des torpilles devient **Lance**. Le rayon frappe immédiatement pour 22 dégâts et recharge en dix secondes. Un rocher interposé absorbe le tir. Reviens à une autre priorité pour rétablir les torpilles. Les deux armes partagent leur délai de recharge.

**14.2 · Flotte.** Sur les coques mécaniques détaillées, des trappes de maintenance suivent les facettes du blindage et ses articulations. Les matériaux du hangar accentuent les creux et le poli des bords. La ruche conserve son traitement organique.

# Sillage 14.1 · Rempart Mk III

Dans le [hangar](index.html#rempart), tourne la proue de profil pour voir les deux glacis, les brides et les collecteurs. Les six cartes de surface sont recalculées sur les nouvelles UV. Le profil Éco conserve la coque simplifiée.

# Sillage 14.0 · Atlas et les décors orbitaux

[Décors 3D](decors.html) rassemble dix objets observables en vol. Glisse pour les faire pivoter et pince pour zoomer. Les flèches changent de modèle. Le bouton ↻ active ou suspend la rotation.

| Secteur en vol libre | Décors à observer |
| --- | --- |
| [Chantier Atlas](index.html#escale) | [Station de 1,2 km](decors.html#anneau) et [cargo de 400 m](decors.html#convoi) |
| Relais du Voile | [Relais solaire](decors.html#relais) |
| Cimetière de Vesta | [Épave](decors.html#epave), [tuyère](decors.html#tuyere), [panneau solaire](decors.html#panneau) et [membrure](decors.html#breche) |
| Couronne solaire | Astéroïdes [Fer](decors.html#fer), [Carbone](decors.html#carbone) et [Silice](decors.html#silice) |

En vol, le moteur choisit le niveau de détail selon la taille de l’objet à l’écran et les performances de l’appareil. Les modèles légers restent visibles en mode Économie et pendant le chargement. La galerie des décors permet toujours de consulter chaque modèle en détail. Les dimensions du chantier, les trajectoires et les règles de collision restent inchangées.

[Atlas en vol](atlas-vol-140.webp) · [Vesta en vol](vesta-vol-140.webp) · [Sources Blender](../../models/sillage/README.md#décors-orbitaux--140)

## Galerie des vaisseaux

Dans la galerie, ouvre **Réglages** et utilise la commande propre au vaisseau. Les mécanismes peuvent fonctionner pendant le déploiement des radiateurs. Le tableau indique le nombre de triangles en Ultra, moteurs et radiateurs de coque compris.

| Coque | Commande | Triangles | En vol détaillé |
| --- | --- | ---: | --- |
| [Essaim](index.html#essaim) | Lancer les drones | 17 828 | Six baies rotatives s’ouvrent au départ et au retour des huit drones. |
| [Spectre](index.html#spectre) | Faire tourner l’anneau | 22 300 | Les douze modules du laboratoire tournent autour de la quille. |
| [Prisme](index.html#prisme) | Déployer le télescope | 21 744 | Le pare-lumière avance pendant les relevés et à faible poussée. |
| [Flèche](index.html#fleche) | Ouvrir les radiateurs | 21 539 | Les deux panneaux s’écartent avec la poussée et la demande de refroidissement. |
| [Soute](index.html#soute) | Déployer les conduites | 16 304 | Les conduites latérales pivotent autour des collecteurs. |
| [Nourrice](index.html#nourrice) | Sortir les bras | 18 880 | Quatre bras télescopiques présentent leurs raccords. |
| [Noria](index.html#noria) | Présenter le fret | 21 358 | Six conteneurs coulissent par paires, de la poupe vers la proue. |
| [Basalte](index.html#basalte) | Lancer les trépans | 19 640 | Les trépans tournent en sens opposés pendant l’extraction. En l’absence de filon, ils se déploient à l’approche d’un astéroïde devant la proue. |
| [Étau](index.html#etau) | Ouvrir les mors | 17 470 | Les mâchoires s’ouvrent en approche lente du cargo ou du quai et se referment à la prise. |
| [Élingue](index.html#elingue) | Sortir les fourches | 17 816 | Les fourches se déploient en deux sections en approche lente du cargo ou du quai. |
| [Citadelle](index.html#citadelle) | Ouvrir les baies | 26 286 | Les doubles portes des six baies s’ouvrent au départ et au retour des drones. |
| [Foudre](index.html#foudre) | Essai de recul | 15 756 | Les canons reculent sur leurs rails à chaque tir. |
| [Épervier](index.html#epervier) | Déployer les ailes | 13 456 | Les ailes pivotent avec la poussée. |
| [Cabestan](index.html#cabestan) | Manœuvrer les pinces | 19 580 | Les mors s’écartent à l’approche du cargo ou du quai et se referment pendant la prise. |
| [Vigie B](index.html#vigie) | Replier les radars | 22 060 | L’angle de tir modifie l’inclinaison des antennes. |
| [Vigie A](index.html#vigie-a) | Ouvrir les évents | 10 075 | Les lames suivent la poussée et le refroidissement. |
| [Vigie C](index.html#vigie-c) | Fermer le viseur | 15 966 | Les lames protègent le capteur en garde. |
| [Atlas](index.html#tanker) | Sortir les raccords | 23 140 | Les manchons télescopiques sortent en approche lente du quai. |

Sur Soute, Nourrice et Noria, les équipements se déploient à faible vitesse à proximité du cargo ou du quai. Ces animations sont visuelles. Les conditions de livraison, les collisions et les capacités de tir restent les mêmes. Le profil Économie et les vues éloignées conservent les coques procédurales. La réduction des animations désactive les mouvements automatiques des seize mécanismes en vol.

Les 21 coques de la galerie ont un modèle Blender. Les modèles légers restent disponibles en mode Économie. Pour essayer Essaim en vol libre, choisis le porte-drones, lance les drones avec **E** ou **Drones**, puis utilise la même commande dès que **Rappel** apparaît.

[Essaim en galerie](essaim-137.webp) · [Drones en vol](essaim-vol-137.webp) · [Spectre en jeu](spectre-137.webp) · [Prisme en jeu](prisme-137.webp) · [Flèche en jeu](fleche-137.webp)

[Soute en jeu](soute-135.webp) · [Nourrice en jeu](nourrice-135.webp) · [Noria en jeu](noria-135.webp)

[Basalte en jeu](basalte-134.webp) · [Étau en jeu](etau-134.webp) · [Élingue en jeu](elingue-134.webp)

[Citadelle en jeu](citadelle-133.webp) · [Foudre en jeu](foudre-133.webp) · [Épervier en jeu](epervier-133.webp)

[Cabestan en jeu](cabestan-132.webp) · [Vigie en jeu](vigie-132.webp) · [Atlas en jeu](atlas-132.webp) · [Sources Blender](../../models/sillage/README.md)

## Halo

[Observer Halo](index.html#halo) · [Rempart](index.html#rempart) · [Zénith](index.html#zenith) · [Chrysalide](index.html#ruche)

![Halo et ses douze secteurs habitables](halo-13.webp)

Halo est un porte-habitat de 812 m. Ses douze secteurs tournent autour du moyeu central, y compris sur le modèle léger. Le joueur conserve le pilotage de sa propre coque.

- Dans [Frontière](frontiere.html#systeme), achète du fret au port puis choisis **Halo · fret +16 CR** et **Cap**. Le pilote automatique suit le quai arrière. **Livrer** vend une unité à la fois et garde le contrat de courrier en cours. Un geste sur la carte reprend la main.
- Au [Chantier Atlas](index.html#escale), Halo passe derrière le couloir du cargo. Le fret d’Atlas garde son propre objectif.
- Dans [Les veilleurs de Nacre](tactique.html#orbite), touche Halo, puis sa destination. Les alliés dans le cercle turquoise récupèrent jusqu’à 1,25 point de bouclier supplémentaire par seconde. Halo se déplace lentement et ne possède pas de canons. Sa destruction arrête la recharge.

Dans la galerie, observe la rotation de l’habitat. Active **Activité** dans les réglages pour démarrer la rotation si les animations sont réduites. La sélection du vaisseau piloté reste inchangée.

## Alvéole

[Ouvrir la galerie du porte-chasseurs](index.html#alveole)

![Alvéole, ses deux ponts et sa passerelle](alveole.webp)

Choisis **Réglages → Ouvrir les hangars** pour voir les douze portes coulisser par paires. Le modèle Blender suit les départs et les retours des drones en vol détaillé et des chasseurs dans Nacre sur ordinateur. Le rendu tactique mobile et le profil Économie utilisent une coque simplifiée. Les stations disposent aussi de nouveaux colliers d’amarrage.

## Surfaces et dommages

[Passerelle de Rempart](rempart-13.webp) · [Passerelle de Zénith](zenith-13.webp)

Rempart, Zénith, Halo et Alvéole partagent des passerelles vitrées, des conduites et des brides modélisées dans Blender. Les joints de panneaux, les grilles et les fixations réagissent à la lumière grâce aux cartes de normales et de rugosité. La galerie et la caméra de vol utilisent une paire de textures à la fois.

| Profil | Définition des cartes industrielles |
| --- | --- |
| Ultra sur ordinateur | 4 096 px |
| Élevé, Ultra tactile ou Auto sur ordinateur | 2 048 px |
| Équilibré ou Auto tactile | 1 024 px |
| Économie | Géométrie procédurale sans atlas |

En vue de vol cinématique, les dommages du joueur se concentrent sur la direction du dernier impact de coque. La réparation réduit la marque. Utilise **Usure** en galerie pour prévisualiser les effets.

## Chrysalide

Dans **Réglages → Régénération**, observe les fissures se refermer et les alvéoles se rallumer. En mission, le dernier impact de coque localise la blessure et la régénération reprend après quatre secondes sans dégât. Les fissures sont un effet de surface.

[Explorer la ruche](index.html#ruche) · [Capture en jeu](chrysalide.webp) · [Départ des larves](essaim.webp)

Dans **Réglages → Ouvrir la ruche**, huit plaques s’écartent et quatre aiguillons pivotent. Une onde ambrée éclaire les alvéoles pendant que trois larves quittent la coque à tour de rôle. En combat, les trois larves partent ensemble en éventail et héritent de la vitesse de Chrysalide. La galerie utilise un atlas de nacre de 2 048 px ou 1 024 px selon le profil. En tactique sur ordinateur, la ruche s’ouvre au départ des larves dans **Les veilleurs de Nacre**. La vue tactique mobile et le profil Économie gardent la version procédurale.

## Rempart et Zénith

[Comparer la 12.0 et la 12.2](rempart.html) · [Voir la poupe](rempart-poupe.webp)

Dans **Galerie 3D → Réglages → Essai batteries**, observe le soulèvement des berceaux, le pointage en azimut et en hauteur, le recul puis le retour en position. Rempart porte deux affûts doubles et Zénith en porte quatre. En combat, les affûts suivent la consigne de visée dans les limites de leur débattement. Cette animation conserve la trajectoire et les dégâts des tirs de la simulation.

Les deux modèles Blender utilisent un dépliage UV par coque et des normales pondérées.

Sur Rempart, les nacelles se prolongent dans la structure de la coque. Deux affûts suivent les flancs jusqu’à la proue. À la poupe, six verrous entourent le sas entre les tuyères. En vue détaillée, les marquages et le grain du métal suivent la coque. Le réglage **Usure** agit aussi sur la peinture. Pour voir les capots s’ouvrir, active **Radiateurs** dans les réglages de la galerie.

[Zénith en 3D](index.html#zenith) · [Capture du cuirassé](zenith.webp)

La coque détaillée de Zénith vient également de Blender. Ses quatre batteries occupent des logements usinés à deux hauteurs. Les canons arrière passent au-dessus des affûts avant. La vue tactique utilise cette coque sur ordinateur avec les profils Élevé et Ultra. Sur mobile, elle conserve le modèle simplifié. Les batteries de Zénith suivent les deux groupes de tir de la simulation tactique.

## Galerie orbitale

[Rempart](index.html#rempart) · [Zénith](index.html#zenith) · [Chrysalide](index.html#ruche)

![Croiseur lourd Rempart dans le moteur du jeu](rempart.webp)

Ouvre **Galerie 3D** depuis l’accueil de Sillage. Glisse pour interrompre la rotation et tourner autour de la coque. Pince pour zoomer. Dans **Réglages**, relance la rotation, change la lumière ou ouvre les trappes d’inspection. La rotation démarre à l’arrêt si la réduction des animations est activée sur l’appareil.

Le croiseur Rempart utilise une coque façonnée dans Blender en vue détaillée. Le jeu conserve une version procédurale pour la vue éloignée, le profil Économie et le temps du chargement. Les tuyères, la livrée et les radiateurs animés sont assemblés dans le moteur. Dans Frontière, un impact sur les flancs des deux coques lourdes peut arracher une des douze plaques. En tactique, Zénith perd son blindage selon le secteur touché.

## Les veilleurs de Nacre

La ruche Chrysalide arrive à la troisième vague et libère trois larves après deux secondes si elle survit. Les dégâts de coque interrompent sa régénération pendant quatre secondes. Les frégates restent capturables. La ruche et ses larves sont hostiles et ne peuvent pas être pilotées.

[Défendre la station](tactique.html#orbite) · [Aperçu](nacre.webp)

Depuis **Tactique**, choisis **Orbite**. Garde le cuirassé et la station en vie pendant trois vagues. Glisse pour piloter ton cuirassé ou maintiens **Poussée** pour avancer dans la direction de sa proue. Touche les alliés pour composer le groupe, puis une destination pour le déplacer. Le bouton de formation rappelle la sélection en escorte. Une attaque ciblée permet l’abordage à moins de 10 unités si la coque ennemie passe sous 35 %.

Le porte-vaisseaux lance quatre chasseurs. Rappelle les survivants avant de les redéployer. Envoie une escorte vers une épave orange pour récupérer quatre alliages. Au chantier, trois alliages suffisent pour une corvette, une batterie ou un module de réparation qui agit dans un rayon de 17 unités.

En **Caméra libre**, touche une coque pour la suivre et lire ses dégâts. Glisse pour détacher la caméra ou reviens au pilotage. La bataille continue pendant l’inspection. La planète et son atmosphère sont calculées par un shader, avec une ombre mobile. La mission ne remplace aucune sauvegarde.

## Sillage 11.1 · Lumière et matière

[Le dernier rempart](./tactique.html) · [L’Exode](./tactique.html#exode) · [Captures des deux missions](./batailles111.webp)

Dans les deux missions tactiques, le rendu WebGL 2 échantillonne un volume de bruit en trois dimensions pour animer la poussière et les jets du quasar. Les détonations éclairent le gaz environnant. Les aspérités des astéroïdes, les joints et les variations de rugosité suivent les surfaces pendant la rotation. La lumière sur les anneaux change avec la position de l’arche et le flux du quasar.

Le profil graphique de Sillage règle aussi les batailles. Le mode Économie garde le fond procédural et les filaments sans calcul de volume. Sur les appareils tactiles à pointeur grossier ou à mémoire limitée, le volume utilise sept échantillons par rayon et une résolution maximale de 280 pixels sur le grand côté. Sur ordinateur, le profil Ultra monte à dix-huit échantillons et 900 pixels pour le volume. Les modèles et les commandes gardent leur propre résolution. Les ombres portées en 3D sont réservées aux profils ordinateur hors Économie.

## 11.0 · Batailles tactiques

Depuis l’accueil de Sillage, ouvre **Combat** puis **Tactique**. Les deux scénarios se jouent en solo et sont disponibles dès le départ. Ils utilisent leur propre simulation et laissent les sauvegardes de Frontière intactes.

### Le dernier rempart

Le cuirassé Zénith commence à 72 % de coque face à deux frégates. Dans Le dernier rempart et L’Exode, touche une zone vide pour rejoindre un point en ligne droite. Glisse pour reprendre le contrôle et accélérer, relâche pour conserver ta vitesse et maintiens **Frein** pour ralentir. Sur ordinateur, les flèches pilotent aussi la translation. Touche une frégate ou un astéroïde pour le cibler. Touche le vide pour reprendre la sélection automatique.

Les tourelles tirent indépendamment et anticipent la trajectoire de la cible. La proue s’aligne automatiquement. Maintiens **Gauche** ou **Droite** pour imposer un cap, puis touche **Auto** pour rétablir l’alignement. Les limites orangées encadrent l’angle mort arrière. Un astéroïde peut arrêter une salve, puis éclater sous les tirs.

Le cercle autour du bâtiment indique la coque et le bouclier. Les quatre arcs intérieurs représentent le blindage de la proue, du tribord, de la poupe et du bâbord, dans l’ordre des valeurs affichées en haut. Perdre un flanc ralentit la tourelle correspondante. Une brèche arrière réduit la poussée. Les torpilles partent par trois avec **Espace** ou **Torpilles**. La défense rapprochée intercepte automatiquement les missiles à portée. Une corvette de renfort peut être appelée après douze secondes.

### L’Exode

L’arche Néréide doit atteindre le point de saut. Son réacteur règle sa vitesse, ses trois anneaux abritent la population et ses radiateurs atténuent les dommages dus au rayonnement. La perte des habitats met fin à la mission. Des renforts ennemis arrivent après 24 secondes.

Reste dans le cercle bleu et donne la priorité aux **Boucliers** pour protéger l’arche. Dans ce périmètre, **Réparer** cible en priorité les modules endommagés. Le flux du quasar réduit la portée de détection et draine les écrans. Oriente l’axe du vaisseau vers le flux pour limiter la chaleur. La surchauffe réduit la poussée et peut endommager la coque.

### Équipage et terrain

Dans **Pause**, affecte une équipe à l’artillerie pour accélérer les tourelles et le rechargement des torpilles. La défense améliore le refroidissement et l’interception. Choisir **Réparations** libère cette équipe. Chaque intervention avec **R** ou **Réparer** consomme une équipe pour la durée de la mission.

L’**Éditeur** personnalise le champ du Dernier rempart. Place les trois bâtiments et jusqu’à dix-huit astéroïdes en touchant le terrain. Les positions qui se chevauchent sont refusées. **Enregistrer** conserve une carte dans ce navigateur. Pour restaurer le terrain initial, choisis **Défaut** puis **Enregistrer**.

Les modèles sont en 3D sur un plan tactique. Le rendu associe un fond procédural, des filaments animés, des éclairages locaux et des effets de particules. Une vue schématique de secours prend le relais sans WebGL. Le rayonnement et les dommages suivent des règles de jeu simplifiées. Les références visuelles sont [le combat présenté par Jan Orszulik](https://x.com/JanOrszulik/status/2133578899208458587) et [l’arche devant le quasar partagée par GiantLeap](https://x.com/GiantLeap/status/2133329824995332382). Les modèles et effets sont produits dans le Lab.

## 10.0 · La carte solaire

[Explorer le système](./frontiere.html#systeme) · [Voir la singularité](./horizon10.webp) · [Comparer les trois démontages](./modules10.webp) · [Voir les nouvelles coques](./flotte10.webp)

Dans [l’inspection](./index.html#inspection), ouvre la **Vue éclatée** et extrais les modules. Passe de Propulsion à Protection puis Armement sans refermer la trappe. La turbopompe et les injecteurs se séparent dans l’axe du moteur, les couches du blindage se déploient côte à côte et les rails s’écartent des bobines. Touche une pièce pour lire son rôle. Les modèles lourds et scientifiques apportent des variantes à ces trois mécanismes.

Dans [Frontière](./frontiere.html), choisis ton officier et accepte un courrier avant de partir. Les trois colonies partagent une carte continue. Choisis une destination et touche **Cap**, ou glisse pour reprendre la main. **Accoster** livre le courrier et ouvre le marché. Convois, pirates et escadres modifient les stocks et le contrôle des colonies tant que la simulation tourne. La position et le contrat sont enregistrés dans le navigateur.

Les anneaux industriels, la circulation civile et la dislocation près de la singularité s’inspirent des [recherches de Mircea sur Void Horizon](https://x.com/MirceaOfRivia/status/2133130275806912704). Choisis **Singularité** pour tester la limite gravitationnelle. La capsule revient au dernier quai. Les trois liaisons commerciales contournent cette zone.

En combat, les pointillés projettent deux secondes de dérive. **Salve** (T) lance trois torpilles et recharge en neuf secondes. **Caméra** suit le dernier projectile, **Revoir** rejoue les dernières secondes à mi-vitesse et **Photo** enregistre un PNG sans interface. La relecture reste en mémoire jusqu’au prochain combat ou au rechargement.

Le cuirassé Zénith, le porte-chasseurs Alvéole et le remorqueur Cabestan sont disponibles dans le [hangar](./index.html#hangar) et au départ de Frontière.

## 9.4 · Sous le blindage


[Inspecter le moteur](./index.html#inspection) · [Jouer à Frontière](./frontiere.html) · [Voir les quatre nouvelles coques](./flotte9.webp)

## Vue éclatée

Dans [l’inspection](./index.html#inspection), choisis **Vue éclatée**, puis **Extraire les modules** pour dégager les contacts et les pistes de cuivre. **Remonter** ramène les cartouches dans leur logement. Le démontage est visuel. Seul le remplacement d’une pièce modifie la configuration enregistrée. Les vérins suivent le mouvement du capot. Le métal brossé et les soudures réagissent à l’éclairage. Le curseur **Usure** accentue les marques localisées.

[Voir les injecteurs extraits](./inspection94.webp)

Dans **Frontière**, la masse relative du vaisseau dépend de la coque, du fret, des moteurs encore présents et des ergols. Le centre de masse évolue pendant le vol. Une poussée sur un seul moteur provoque un couple que le pilotage assisté tente de corriger. Les commandes de translation et de rotation consomment les ergols de la sortie. À sec, le vaisseau dérive. La réserve est reconstituée au départ suivant.

La position de l’impact détermine quelles faces de la coque se détachent. Les fragments héritent de la vitesse du vaisseau et reçoivent une impulsion supplémentaire. Ils restent visibles six secondes sans infliger de dégâts secondaires. Les masses et les brèches utilisent un modèle de jeu simplifié.

Le profil **Auto** adapte la résolution du vol et de Frontière. **Économie**, **Équilibré**, **Élevé** et **Ultra** imposent des budgets de rendu distincts. Le hangar ajuste aussi son budget au profil choisi.

## Inspection technique

Dans le hangar, touche la poupe, le centre ou la proue pour ouvrir le capot correspondant. **Inspection** donne aussi accès aux trois systèmes par un sélecteur. Le bouton de remplacement indique le gain et la contrepartie. Les pièces peuvent être remontées gratuitement. Le choix est enregistré pour chaque coque sur cet appareil.

| Remplacement | Gain | Contrepartie |
|---|---|---|
| Injecteur haute pression | Poussée +20 % | Cadence −5 % |
| Blindage composite | Coque +2 | Poussée −8 % |
| Condensateur rapide | Cadence +25 % | Coque −1 |

Les effets se cumulent au départ du prochain vol, y compris dans Frontière. Relève orbitale conserve ses deux appareils de mission prédéfinis.

Les dix-neuf coques se déclinent chez cinq constructeurs. **Foudre** est un destroyer rapide. **Rempart** dispose de dix points de coque de base. **Nourrice** emporte des réservoirs et deux bras de transfert. **Spectre** déploie une grande surface de panneaux pour les missions de relevé.

## Campagne solo Frontière

Choisis une faction, une coque et un secteur. Atteins 100 % d’influence pour la même faction dans les trois secteurs. Un succès déplace la frontière de 25 points et augmente la prime avec le renom. Un échec coûte 10 points d’influence. La campagne se joue en WebGL 2. Le navigateur conserve les résultats des affrontements terminés, les achats, les modules et le fret. Une bataille interrompue repart du port.

- Glisse pour accélérer. Les jets latéraux indiquent la poussée et la rotation. Relâcher conserve la dérive. La proue suit la cible. Maintiens **Freiner** pour ralentir.
- Maintiens **Missiles** pour saturer l’intercepteur adverse. Les leurres détournent les projectiles à moins de neuf unités pendant une seconde. Au clavier, utilise les flèches, Maj gauche, Espace et L. Échap suspend la partie.
- Une touche à l’arrière peut arracher une tuyère. Au centre, la fuite dévie la coque pendant cinq secondes. À l’avant, les tirs sont suspendus pendant quatre secondes. Les dommages sont localisés par angle d’impact. Ils sont réparés entre les sorties.
- Les anneaux de Sélène offrent une vue dégagée. Les brumes de Myr réduisent la manœuvrabilité des missiles. Dans l’arc de Volta, les décharges perturbent la trajectoire et coupent l’interception automatique.
- Les stocks locaux déterminent les prix. Le fret alourdit le vaisseau. Une journée passe après chaque combat. Chaque station accepte un chantier pour renforcer la coque, une batterie pour raccourcir la recharge défensive et une raffinerie pour produire deux lots par jour.

## 8.0 · Relève orbitale

[Entrer dans le hangar](./index.html#hangar) · [Lancer le sauvetage](./secours.html) · [Voir les quatre coques](./releve.webp)

Vigie reçoit des berceaux de propulsion, des brides et deux supports circulaires sur l’avant. Choisis **Élingue** pour inspecter les mâchoires sur glissières, **Soute** pour les quatre réservoirs arrimés à la poutre centrale ou **Essaim** pour les huit baies latérales. En vol, Essaim lance ses drones avec la même commande que Citadelle. Les dix-neuf coques sont disponibles chez cinq constructeurs.

## Relève orbitale

Cette courte campagne solo s’ouvre depuis **Sauvetage** et fonctionne en WebGL 2. Chaque quartier peut se jouer dans les deux rôles.

- **Remorquer** avec Élingue. Approche le cercle doré à moins de 1,45 u/s pour saisir le module. La charge ralentit les rotations, l’accélération et le freinage. Remonte le chenal entre les cloisons, compense les fuites latérales et ralentis dans l’anneau turquoise.
- **Escorter** en corvette. Reste devant le remorqueur autonome. Utilise Pulse à proximité des débris avant qu’ils ne heurtent le convoi. Les deux vaisseaux partagent leur réserve de points de coque.

Glisse sur le fond pour pousser et relâche pour dériver. Maintiens **Freiner** pour annuler la vitesse ou **Guide** pour suivre le trajet. Au clavier, utilise les flèches, Maj gauche, G et Espace pour les impulsions. Échap suspend le vol.

La progression reste dans ce navigateur, séparément des autres campagnes. Les Serres renforcent la coque, l’Atelier raccourcit la recharge et l’Observatoire indique les trajectoires des débris au rejeu. L’arrimage est automatique et la masse est simulée par des coefficients de manœuvre. Les débris et les courants de gaz agissent dans le plan de vol.

## 7.1 · La ligne des Îles

Dans le [hangar 3D](./index.html#hangar), touche **Radiateurs** pour ouvrir les capots, sortir les rails puis déployer les ailettes. Une seconde pression inverse la course. La séquence s’adapte aux dix-neuf coques. En vol, la poussée amorce l’ouverture et le refroidissement commande le déploiement complet.

[Voir la frégate déployée](radiateurs.png) · [Voir la poussière en combat](poussiere.png)

Dans la nébuleuse, la caméra 3D intègre la lumière à travers un volume de gaz en 8 à 32 étapes selon la qualité graphique. Le réglage système de réduction des animations fige la dérive et rend le déploiement instantané.

[Ouvrir Flotte](./index.html#flotte) et choisir une coque. Le hangar permet de changer de constructeur et de livrée. **Écailles** ajoute des plaques en relief sur la frégate, la corvette et le vaisseau amiral. Déployer lance le secteur sélectionné.

- **Chevron** place les ailiers en retrait. Touche le bouton pour passer à **Écran**, puis à **Dispersion** pour laisser chaque pilote poursuivre un adversaire. Une paire de renforts peut rejoindre la flotte par appel.
- Les arcs indiquent les points de coque. Sur mobile, maintiens Pulse pour viser automatiquement le rival le plus proche. Une esquive au contact renvoie son impulsion. Les dégâts peuvent réduire la propulsion, le bouclier ou le refroidissement. **Réparer** consomme une réserve et rétablit le système et deux points de coque après trois secondes.
- Opale, Givre, Braise, Aurore et Couronne proposent deux à quatre vagues. Givre ouvre une deuxième réparation et Aurore un deuxième appel. La progression et le grade sont conservés dans le navigateur à la victoire. Une sortie interrompue reprend au début du secteur. La campagne narrative garde sa propre sauvegarde.
- Les éclats de coque dérivent et rebondissent sur les roches sans infliger de dégâts. En duel et en flotte, trois à huit couches de poussière reçoivent les ombres des roches et la lumière des impacts. Les impulsions et les moteurs éclairent aussi le nuage à partir de la qualité intermédiaire. Les reflets des impacts sont estimés par objet.

Les commandes et le vol libre restent accessibles depuis l’accueil.

[Vol libre, contrats et commandes de voyage](CAP.md) · [Essayer un secteur partagé](./index.html#carte=ice.652.22.6.4)

[Prélèvement sur Éos](./index.html#eos) · En corvette, reste trois secondes cumulées dans la zone dorée avec une vitesse relative inférieure à 1,15 u/s. Ramène ensuite le prélèvement au quai. Maintiens **Guide** ou **G** pour synchroniser ta trajectoire.

Ouvre [le jeu](index.html) depuis le serveur du Lab. Les impacts déplacent les astéroïdes et en détachent des éclats qui dérivent quelques secondes. L’arc supérieur indique la recharge de l’esquive. Esquive juste avant le contact pour renvoyer une impulsion au rival.

- ZQSD, WASD ou flèches pour piloter, souris pour orienter, clic maintenu pour émettre des impulsions. Espace pour esquiver et Échap pour la pause.
- Sur téléphone, **Pouce libre** place le manche sous ton doigt. Glisse de quelques millimètres pour accélérer, reviens au centre pour couper la poussée. Après un grand geste, le centre suit le pouce. En vol inertiel, relâcher le pouce coupe la poussée et conserve la vitesse.
- **Réglages → Pilotage** propose aussi **Sur la coque** et **Manche fixe**. Avec Pouce libre, décoche **Pulse au toucher** pour garder la commande manuelle. Le bouton Pulse reste utilisable à l’arrêt. Les choix sont mémorisés sur cet appareil.
- Réglages permet de changer de couleur et de choisir entre trois niveaux de difficulté. Le son est facultatif.

Simulation à 120 pas par seconde, rendu WebGPU ou WebGL 2, nébuleuse et modèles générés localement. Aucun téléchargement externe. Depuis la racine, lancer `node --test tests/sillage.test.mjs`.

## Flotte

Dans **Réglages → Coque**, choisis la frégate équilibrée (5 PV), la corvette agile (4 PV), le tanker lourd (8 PV) ou le vaisseau amiral (6 PV). Avec ce dernier, touche **Drones** ou presse **E** pour lancer huit appareils. Leur retour répare un point de coque. La recharge dure douze secondes à compter du départ.

## Modes de vol

Avant le départ, choisis **Réglages → Vol**. Le jeu mémorise ce choix sur l’appareil.

- **Inertiel** (par défaut). La vitesse acquise dépend de la puissance et de la durée de la poussée. Accélère vers la droite puis vers le haut pour dériver en diagonale. La coque peut pivoter sans modifier sa trajectoire. Maintiens **Freiner** ou **Maj** pour annuler ta vitesse.
- **Orbital**. La gravité de la lune courbe la trajectoire, même moteurs coupés.
- **Assisté**. Le vaisseau ralentit automatiquement dès que tu relâches la commande.

En vol inertiel et orbital, les points indiquent 1,5 seconde de dérive sans poussée. La vitesse est donnée en unités de jeu par seconde. Les collisions avec les astéroïdes, le rival ou la limite du secteur peuvent modifier la trajectoire.

## Inspection des coques

Dans **Réglages** ou en pause, glisse horizontalement pour faire pivoter le vaisseau, verticalement pour l’incliner. **Voir le rival** affiche l’autre coque et **Zoom +** agrandit la vue. Les couleurs s’appliquent à ton vaisseau.

Les vaisseaux ont une géométrie allégée pendant le duel. L’inspection ajoute les conduites, passerelles, nervures de moteur et marquages. Les reliefs des roches et de la lune sont générés localement. Les petits fragments de roche sont décoratifs.

[Consulter les six chantiers et les commandes de voyage](CAP.md)

## Éclairage et performances

[Ouvrir le hangar](./index.html#hangar) pour examiner les coques de près. Les reflets sont calculés à partir de l’orientation du métal, de la couleur du secteur, de la proximité du quai et de l’ombre de Nacre. Le ciel procédural est généré à l’entrée du secteur et lors d’un changement de format. Les navettes, roches et fragments réutilisent des géométries indexées sur le GPU.

Dans **Réglages → Rendu**, quatre profils sont disponibles et le choix est mémorisé sur cet appareil.

- **Auto** suit le temps entre les images. Il réduit la résolution 3D, les reflets et les détails en cas de ralentissement. Il attend plusieurs secondes de fluidité avant de les relever.
- **Éco** vise 30 images par seconde, allège les matières et réduit la densité des particules.
- **Élevé** conserve les reflets détaillés et augmente le budget de pixels. Les coques proches affichent davantage de pièces.
- **Cinéma** est un essai à activer manuellement. Il ajoute des détails mécaniques, des pièces en céramique, des reflets métalliques plus contrastés et une vue de voyage rapprochée. [Inspecter les quatre modèles en plein écran](./index.html#cinema) ne modifie pas les préférences de vol.

Les quatre profils partagent le même pas de simulation et les mêmes collisions.

## 2.0 · Les voix de la Passe

[Commencer ou reprendre la campagne](./index.html#passe). Une frégate escorte un convoi d’eau vers Lys. La deuxième mission raconte les conséquences du premier vol du point de vue du contrôle orbital. Les échecs font avancer le récit. Six missions sont réparties sur trois actes et un contrat facultatif. Trois fins sont possibles. Le journal reste dans le navigateur à chaque fin de mission.

Pour les rendez-vous, maintiens **Guide** ou **G**. En manuel, reste près de la cible à moins de 1,25 u/s de vitesse relative jusqu’à la fin du relevé. Le remorquage démarre automatiquement. Évite les accélérations brutales qui peuvent rompre le câble. Termine au quai sous 0,95 u/s.

### Réacteur

Le bouton ϟ indique la priorité et la charge thermique. L’ouvrir ralentit la simulation au quart de sa vitesse. La sélection est facultative. Au clavier, utilise les chiffres de la rangée supérieure.

| Touche | Priorité | Effet |
|---|---|---|
| 1 | Équilibre | Réglage initial |
| 2 | Moteurs | Poussée accrue, chauffe plus rapide |
| 3 | Bouclier | Recharge accélérée et réserve supérieure |
| 4 | Impulsions en duel, capteurs en voyage | Cadence accrue, prévision plus longue en vol inertiel et relevés de campagne plus rapides |

Le circuit prioritaire reçoit 150 % de son allocation normale et chacun des deux autres 75 %. Un arc vert indique une protection prête. Les radiateurs se déploient automatiquement. À saturation, coupe la poussée et laisse refroidir. Un choc violent peut endommager le moteur, le refroidissement ou la proue.

### Exploration continue

Coche **Exploration continue** dans **Vol libre**. Les deux passages latéraux se trouvent à hauteur du centre du secteur. Les onze secteurs forment une boucle. La vitesse, les dégâts et la chaleur suivent la coque au passage. Les portes recentrent le vaisseau dans le secteur suivant. Un seul secteur est simulé à la fois. La reprise restaure le dernier secteur, les découvertes et les secours accomplis. Elle relance les trajectoires locales.

Approche les signaux SOS à moins de 2 u/s de vitesse relative pour recueillir un pilote. Le quai répare la coque. **Photo** suspend le vol pour régler le cadrage, l’exposition et le flou du ciel avant l’export PNG. Les rayons lumineux et la lentille de Janus sont des approximations graphiques. Le profil Éco évite la déformation du ciel.

### Références de conception

- [Colony Wars](https://en.wikipedia.org/wiki/Colony_Wars) pour les conséquences d’une mission manquée.
- [Vengeance](https://en.wikipedia.org/wiki/Colony_Wars:_Vengeance) pour le changement de point de vue.
- [Red Sun](https://en.wikipedia.org/wiki/Colony_Wars:_Red_Sun) pour les contrats facultatifs.
- [Star Wars Squadrons](https://en.wikipedia.org/wiki/Star_Wars:_Squadrons) pour la distribution de puissance entre trois circuits.

## 2.1 · Entre deux quais

Dans **Vol libre**, coche **Exploration continue**. En approchant une porte latérale, la radio annonce la destination. La caméra suit le vaisseau à travers la porte. Les traînées donnent une impression d’accélération sans modifier la vitesse. Les points lumineux défilent à trois profondeurs et la teinte des coques évolue avec l’éclairage. Le réglage système de réduction des animations désactive les traînées, le défilement, le zoom d’amarrage et les météores.

Le trafic civil relie le poste ouest à la station principale et s’arrête aux deux extrémités. Les navettes restent décoratives. Mets **Trafic** à zéro dans l’atelier orbital pour retirer cette liaison. À faible vitesse, la caméra se rapproche du quai actif. Maintiens **Guide** ou **G** pour l’approche automatique.

La radio affiche des messages courts avec un signal sonore si le son est actif. En exploration continue, le secteur et le trajet déterminent l’arrivée des capsules de secours et des pluies de météores. Les météores sont visuels. Approche une capsule à moins de 2 u/s de vitesse relative pour recueillir le pilote.

## 2.2 · Dentelles de Myr

[Survoler la nébuleuse](./index.html#carte=nebula.721.0.2.3) · [Traverser la couronne solaire](./index.html#carte=flare.721.0.2.3) · [Inspecter les coques](./index.html#cinema)

Le fond de Myr est calculé à partir de champs de bruit déformés, avec des filaments lumineux et des bandes d’absorption. Des nappes de poussière plus proches dérivent devant le décor. Dans la couronne, deux populations de charges de signes opposés tournent autour de leur centre de guidage. La fréquence et le rayon changent avec le champ local. Le flux diminue derrière les roches puis revient progressivement. La pression sur la coque et la perte de bouclier sont calculées indépendamment du nombre de particules affichées. Les unités, couleurs et rapports charge sur masse sont adaptés à la lisibilité du jeu.

Sélectionne la coque dans **Vol libre**, **Traversée** ou les réglages du duel. **Flèche** est un courrier très rapide à 3 PV. **Étau** est un remorqueur à fourche à 7 PV qui accepte les contrats de fret. **Prisme** est un observatoire à panneaux à 4 PV. Prisme et Flèche peuvent relever les balises et prélever la poussière d’Éos. La campagne garde sa frégate.

## 2.3 · Gaz et poussières

Dans les [Dentelles de Myr](./index.html#carte=nebula.721.0.2.3), maintiens Guide ou accélère à la main. Le passage des coques déplace le gaz, les propulseurs créent une émission bleutée qui se refroidit et les poussières suivent les tourbillons avec retard.

La couche locale utilise une grille 2D et transporte la densité, la vitesse et l’excitation du gaz par advection semi-lagrangienne. Le champ lointain reste peint par le générateur du ciel. La physique utilise 112 × 84 cellules à 20 Hz sur tous les appareils. La quantité de poussière affichée dépend de la qualité graphique. Les distances et l’émission sont amplifiées pour rendre la scène lisible.

Le gaz entraîne légèrement les coques vers la vitesse du courant. Le front solaire les pousse vers la gauche, avec un abri derrière les roches. Dans les deux cas, l’exposition affichée réduit le bouclier, la recharge de l’esquive et la poussée disponible tout en chauffant le réacteur. Le mode **Bouclier** atténue ces effets. Pour [SOS dans les Dentelles](./index.html#myr), sélectionne la frégate et les Dentelles de Myr pour secourir trois navettes.

## 3.0 · Routes stellaires

[Ouvrir la carte](./index.html#atlas). Dans **Vol libre**, active **Exploration continue**. La graine détermine l’ordre des quatorze secteurs sur une boucle réversible. Fais défiler les secteurs pour choisir le point de départ. Pilote vers la gauche ou la droite à hauteur du centre pour passer une porte. **Reprendre l’exploration** restaure le dernier secteur, le module et les progrès commerciaux et de secours sur cet appareil.

- Les deux étoiles de Kalde attirent les coques. Le jet tournant du Phare de Nox sollicite les boucliers. L’Anneau de cuivre contient des débris mobiles.
- Une fois sur trois, le front solaire est renforcé. Les coques rapides compriment le gaz de Myr devant leur proue.
- **Basalte** et **Noria** sont deux nouvelles coques pour les contrats de fret. Choisis une turbine, un radiateur ou un condensateur avant le vol.
- Guide permet d’accoster. La Ligue marchande propose une livraison au secteur suivant. Son rang améliore la propulsion. Les sauvetages et les épaves de Vesta, de l’Anneau de glace et de l’Anneau de cuivre augmentent le rang du Collectif et le bouclier disponible à l’arrivée. Approche une épave à moins de 2,2 u/s.

La progression est locale. Le trafic civil évolue pendant le vol et repart à chaque entrée. Les positions des navettes ne sont pas simulées en arrière-plan.

## 3.1 · Les lignes de commerce

En **Exploration continue**, touche le nom du secteur en haut de l’écran pour ouvrir la carte. Choisis une étoile ou son nom, puis reprends le vol. Le trait doré montre le chemin le plus court. L’indication de porte se met à jour après chaque transit.

[Routes commerciales et mines](./index.html#routes) lance la préparation du vol avec cette option cochée. Douze cargos suivent les lignes commerciales pendant les vols. Les gisements sont indiqués par un losange dans l’Anneau de cuivre, l’Anneau de glace et le Chantier naval. Reste dans le cercle doré sous 1,65 u/s pendant quatre secondes cumulées, ou deux secondes avec Basalte. Rejoins le quai avec Guide pour transformer la cargaison en module orbital. Chaque filon fournit un seul chargement par exploration. Le cap, les filons épuisés, les modules et l’horloge commerciale sont repris à la prochaine session.

Dans les Anneaux de Sève, les trois lunes dévient les trajectoires. La prévision de vol tient compte de leurs mouvements et de ceux des deux étoiles de Kalde. Dans Myr, la lumière traverse un volume turbulent avec trois à dix échantillons par rayon selon la qualité graphique. La grille de vol bidimensionnelle reste commune à tous les appareils.

## 4.0 · Escales et livrées

Dans les réglages, combine une teinte et une livrée. L’usure se concentre sur la zone touchée et disparaît après réparation. Le rendu adapte les cargos et la poussière à la qualité active.

En vol libre, ouvre la carte stellaire et choisis l’installation du prochain amarrage. Approche lentement avec Guide. Les radiateurs refroidissent la coque, le relais recharge le bouclier et le terminal civil accueille deux navettes. Chaque secteur conserve son installation dans la sauvegarde locale. Une nouvelle escale peut remplacer l’installation.

## 4.1 · Chantier orbital

Dans le [hangar Cinéma](index.html#cinema), choisis une coque et fais-la tourner au doigt ou à la souris. Les dix-neuf modèles ont des tuyères creuses, des sas latéraux et un marquage de série. Les vaisseaux scientifiques disposent de supports articulés, les coques de transport de cassettes séparées et les modèles rapides de carénages ajustés à leurs sections.

Le module `shipyard.js` génère les pièces dans les mêmes tampons que la coque. La vue de vol conserve les volumes principaux. Le hangar ajoute les attaches, trappes, conduites, repères et détails de surface. Les proportions sont conçues pour le jeu.

## 5.0 · Cale orbitale

[Ouvrir le hangar 3D](./index.html#hangar) et choisir la frégate Vigie de 80 m pour examiner les sections pressurisées et le bâti des moteurs. Fais glisser la vue pour tourner autour du vaisseau. Pince à deux doigts ou utilise la molette pour zoomer.

Chacune des dix-neuf coques existe chez cinq constructeurs. Leurs pièces et leurs finitions diffèrent. Le navigateur mémorise le constructeur choisi pour chaque coque. Depuis l’accueil, « Retour » sélectionne le modèle exposé. Pendant une pause, la visite conserve le vaisseau en vol.

Compare les reflets sous les éclairages Cale orbitale, Aube et Glace. « Radiateurs » déploie et replie les panneaux. Le curseur d’usure simule le vieillissement dans le hangar sans modifier la partie. En vol, les traces suivent les dégâts subis.

Le hangar charge Three.js à la demande et utilise WebGL 2. La vue de vol conserve un niveau de détail adapté au matériel.

## 5.1 · Chantier Atlas

[Observer le chantier](index.html#chantier) ou choisir « Chantier Atlas » dans le menu d’éclairage du hangar. La station de 1,2 km de diamètre tourne derrière la coque. Un portique se déplace le long d’un cargo de 400 m. Les dimensions du décor restent exprimées en mètres quand on change de vaisseau. La version 5.2 les rend également accessibles en exploration.

Dans la cale orbitale, « Amarrer » engage les supports et réduit la lueur des moteurs. « Larguer » libère le vaisseau. Ces commandes servent à l’inspection. L’amarrage en vol conserve ses règles habituelles.

« Activité » suspend les drones, les hublots animés et le chantier. Les animations d’ambiance démarrent en pause si la réduction des mouvements est activée dans le système.

En vol, la lumière réfléchie varie avec l’éclairement du secteur et les éclipses. L’expansion du panache dépend de la poussée vers l’avant et du niveau graphique.

## 5.2 · Escale à Atlas

[Préparer le vol](./index.html#escale), puis choisir « Décoller ». Dans une exploration en cours, ouvre la carte avec le bandeau de vol, sélectionne « Chantier Atlas » et traverse les portes indiquées.

- Maintiens **Guide** ou **G** pour rejoindre le cargo de 400 m. En pilotage manuel, reste dans le cercle doré pendant 1,5 s avec une vitesse relative sous 0,95 u/s.
- Une fois le conteneur chargé, maintiens la commande jusqu’au quai de la station rotative de 1,2 km. La livraison rapporte un point de Ligue par exploration. Le chargement et la livraison sont sauvegardés.
- Pour rejoindre directement le quai avant le chargement, ouvre la carte et choisis « Viser directement le quai Atlas ». Tu peux y réactiver le rendez-vous tant que la livraison reste disponible.

Le cargo et l’anneau reprennent la géométrie du hangar. Ils se trouvent sous le plan de vol. Tu peux les survoler librement et rejoindre leurs points de service. Le pilote conserve son propre vaisseau.

## 6.0 · Les routes du Refuge

[Préparer une exploration continue](./index.html#escale), choisir le secteur de départ et décoller. En vol, toucher le bandeau supérieur pour ouvrir la carte puis développer **Journal · Comptoir · Ingénierie**. Les contrats et les duels gardent leurs propres règles.

- **5.3 · Trafic.** Trois cargos alternent approche, attente, escale et départ. Des remorqueurs et une patrouille croisent près de la station. Les convois intersectoriels suivent toujours le temps de l’exploration commerciale.
- **5.4 · Ingénierie.** Le mode masse et carburant, la rotation libre et le déploiement forcé des radiateurs sont indépendants et facultatifs. À court d’ergols, la poussée de secours permet de regagner le quai. L’amarrage refait le plein.
- **5.5 · Environnements.** La lumière solaire décroît dans la pénombre des roches. Des aurores bordent Lys, Sève et la glace. Dans Myr, la caméra 3D intègre le gaz sur 8 à 24 échantillons par rayon selon le profil graphique.
- **5.6 · Comptoir.** Au quai, acheter ou vendre eau, silicium et fibres, pour un maximum de six lots. Les cours évoluent avec le temps de vol et le système. Les ventes financent jusqu’à six extensions locales. Le garage permet d’acheter et de reprendre une coque. Les neuf coques restent accessibles dès la préparation d’une exploration.
- **5.7 · Mégastructures.** Survoler le cylindre de Sève, l’ascenseur de Lys, la mine de cuivre, le montage à Atlas et le transporteur de glace. Les tailles apparentes tiennent compte de la profondeur du décor. Le chantier suit un cycle visuel.
- **5.8 · Journaux.** Sur l’un des cinq sites précédents, à Vesta ou à Janus, sélectionner « Guide vers… » et maintenir Guide ou G. À Vesta, ramener l’épave au quai. Trois relevés différents débloquent le Refuge depuis la carte. Cet espace isolé réutilise la topologie de Lys. Quitter par la carte pour retrouver le secteur précédent.
- **6.0 · Cinéma.** Le bouton « Vue 3D » passe en poursuite avec recul automatique à l’approche du quai. « Vue libre » permet de tourner autour de la coque au doigt ou à la souris, et de régler la distance à la molette. Revenir à la vue tactique pour retrouver tous les repères et le pilotage au doigt. Guide et le clavier fonctionnent pendant les prises de vue en mouvement. Le mode Photo suspend le vol, règle la focale, l’exposition et le flou du fond, puis exporte un PNG.

Le rendu 3D est facultatif et nécessite WebGL 2. Il reprend le matériau de coque et la sonde de réflexion du hangar. Un éclairage de proximité suit les gros objets. Les reflets restent une approximation et le flou photo utilise deux couches de profondeur. Le pilotage reste dans le plan orbital.

En vue libre, pince pour zoomer et déplace deux doigts ensemble pour décaler le point de vue. À la souris, maintiens Maj pendant le glissement. Repasse en vue tactique puis en vue libre pour recentrer le cadre. Dans Photo, **Album du Lab** conserve une copie locale consultable depuis l’accueil.
