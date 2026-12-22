## Nefs traversantes

Depuis la racine du Lab, régénérer les trois scènes Blender, les maillages avec UV et les cartes couleur et relief en 1024, 2048 et 4096 pixels.

```sh
cd models/sillage
for ship in Bastide Mante Cathedrale; do
  blender -b --python-exit-code 1 -P nefs.py -- "$ship" || exit 1
done
python bake.py bastide mante cathedrale
```

Le test `node tests/nefs.test.mjs` depuis la racine contrôle le passage de la navette, les douze plaques par coque et le retour des moteurs au repos.

## Milan

Depuis la racine du Lab, reconstruire le modèle éditable, le maillage de jeu et les cartes de surface avec Blender 4.3 et les dépendances de bake.py.

```sh
blender -b --python-exit-code 1 -P models/sillage/milan.py -P models/sillage/export.py
python models/sillage/bake.py milan
```

Les douze panneaux de soute utilisent les identifiants signés de 1 à 6. Les canons, les radiateurs et les tuyères sont complétés par le moteur de jeu.

# Rempart et Zénith

Ouvrir **Rempart.blend** ou **Zenith.blend** avec Blender 4.3. Les objets sont orientés suivant X vers la proue et Z vers le pont. Le modèle contient la structure fixe et les douze panneaux. Sillage ajoute les moteurs, les radiateurs mobiles et les éléments propres au chantier. Les indices de matériau correspondent à la palette de `labs/sillage/capital.js`.

Après modification du fichier Blender, exécuter depuis la racine du dépôt

```sh
blender -b models/sillage/Rempart.blend --python-exit-code 1 -P models/sillage/export.py
blender -b models/sillage/Zenith.blend --python-exit-code 1 -P models/sillage/export.py
python models/sillage/bake.py
node --test tests/keels.test.mjs
python tests/gallery.py
```

### Surfaces de la version 12.2

L’export réécrit le fichier Blender ouvert. Il conserve les modificateurs des objets sources et reconstruit la collection masquée **UV • 12.2** à partir de la géométrie évaluée. Modifier les sources, car les modifications directes de la collection UV sont perdues au prochain export. Le format S122 sépare les sommets aux discontinuités de normales et d’UV. Chaque sommet contient trois coordonnées signées 16 bits, trois composantes de normale signées 8 bits et deux coordonnées UV non signées 16 bits.

Après export des deux fichiers, lancer `bake.py` avec NumPy, SciPy, Pillow et la police DejaVu Sans Bold. Le script calcule les résolutions de texture par coque. Le rouge module la finition métallique, le vert masque la peinture et le bleu les inscriptions. Ces images doivent rester en espace linéaire. Les normales pondérées sont portées par la géométrie.

Conserver sur les panneaux la propriété entière `armor` signée de 1 à 6 de chaque côté, de la poupe à la proue. Le moteur détache les triangles correspondants lors des impacts. Les pièces fixes portent la valeur zéro. Chaque objet exporté doit rester sous 65 536 sommets et 65 536 triangles, dans l’intervalle de coordonnées ±2,047.

Les scripts `rempart.py` et `zenith.py` reconstruisent les modèles d’origine et réécrivent chacun leur fichier Blender. Pour conserver des retouches manuelles, utiliser uniquement `export.py`.

## Technique de modélisation

