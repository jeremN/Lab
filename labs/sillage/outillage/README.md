# Rempart · atelier de finition

[Comparateur](https://jeremn.github.io/Lab/labs/sillage/rempart.html) · [Hangar](https://jeremn.github.io/Lab/labs/sillage/index.html#rempart)

La lumière rasante des [études d’Element115](https://www.artstation.com/artwork/P42XaZ) sert de référence pour la lecture des volumes. La géométrie S122 et la livrée viennent de Sillage. Le rendu de référence pour la validation est le WebGL du hangar en éclairage Galerie. Les captures montrent la coque intacte et utilisent le même cadrage pour chaque paire.

## Refaire la cuisson

Exécuter depuis labs/sillage. ROOT désigne un dossier de travail absolu, hors de la distribution. Les outils sont à installer séparément sur le poste de création. Le jeu n’exécute aucun des outils de production.

1. Ouvrir alliage.ptex dans [Material Maker](https://github.com/RodZill4/material-maker) et exporter en Godot 4 Standard à 1024 px dans ROOT/maps. Conserver alliage_albedo.png et alliage_orm.png. La couleur fournit le brossage. Les canaux vert et bleu du second fichier portent respectivement la patine et les rayures. Ces canaux servent de masques de travail. Test avec Godot 4.7.2 sous Vulkan logiciel et affichage X11. Sur cette machine il a fallu attendre une frame au début de la fonction _ready de parse_args.gd avant l’export en ligne de commande. Le mode headless seul ne produit pas les images.
2. [Sculta](https://github.com/wrong-nebula/sculta) génère une bride de maintenance. Sa silhouette est projetée sur les deux capots moteur pour ne pas ajouter de triangles.
3. Extraire [Image to Sculpt](https://github.com/gokayfem/image-to-sculpt) dans ROOT/image-to-sculpt-main. Le script de cuisson utilise surface_points et unit avec NumPy, SciPy et Pillow. Il projette les données de proximité de 240 000 échantillons sur les UV d’origine. Ce calcul donne une estimation locale des creux et arêtes. Il ne reconstruit pas le vaisseau à partir d’une image.
4. Le banc de travail Blender 4.3.2 attend [Gaffer](https://github.com/gregzaal/Gaffer) 3.2.10 sous ROOT/gaffer. Il importe les sections du fichier binaire et les masques de matière. Les accessoires animés assemblés par le jeu et les shaders WebGL restent dans le moteur. Le fichier Blender sert au contrôle des matières et des trois sources de lumière.

```sh
npx --yes sculta-3d@0.5.1 eval --strict --out "$ROOT/bride.glb" < outillage/bride.scu
python3 outillage/cuisson.py "$ROOT"
blender -b --factory-startup -P outillage/atelier.py -- "$ROOT"
```

Le rouge de rempart-service encode la variation du métal, le vert les dépôts, le bleu les zones polies. Deux résolutions sont livrées. Le shader conserve les UV et les positions de repos pendant les déploiements. Les zones de chauffe des tuyères sont distinctes des traces de tir sur les tubes. Le curseur d’avaries reste indépendant de cette patine permanente.

## Contrôle visuel

Installer Playwright avec Chromium et extraire [Dream Loop](https://github.com/achimala/dream-loop) dans ROOT/dream-loop-main. Son gestionnaire de capture est utilisé en boucle locale, sans API de génération ni envoi externe. La critique visuelle est manuelle. Les trois angles imposés ne changent que la caméra de la page de test.

```sh
git show 7c33b116ce8547ace910601ca25f7190f2c21259:labs/sillage/dock.js > "$ROOT/before.js"
node outillage/captures.cjs before "$ROOT"
node outillage/captures.cjs after "$ROOT"
node outillage/captures.cjs phone "$ROOT"
python3 outillage/revue.py "$ROOT" "$ROOT/revue" "$ROOT/before" "$ROOT/after"
```

Vérifier la continuité des masques pendant la rotation, l’absence de texture résiduelle en passant sur Zénith et la lisibilité des manchons au zoom. Les WebP du comparateur sont les six sorties de revue. Les vues du hangar et du vol cinéma partagent la finition. Les rendus tactiques et RTS utilisent leurs propres matériaux.
