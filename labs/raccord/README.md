# Outillage du Lab

## Premier outil disponible

[Raccord](https://jeremn.github.io/Lab/labs/raccord/) affiche une texture répétée et corrige une bande de largeur réglable le long des bords. La correction redistribue la différence de couleur avec un poids en cosinus. Le PNG conserve les dimensions et le canal alpha. Les mesures comparent les canaux RVB des bords opposés. Un score nul ne garantit ni la continuité des pentes ni l’absence de motifs répétés. Réserver cet outil aux images de couleur destinées à être répétées. Les normales demandent une renormalisation et les atlas des marges par îlot.

## Ce que je retiens de rm2kdev

- [AssetMaker](https://x.com/rm2kdev/status/2137439756095279323) montre, sur une lanterne, le passage du concept au volume, un masque de retouche locale et les cartes de matériau avant export. Séparer le style commun du descriptif de chaque pièce. Conserver la version validée de chaque étape.
- [SpriteMaker](https://x.com/rm2kdev/status/2137144076462076075) utilise un intermédiaire 3D pour varier l’angle. Pour Braise, exporter huit orientations avec le même pivot et vérifier les ombres sur la grille. Pour Miso, comparer la position des pattes au sol à chaque image.
- [RuneVeil](https://x.com/rm2kdev/status/2137350901375631382) et [ses transitions](https://x.com/rm2kdev/status/2137203419219902769) montrent comment tester ensemble personnages, décors et effets. Prévoir une scène de jeu reproductible par famille d’assets.
- [Le village de tc_lnx](https://x.com/tc_lnx/status/2137447906303152148) suggère un banc d’essai pour Clairière et Alcôve. Étirer un module, vérifier ses fenêtres et ses raccords de toit, entrer par la porte et vérifier la circulation à hauteur de rue.

## Dépôts consultés

Examen des README et indications de licence du code. Aucun paquet installé. Vérifier séparément les droits des poids, images, modèles, exemples et dépendances avant toute redistribution.

| Projet | Licence indiquée | Décision proposée |
|---|---|---|
| [Material Maker](https://github.com/RodZill4/material-maker) | MIT sauf exceptions | Priorité 1. Éditeur basé sur Godot. Exporter les cartes PBR hors ligne et mesurer le coût GPU en jeu. |
| [Image to Sculpt](https://github.com/gokayfem/image-to-sculpt) | MIT | Priorité 1. Faire correspondre silhouette et normales puis comparer aux cinq autres vues. Une image seule ne contraint pas le dos. |
| [Dream Loop](https://github.com/achimala/dream-loop) | MIT | Priorité 1. Reprendre le principe de critique sur captures avec une limite de passes et validation humaine. |
| [Gaffer](https://github.com/gregzaal/Gaffer) | GPL 2 ou ultérieure, en-tête Python | Tester dans Blender pour les éclairages rasants. Conserver les réglages identiques entre deux versions. |
| [Blenderwright](https://github.com/HoldMyBeer-gg/blenderwright) | MIT selon README | Serveur MCP. Évaluer en scène isolée. La capture de la vue peut exiger une interface Blender visible. |
| [Blender Agent Skills](https://github.com/digitalkeed/blender-agent-skills) | MIT hors galerie | Examiner les contrôles de composition et les étapes de validation. Installation Python 3.9 ou ultérieure. |
| [Sculta](https://github.com/wrong-nebula/sculta) | GPL 3 ou ultérieure | Comparer les pièces mécaniques paramétriques avec les scripts Blender existants. Compilation Rust 1.82 ou ultérieure. |
| [PartCrafter](https://github.com/wgsxm/PartCrafter) | MIT pour le code | Tester la séparation des pièces sur un prop. Le README indique CUDA et au moins 8 Go de VRAM. Prévoir une reprise des pivots et de la topologie. |
| [img2threejs](https://github.com/img2threejs/img2threejs) | Apache 2.0 | Évaluer les modèles procéduraux éditables pour le mobilier miniature. Outillage Python 3.10 ou ultérieur. |
| [Bob](https://github.com/Bndrwe/bob) | MIT | Rendu de référence par lancer de chemins sur CPU. Comparer les métaux et le verre au résultat WebGL avant d’envisager un deuxième moteur. |
| [Blender Cinematic Loops](https://github.com/amirmushichge/blender-cinematic-loops) | Licence générale à confirmer | Étudier les trajectoires caméra et le raccord de boucle. Écarter la redistribution tant que les droits ne sont pas établis. |

## Prochain essai proposé sur Rempart

1. Figer les six vues, l’échelle réelle, trois éclairages et une courte rotation. Conserver une capture WebGL et la source Blender associée.
2. Peindre des masques distincts. Arêtes des panneaux servis pour les éclats, guidages des portes pour le métal poli, creux des articulations pour les dépôts, collerettes des tuyères pour les cycles thermiques. Justifier l’oxydation par une exposition à l’air ou à l’humidité avant mise en orbite.
3. Isoler les changements à une pièce. Comparer à focale constante, vérifier les UV et les normales à chaque distance. Mesurer les triangles, la mémoire texture, les appels de dessin et le temps par image sur un téléphone réel.
4. Livrer le modèle léger avec ses sources, ses cartes, sa provenance et sa scène de contrôle. Les outils de génération restent hors du navigateur de jeu.

## 2.0
Après correction des bords, le sélecteur Carte produit une carte de normales +Y, de hauteur ou de rugosité. Les estimations reposent sur la luminance et les différences centrées avec rebouclage aux bords. Une ombre photographiée sera donc interprétée comme du relief.
