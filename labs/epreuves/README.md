# Épreuves 6.0 · [Studio de portraits](studio.html)

La 6.0 ajoute les attitudes Horizon et Envol, les clignements, les regards furtifs, des mèches translucides et une coupe retravaillée sous Blender. Dans **Rendu**, réglez le trait en mode Aquarelle et choisissez un décor de jour ou de nuit.

**Exporter → Case** capture le cadrage actuel. Ouvrez **Composer la planche**, sélectionnez une case et saisissez une réplique. Déplacez le texte et recadrez le dessin au doigt. Échanger permute la case avec la suivante, la quatrième avec la première. Remplacer revient au studio pour faire une nouvelle capture à cet emplacement. Trois mises en page sont disponibles. Enregistrez le PNG de 1 600 × 2 200 avant de quitter la page, les cases restent uniquement en mémoire.

En 5.1, le mode **Aquarelle** suit les courbes des mèches. L’encre souligne les ruptures de profondeur et le grain varie sur le papier. Les manches se resserrent au poignet et se plissent au coude. Les plis des jambes de Mica et les galons de la pèlerine et de la jupe de Rune suivent les poses. Le GLB embarque les volumes déformés, le PNG garde les pigments et le trait.

Choisissez Mica ou Rune. En duo, touchez le nom du personnage à diriger. Glissez sur le modèle pour tourner et pincez pour cadrer. **Référence** affiche le portrait de la planche. **Face** reprend la vue frontale et **Affiche** propose une contre-plongée. La lumière se règle séparément dans chaque session.

* **Rendu** propose trois traitements du même maillage. Aquarelle utilise un grain de papier et des ombres colorées, Anime découpe les valeurs et Peinture conserve davantage de lumière physique.
* **Pose** mélange quatre déformations Blender avec le repos pour produire huit expressions. Deux nouvelles attitudes, En garde et Appel, utilisent les doigts articulés. Choisissez Voir en pied pour contrôler les appuis.
* **Détails** règle le visage, les yeux, les épaules, la tenue et la tête. Les cheveux et les ourlets réagissent au vent. Pause coupe les mouvements secondaires et le dessin continu hors interaction.
* **Exporter** enregistre un PNG transparent ou avec décor, une page de quatre cases ou un GLB sans squelette. Le GLB conserve la déformation du visage et les textures. Les effets de lumière, de vent et de papier restent dans le studio.

[Sources Blender et génération](../../models/epreuves/v5/) · [Planche de Mica](mica-etude.png) · [Planche de Rune](rune-etude.png)

La version 5 requiert WebGL 2 et DecompressionStream. Le carré court et les réglages Face Lab propres à la version précédente restent disponibles dans les archives.

# Épreuves 3.5 · [Studio de portraits](studio35.html)

[Planche de Mica](mica-etude.png) · [Planche de Rune](rune-etude.png) · [Rendu WebGL](studio.jpg)

[Versions 3.4 et 3.5, même caméra](avant-apres.webp) · [Huit angles](angles.webp) · [Les huit expressions dans le studio](expressions.webp)

En 3.5, **Face Lab ↓** télécharge les paramètres du personnage sélectionné ([Mica](mica-face-lab.json) ou [Rune](rune-face-lab.json)). Ouvrir ce fichier dans Face Lab pour reprendre l’ajustement. Le studio conserve ses propres coiffures, textures et expressions. Le GLB exporte le modèle retouché dans la pose visible.