Dans **Zenith.blend**, la collection **Découpes** permet de modifier le rayon des angles intérieurs et la profondeur des logements. Les gabarits restent exclus de l’export. Le biseau de finition intervient après la soustraction booléenne sur les casemates et les mantelets. Les [démonstrations de découpe de Hard Ops](https://hardops-manual.readthedocs.io/en/latest/tips_boolean_exp/) et [l’exemple de chanfrein autour d’une ouverture](https://hardops-manual.readthedocs.io/en/latest/workflows/) ont guidé cette passe. Les scripts utilisent les modificateurs natifs de Blender.

### Chrysalide · 12.3

Depuis la racine, ces commandes régénèrent le fichier Blender, le maillage et les deux textures. La première écrase les retouches manuelles du fichier Blender. Pour conserver ces retouches, lancer uniquement export.py depuis le fichier ouvert puis refaire les textures.

```sh
blender -b --python-exit-code 1 -P models/sillage/chrysalide.py
python models/sillage/bake.py chrysalide
```

La propriété signée `armor` indique le flanc. Les indices 1 à 4 désignent les opercules et 5 à 6 les aiguillons. Leurs pivots sont dans `labs/sillage/hive.js`. Les canaux rouge, vert et bleu encodent les stries, les nervures et la variation de nacre.

### Halo et les surfaces industrielles · 13.0

```sh
blender -b --python-exit-code 1 -P models/sillage/halo.py
python models/sillage/bake.py halo rempart zenith
```

Dans Halo.blend, les douze valeurs non nulles de `armor` identifient les secteurs solidaires de la couronne. Le moyeu reste fixe. La verrière occupe la case 10 de la palette. Les coques humaines utilisent un second atlas linéaire `*-relief-*.webp` dont les deux premiers canaux codent les normales tangentes et le troisième la rugosité. Les niveaux 2K et 1K sont filtrés depuis la même source 4K.

### Alvéole · 13.1

```sh
blender -b --python-exit-code 1 -P models/sillage/alveole.py
python models/sillage/bake.py alveole
```

Le générateur reconstruit Alveole.blend. Les douze pièces mobiles portent les indices signés 1 à 6 dans la propriété `armor`. Le moteur fait coulisser les obturateurs par paires dans le pont inférieur et ajoute séparément les moteurs et les radiateurs.

### Cabestan, Vigie et Atlas · 13.2

Ces commandes reconstruisent les trois fichiers Blender depuis les sections paramétriques et remplacent les retouches manuelles. Pour préserver ces retouches, ouvrir le fichier modifié et utiliser uniquement `export.py` puis `bake.py`.

```sh
for name in Cabestan Vigie Atlas
do
  blender -b --python-exit-code 1 -t 3 -P models/sillage/flottille.py -- "$name"
done
python models/sillage/bake.py cabestan vigie atlas
node --test tests/flottille.test.mjs
python tests/flottille.py
```

[Cabestan.blend](Cabestan.blend) · [Vigie.blend](Vigie.blend) · [Atlas.blend](Atlas.blend)

La propriété signée `armor` numérote les six pièces de chaque côté. Cabestan fait pivoter ses mors autour des axes à X = 1,25. Vigie oriente les optiques autour de X = −0,44. Les trois derniers éléments de chaque raccord d’Atlas restent solidaires de la dernière douille. Les courses et les pivots correspondants sont définis dans `labs/sillage/flottille.js`. Les radiateurs et les tuyères sont ajoutés par le moteur.

### Citadelle, Foudre et Épervier · 13.3

[Citadelle.blend](Citadelle.blend) · [Foudre.blend](Foudre.blend) · [Epervier.blend](Epervier.blend)

La propriété `armor` numérote les pièces par bord. Sur Citadelle, les numéros impairs identifient les portes hautes et les pairs les portes basses. Sur Foudre, les six pièces de chaque canon reculent ensemble le long de X. Les ailes d’Épervier pivotent autour de Z en X = −0,293 et Y = ±0,604.

Pour régénérer les sources Blender et les ressources du jeu, en écrasant les retouches manuelles, lancer depuis la racine du dépôt

```sh
for name in Citadelle Foudre Epervier
do
  blender -b --python-exit-code 1 -t 3 -P models/sillage/flottille.py -- "$name"
done
python models/sillage/bake.py citadelle foudre epervier
node --test tests/flottille.test.mjs
python tests/flottille.py
```

### Basalte, Étau et Élingue · 13.4

[Basalte.blend](Basalte.blend) · [Etau.blend](Etau.blend) · [Elingue.blend](Elingue.blend)

Chaque outil utilise six groupes par bord, identifiés par la propriété signée `armor`. Les trépans de Basalte tournent autour des axes longitudinaux à Y = ±0,59. Les mors d’Étau pivotent autour de Z en X = 0,764 et Y = ±0,694. Sur Élingue, les pièces 1 et 2 avancent de 0,165 et les pièces 3 à 6 de 0,326.

Ces commandes reconstruisent les sources Blender et remplacent les retouches manuelles. Pour conserver les retouches, utiliser uniquement les étapes d’export et de cuisson décrites plus haut.

```sh
for name in Basalte Etau Elingue
do
  blender -b --python-exit-code 1 -t 3 -P models/sillage/flottille.py -- "$name"
done
python models/sillage/bake.py basalte etau elingue
node --test tests/flottille.test.mjs
python tests/flottille.py
```

### Soute, Nourrice et Noria · 13.5

[Soute.blend](Soute.blend) · [Nourrice.blend](Nourrice.blend) · [Noria.blend](Noria.blend)

Les collecteurs de Soute pivotent autour de Z en X = −0,461 et Y = ±0,694. Sur Nourrice, chaque bras combine trois groupes mobiles. Sur Noria, chaque conteneur et son cadre se déplacent ensemble. Les objets portant le même identifiant signé `armor` sont réunis dans la copie d’export et restent modifiables séparément dans la scène d’origine.

Pour reconstruire les modèles et les textures à partir des profils paramétriques, en écrasant les retouches manuelles, lancer depuis la racine du dépôt

```sh
for name in Soute Nourrice Noria
do
  blender -b --python-exit-code 1 -t 3 -P models/sillage/flottille.py -- "$name"
done
python models/sillage/bake.py soute nourrice noria
node --test tests/flottille.test.mjs
python tests/flottille.py
```

### Exploration et porte-drones · 13.6 et 13.7

[Spectre.blend](Spectre.blend) · [Prisme.blend](Prisme.blend) · [Fleche.blend](Fleche.blend) · [Essaim.blend](Essaim.blend) · [Drone.blend](Drone.blend)

Spectre utilise les douze groupes mobiles pour les secteurs de son anneau. Prisme déploie les douze segments du pare-lumière le long de X. Les panneaux de Flèche pivotent autour de Z en X = 0,481 et Y = ±0,349. Les volets des six baies d’Essaim tournent par paires autour des axes longitudinaux à Y = ±0,636. Les huit drones partagent un maillage rigide sans groupe mobile. Les couleurs de matériau du drone sont intégrées à la géométrie pour éviter de charger une texture supplémentaire.

Pour régénérer les sources Blender en écrasant les retouches manuelles, puis produire les fichiers du jeu, lancer depuis la racine du dépôt

```sh
for name in Spectre Prisme Fleche Essaim Drone
do
  blender -b --python-exit-code 1 -t 3 -P models/sillage/flottille.py -- "$name"
done
python models/sillage/bake.py spectre prisme fleche essaim
node --test tests/flottille.test.mjs
python tests/flottille.py
```

### Décors orbitaux · 14.0

Les dix fichiers Blender sont modifiables individuellement. Les modèles rigides utilisent le format S122 sans pièce articulée. Les modèles de la station [Atlas](Anneau.blend) et du [cargo](Convoi.blend) se placent dans le chantier à raison de 300 mètres par unité, après mise à l’échelle du cargo sur 400 mètres. Le [relais](Relais.blend) et l’[épave](Epave.blend) utilisent le même format de textures. Leurs cartes de couleur et de relief sont calculées en 1 024, 2 048 et 4 096 pixels. Les vues en vol 3D utilisent le premier niveau et la galerie choisit la résolution selon le profil.

Les cratères de [Fer](Fer.blend), [Carbone](Carbone.blend) et [Silice](Silice.blend) sont sculptés dans des icosphères. Les indices de matériau codent les nuances de la roche. Le shader calcule les détails fins dans les coordonnées locales. [Tuyere](Tuyere.blend), [Panneau](Panneau.blend) et [Breche](Breche.blend) partagent la palette des structures.

Pour exporter une modification manuelle, ouvrir le fichier avec Blender puis lancer `export.py` et recalculer les textures des structures concernées. Ces commandes régénèrent toutes les sources des décors et écrasent les retouches manuelles.

```sh
for name in Anneau Relais Convoi Epave Fer Carbone Silice Tuyere Panneau Breche
do
  blender -b --python-exit-code 1 -t 3 -P models/sillage/decors.py -- "$name"
done
python models/sillage/bake.py anneau relais convoi epave
node --test tests/decors.test.mjs
python tests/decors.py
```