Les visages utilisent des surfaces de [Face Lab par toyxyz](https://github.com/toyxyz/Anime-Character-AI-Guide) sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/), ajustées aux planches, rééchantillonnées et raccordées aux crânes dans Blender. Les profils sont estimés. [Détails et reproduction](../../models/epreuves/face-lab/README.md).

En 3.4, les mèches de Mica remontent de la nuque vers les chignons et se chevauchent sur la raie. Les longueurs de Rune suivent le crâne avant de se déployer sur la cape. Deux passages de couleur adoucissent les reflets jusque dans la nuque. La planche de rotation présente les deux portraits par pas de 45° en sens opposés.

En 3.3, les mèches de Blender sont aplaties et accompagnées de traits libres. Leur teinte est calculée dans le repère du crâne. Une bande claire peut traverser plusieurs mèches sans répéter un reflet sur chaque section. Huit motifs de pinceau suivent les courbes et sont enregistrés avec les couleurs des sommets dans le GLB. Le grain du papier et les contours de l’éclairage restent propres à la vue du studio et au PNG.

La version 3.2 ajoute une implantation continue des cheveux, des mèches plus fines et des textures de fibres orientées selon les courbes Blender. Le fichier `lavis.js` peint une sous-couche fixe par modèle. Les traits animés, les cils et les lèvres viennent ensuite dans `studio.js`. Les images du visage et des fibres sont intégrées aux exports GLB. Le rendu de lumière et de contour dépend du moteur de lecture.

La version 3.1 ajoute les torsades de Mica, les longueurs de Rune et les cols sculptés dans Blender. Le mouvement des pointes dépend de leur distance à la tête. Les portraits interpolent les paupières, les sourcils, le regard, la bouche, les joues et l’inclinaison de la tête. Les cols restent alignés sur le buste.

Les coutures de la veste et les broderies de la cape sont tracées dans `tissus.js`. Elles suivent les UV des vêtements, y compris dans le GLB. Le placement des bandes de la pèlerine et du cerclage suppose l’ordre des sommets des patrons 1.2. Vérifier ces indices après toute reconstruction des corps.

Les planches préparatoires illustrées ont été générées avec ImageGen. Les têtes affichées dans le studio sont des maillages indépendants créés dans Blender. Les traits sont peints sur une texture dynamique. Les corps et les cinq attitudes reprennent les patrons articulés des portraits précédents.

**Duo** place les deux modèles dans le cadre. Choisissez Mica ou Rune pour modifier ce personnage. Glissez pour tourner, pincez ou utilisez la molette pour zoomer. Coiffure alterne entre la coupe d’origine et un carré. Tenue change le col et les couleurs. L’amplitude interpole une attitude depuis la pose debout. Quatre pressions sur Case composent une page PNG. Le PNG simple est transparent. Le GLB exporte les maillages dans la pose courante avec les textures, sans squelette ni animation de shader.

Depuis la racine, lancer `blender -b -t 4 --python-exit-code 1 -P models/epreuves/etude.py -- mica`, puis remplacer `mica` par `rune`. Le script écrit les fichiers .tete et enregistre les scènes Blender dans /tmp. Pour recompiler le calcul de pose, lancer `wat2wasm models/epreuves/pose.wat -o labs/epreuves/pose.wasm`. Le studio privilégie WebGPU pour le mélange manuel des poses, avec repli WebAssembly puis JavaScript. Le dessin reste sous WebGL. GLTFExporter vient de Three.js r157 sous [licence MIT](LICENSE-three.txt), adapté au chargement local sans textures compressées.

Avec `python3 -m http.server 8732`, lancer `python3 tests/epreuves_studio.py` pour contrôler les poses et exports dans Chromium.

# Épreuves · Estampe

Dans Portraits, touchez Encre puis Estampe pour tester quatre aplats de pigment et des contours sombres. Couleur revient au rendu initial.

## Épreuves 1.2 · Miniatures et portraits

[Mica](portraits.html#mica) et [Rune](portraits.html#rune) sont deux personnages originaux en 3D. La [planche de DaveX](https://x.com/DaveX_GraphX/status/2135999298412151252) a servi de référence pour étudier la couleur et le rendu en aplats. Chaque vue utilise le même maillage. Glisser pour tourner, pincer pour zoomer et choisir Visage pour cadrer les yeux. Les iris, les cils et le fard sont traités en relief ou dans le shader. Les couleurs de base sont stockées par sommet. Mica et Rune ont chacune quatre poses en plus de la position neutre. Chaque expression possède sa propre géométrie de visage et ses traits projetés. Dans Blender, afficher une seule des collections Repos, Défi, Surprise et Rire à la fois.

**Pause** fige le souffle, le regard et le mouvement des vêtements. On peut alors tourner la caméra et exporter ce moment en PNG transparent. **Animer** reprend le mouvement. La lecture se suspend quand l’onglet est masqué et démarre en pause si la réduction des animations est activée sur l’appareil.

Dans Blender, la flexion des articulations pilote les plis de compression. WebGL ajoute les mouvements légers sur chaque attitude, y compris la foulée suspendue de Mica. Les fichiers `.bin` se terminent par les trois pivots de la tête et des coudes (neuf flottants 32 bits). Le fichier `.ao` contient un octet d’occlusion par sommet, puis quatre poids par sommet sur un octet chacun pour le buste, la tête, les avant-bras et le vent. Pour Mica, suivent deux octets par sommet pour les UV du lavis.

[Planche de Mica](mica.webp) · [Planche de Rune](rune.webp)

En mode **Peinture**, toucher **Ocre** pour passer au bleu poudré et **Azur** pour revenir à la tenue de la [planche concept](mica-concept.png). Toucher une seconde fois la pose active pour afficher la position neutre, puis comparer Face, Profil et Dos avec la planche.

Le script [mica_patron.py](../../models/epreuves/mica_patron.py) applique 24 étapes de relaxation sous gravité aux panneaux de tissu avec les ourlets fixés, avant le gréage. Les déformations en mouvement sont pilotées par les articulations. Le même script génère un [atlas UV](mica-lavis.png) de 512 pixels de côté pour les fards et les plis. Il est embarqué dans le fichier Blender et chargé à la demande dans WebGL.

Les quatre silhouettes et les quatre gros plans de chaque planche proviennent directement du rendu WebGL. Pour les régénérer après les exports Blender, exécuter `python tests/planches_portraits.py` depuis la racine. Le fichier binaire de repos contient six entiers 32 bits (nombre de sommets et cinq longueurs d’index), les sommets quantifiés sur 12 octets, puis les indices 16 bits. Le corps est partagé entre les expressions.

[Sources de Mica](../../models/epreuves/mica.blend) · [Sources de Rune](../../models/epreuves/rune.blend)

La chambre utilise une grille de lumière précalculée dans Blender, en deux canaux. L’un mesure le dégagement du ciel, l’autre la lumière directe à travers la fenêtre. La trame textile et le veinage du bois suivent la géométrie. Dans l’atelier, choisir **Encre** et **Turbine seule** pour isoler les pièces sur papier blanc. Les contours sont calculés à partir de la profondeur et de la luminance.

Après génération des intérieurs, lancer depuis la racine du Lab avec Blender 4.3.

```sh
blender -b models/epreuves/chambre.blend -t 4 --python-exit-code 1 -P models/epreuves/lumiere.py
blender -b -t 4 --python-exit-code 1 -P models/epreuves/portraits.py -- mica 400 1
blender -b -t 4 --python-exit-code 1 -P models/epreuves/portraits.py -- rune 400 1
```

## Les trois maquettes

[Relais des marées](index.html#relais) · [Banc d’essai](index.html#atelier) · [Chambre du matin](index.html#chambre)

Les trois études partagent la caméra orbitale et les quatre traitements visuels. Le banc permet de séparer cinq sous-ensembles autour de l’arbre. Les ombres et annotations suivent les pièces. La chambre comprend une mezzanine, un coin travail et une bibliothèque sous le lit.

Sources Blender 4.3 [atelier](../../models/epreuves/atelier.blend) et [chambre](../../models/epreuves/chambre.blend). Depuis la racine, régénérer les deux scènes et les maillages WebGL en lançant la commande pour chaque nom.

```sh
blender -b -t 4 --python-exit-code 1 -P models/epreuves/interieurs.py -- atelier 400 1
blender -b -t 4 --python-exit-code 1 -P models/epreuves/interieurs.py -- chambre 400 1
```

Le rendu interactif utilise les matériaux et ombres WebGL. Les finitions de grain, l’occlusion de contact et les traits sont appliqués à l’écran.

Ouvrir depuis le serveur du Lab. Glisser pour tourner, pincer ou utiliser la molette pour zoomer. Au clavier, placer le focus sur la scène et utiliser les flèches, +, − ou Début.

La scène originale de relais.js utilise quatre lots de géométries instanciées. atelier.js conserve la même caméra pour les quatre traitements, calcule les contours à partir de la profondeur et de la luminance, et projette les annotations depuis des points 3D. La mer est un effet de surface animé avec réflexion approximative. La scène statique est recalculée seulement lors des changements de vue ou de matériau. Three.js est partagé avec Clairière.

Études visuelles proposées pour cette première scène

- [Objets industriels](https://x.com/artbyha_/status/2134314874021044420) et [graphite](https://x.com/artbyha_/status/2134029219554627656)
- [Planche annotée](https://x.com/adrianthe402nd/status/2135853888066441710)
- [Miniatures](https://x.com/gin1910410/status/2136017489234665524), [objets](https://x.com/gin1910410/status/2135910275337646166) et [intérieurs](https://x.com/gin1910410/status/2135906455064920113)
- [Habitat sur pilotis](https://x.com/thebuggeddev/status/2135974865534681542)

## Mica 0.6

La [planche concept illustrée](mica-concept.png) est la cible de dessin. La [planche WebGL](mica.webp) montre le modèle en temps réel. Course et Revers chargent les poses sur demande. Revers cadre le regard par-dessus l’épaule. Encre active les trames monochromes. PNG exporte le cadrage courant sur fond transparent, jusqu’à six mégapixels.

Depuis la racine, lancer `blender -b -t 4 --python-exit-code 1 -P models/epreuves/portraits.py -- mica 400 1`. Le script appelle coiffure.py pour les mèches et course.py pour le squelette et les trois poses. Dans mica.blend, sélectionner Course et passer de la position de repos à la position de pose dans les propriétés de l’armature. Les images 1 et 2 correspondent à Course et Revers. L’image 3 correspond à Appui.

## 0.7 · Peinture et bureau de nuit

Dans [Portraits](portraits.html#mica), Peinture projette une texture de gouache sur les coordonnées au repos, à plusieurs échelles. Les touches de couleur suivent les poses. Encre et Peinture sont exclusifs. L’export PNG conserve le style choisi.

[Le bureau de nuit](bureau.html) est un décor Three.js original. Choisir un des quatre cadrages, glisser pour tourner, pincer ou utiliser la molette pour zoomer. La lampe commande la lumière du plateau. Les vues verticales démarrent sur le bureau. La scène est recalculée seulement lors des interactions.

Références visuelles de 0xInk pour [les matières](https://x.com/0xInk_/status/2122991608815833217/photo/2) et [l’ambiance du bureau](https://x.com/0xInk_/status/2127326182161174782).

## 0.8 · Silhouettes en mouvement

Les portraits s’ouvrent sur **Appui** en mode **Peinture**. Désactiver Appui retrouve la position neutre. Mica peut courir, Rune saluer. Revers cadre le visage par-dessus l’épaule. Désactiver Peinture permet de retrouver les aplats et la veste jaune de Mica.

Le fichier .ao contient un octet d’occlusion par sommet, dans l’ordre du maillage de repos. Les poses issues de course.py utilisent ce même ordre pour conserver les ombres de contact et les touches de gouache. L’occlusion précalculée ne tient pas compte des contacts qui apparaissent dans une nouvelle pose. Rune utilise le suffixe de fichier -course pour la pose Salut à l’image 1. La pèlerine suit les épaules grâce aux poids du squelette. Les vêtements ne sont pas simulés en temps réel.

## 0.9 · Visages et gestes

Le module anatomie.py construit les profils, les reliefs des visages et les mains. Chaque visage est exporté avec son expression. Les poses Élan de Mica et Appel de Rune correspondent à l’image 4 de l’armature et aux fichiers -elan.bin. Ces poses sont fixes. Les poignets possèdent leurs propres os. Les doigts gardent une courbure fixe.

Les fichiers de pose partagent les indices, les couleurs et les ombres de référence du modèle neutre. Après les six entiers d’en-tête, ils stockent uniquement les positions sur trois entiers signés de 16 bits et les normales sur trois entiers signés de 8 bits par sommet. Régénérer ensemble les fichiers de chaque personnage avec portraits.py.
