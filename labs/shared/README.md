# Bibliothèque commune du Lab

## Effets

Havres et Dominion utilisent le tampon circulaire de fragments de `fragments.js`. L’appelant fournit la gravité et, en mer, la hauteur locale des vagues. Veille utilise le budget de pixels et la brume orthographique de `mist.mjs`.

## Rendu 3D

Les jeux importent directement `lab.js`. Aucun paquet externe ni seconde instance de Three.js ne sont nécessaires.

- `adaptiveQuality(renderer, {small, targetFPS})` détermine un plafond de résolution et de détail. Après le rendu, si `frame(now)` renvoie vrai, appliquer `ratio` au moteur et redimensionner la vue. Passer zéro en deuxième argument de `frame` quand le rendu est volontairement ralenti. `?perf` affiche les mesures.
- `waterGLSL` fournit les fonctions de réflexion de Fresnel et d’écume. Les deux jeux utilisent la réflexion. Flottaison ajoute le champ des sillages et les facteurs de lumière de `weatherLight`. Émergence conserve son éclairage planétaire.
- `surface(THREE, type, options)` produit un matériau physique avec une texture procédurale pour les géométries possédant des UV. Les variantes disponibles sont `wood`, `steel`, `stone`, `copper` et `paint`.
- [Export Blender](../../models/shared/mesh_export.py) convertit les sommets, les indices des triangles et leurs rôles de matériau en catalogues JavaScript compacts. Les générateurs propres à chaque jeu choisissent les volumes et les couleurs.

## Houle d’Estran, Havres et Flottaison

`swell-core.js` expose `LabSwell` dans les pages classiques et les Workers. `swell.js` réexporte les mêmes fonctions pour les modules ES. La table de cinq composantes définit les fréquences spatiales transversales et longitudinales, la pulsation et l’amplitude de chaque train de vagues. Le code GLSL de hauteur et de pente est généré depuis cette même table.

- `level(x,z,time,swell,surge,wind)` renvoie une hauteur à l’instant donné en secondes. L’angle en radians indique la direction de propagation depuis l’axe X vers Z. `surge` ajoute une crête mobile distincte de la houle ordinaire.
- `attitude(x,z,time,swell,radius,surge,wind)` échantillonne la surface de part et d’autre de la coque et renvoie la hauteur et deux angles en radians. Dans les shaders, `labWave(pos,time,swell,flow,surge)` prend une direction normalisée et renvoie la hauteur et les dérivées selon X et Z.
- `energy(height,depth,shelter)` estime une intensité relative de 0 à 1 à partir du carré de la hauteur. `propagate(power,distance,damping,shelter)` applique un amortissement exponentiel et réduit la puissance en zone abritée. `foam(previous,power,dt,decay)` conserve la plus forte valeur entre le résidu après dissipation et la nouvelle émission. Ces grandeurs sont calibrées pour le jeu.
- `boundary(time,amplitude,storm)` impose un signal périodique de 24 secondes sur les bords actifs d’Estran. Son solveur de flux conserve la responsabilité des volumes, des bassins fermés et des murs. Les détails visuels de houle sont limités à l’eau reliée à la mer. Havres combine le spectre avec son front de déferlement retardé sur les hauts-fonds. Flottaison applique ses vagues exceptionnelles par-dessus la houle commune.

Après modification du noyau de houle ou des fichiers Estran, lancer `python3 offline.py` pour actualiser les versions de cache.

## Habitants et bâtiments

Dans Émergence et Flottaison, `gait.js` fait avancer le pas selon la distance parcourue. Le personnage pivote par le chemin angulaire le plus court et les mouvements de ses bras et de ses jambes s’atténuent à l’arrêt. Chaque jeu garde ses propres unités, emplois et trajets. La pose reste en mémoire pendant la visite et ne change pas la sauvegarde.

Braise et Veille partagent le lecteur de maquettes Blender [pieces.js](../braise/pieces.js). L’adaptateur `architecture.mjs` prépare les états allumé et éteint de Veille. Les deux villes 3D partagent `stream.js` pour charger leurs modèles à proximité et `light.js` pour les matériaux et l’éclairage.

## Graphismes de Filon, Braise et Veille

`canvas-budget.js` conserve le choix dans `lab-graphics-v1`. Les profils fixes Éco, Équilibré, Élevé, Ultra et Max plafonnent respectivement le rendu à 1,5, 3, 5, 6,5 et 8,4 millions de pixels. Ultra et Max partagent les détails les plus fins. Leur différence de résolution dépend de l’écran. Auto démarre à une densité maximale de 1,5 sur les appareils déclarant au plus quatre processeurs logiques ou 2 Go de mémoire, et 2 ailleurs. Après deux secondes sous 63 % de la cible, la densité baisse par quarts. Elle remonte après quatre périodes au-dessus de 90 %.

Le menu indique les images par seconde et le P95, durée sous laquelle tombent 95 % des intervalles mesurés. Une cible reste affichée en attente de données. Le diagnostic utilise la boucle du jeu et ignore les interruptions supérieures à 300 ms. La cible vaut 60 i/s pour Filon et Braise classique, 30 pour Braise 4 et Veille.

## Profils et instanciation

`quality.mount(element)` ajoute le menu des profils et la case FPS. Le choix reste enregistré sur l’appareil quand le stockage est autorisé. Un paramètre d’URL permet de tester un profil au démarrage sans l’enregistrer. Les limites manuelles remplacent celles du mode automatique, avec adaptation active sous le plafond.

| Profil | URL | Niveau maximal | Densité maximale | Budget des pièces | Distances |
| --- | --- | --- | --- | --- | --- |
| Auto | `?quality=auto` | 0 à 2 | Selon l’appareil | Selon niveau | Selon niveau |
| Éco | `?quality=eco` | 0 | 0,8 | × 0,35 | × 0,58 |
| Mobile | `?quality=mobile` | 1 | 1,25 | × 0,55 | × 0,78 |
| Équilibré | `?quality=balanced` | 2 | 1,5 | × 0,75 | × 0,90 |
| Élevé | `?quality=high` | 2 | 1,75 | × 1 | × 1 |
| Ultra | `?quality=ultra` | 3 | 3,5 | × 1,25 | × 1,24 |
| Max | `?quality=max` | 3 | 4 | × 1,50 | × 1,48 |

La densité dépend aussi de l’écran. Sur écran 1×, Ultra vise 1,25× et Max 1,5×. Les budgets respectifs sont de 5,2 et 8,4 millions de pixels. Max conserve plus de modèles détaillés en mémoire et les affiche de plus loin au niveau 3. La préférence `lab-quality-v2` est commune à Émergence et Flottaison. Les paramètres fixés à la création de la scène, comme la taille des cartes d’ombres, prennent effet à la prochaine ouverture.

Les mesures portent sur des fenêtres d’environ une seconde. Sous 90 % de la cadence cible, la résolution diminue par paliers de 6 %, jusqu’à trois fois avant de simplifier la géométrie. Sous 75 %, le niveau de détail baisse directement si possible. La remontée demande six fenêtres consécutives à 94 % ou plus. Les pauses de plus d’une demi-seconde sont exclues. Une cadence cible de zéro suspend l’adaptation durant une pause ou un affichage à la demande.

Le compteur FPS affiche aussi le 95e centile du temps entre images (P95), les dimensions du tampon, le niveau de détail et le nombre d’appels et de triangles du dernier rendu Three.js. Pour les scènes à plusieurs passes, ces deux derniers chiffres décrivent la dernière passe enregistrée par le moteur. `quality.stats()` retourne les données numériques, dont `fps`, `mean` et `p95` en millisecondes pour les deux durées. Les flux enregistrés fournissent `bytes` et `limit` en octets, `resident` pour les modèles en mémoire et `pending` pour les chargements en cours.

`instanceLOD` de `instances.js` crée un seul `InstancedMesh` par lot. Les géométries partagent le même pivot local, dans l’ordre croissant de détail. Les matrices et couleurs restent en place lors d’une bascule. Le dernier niveau disponible est réutilisé pour les profils supérieurs.

```js
const batch = instanceLOD(THREE, [simple, medium, detailed], paint, 120)
scene.add(batch.mesh)
batch.setLevel(quality.level)
batch.mesh.setMatrixAt(0, transform)
batch.mesh.count = 1
batch.mesh.instanceMatrix.needsUpdate = true
// À la fermeture, libère le lot et ses géométries. Le matériau reste partagé.
batch.dispose()
quality.dispose()
```

## Atlas PBR et glTF

Pour exporter une scène Blender de ces deux jeux, lancer la commande suivante avec Blender 4.3 et son extension glTF.

```sh
blender -b ville.blend --python-exit-code 1 -P models/shared/export_glb.py -- /tmp/catalogues
```

Le script écrit `ville-high.glb.gz` et `ville-low.glb.gz`. Décompresser avec gzip avant de charger le fichier GLB. Les deux versions gardent les pivots et la hiérarchie. La version allégée simplifie les maillages à partir de 96 faces avec un ratio cible de 45 %. Cet export de maquettes statiques est destiné aux scènes à palette. Il remplace les UV et les matériaux en mémoire par des projections par face et un atlas de couleur, rugosité et métal. Les graphes complexes, l’émission des fenêtres et les animations du jeu ne sont pas inclus. Le fichier Blender source reste intact. Les catalogues JS restent les modèles de base. Les pièces détaillées utilisent l’export individuel décrit ci-dessous.

## Chargement des maillages à proximité

`stream.js` remplace à la demande la géométrie et le matériau d’un mesh ou d’un lot instancié, sans toucher à ses pivots et transformations. Les fichiers se trouvent dans `labs/shared/assets`. Les distances peuvent être calculées à partir de la taille du champ pour une caméra orthographique.

```js
const stream = modelStream(THREE, {quality, budgetMB: 8, invalidate: () => { dirty = true }})
stream.climate({age: .45, wet: .8, salt: .65})
stream.update('engine.turbine', mesh, distance, {near: 8, far: 16, visible: true})
// Lors du retrait de la pièce
stream.release(mesh)
// Avant de détruire la scène
stream.dispose()
```

Sous le seuil proche, une seule requête est lancée par identifiant. Au-delà du seuil lointain, ou quand `visible` devient faux, le modèle de base reprend sa place. Les téléchargements inutiles sont annulés. Les pièces inutilisées les plus anciennes sont évincées en priorité. Lors d’un changement de profil, si la nouvelle limite ne suffit plus après éviction des pièces inactives, les pièces actives les plus éloignées repassent à leur modèle de base. Le niveau courant ajuste les seuils proche et lointain et multiplie le budget de référence en Mio selon le tableau ci-dessus. `stream.bytes` estime les copies CPU et GPU des tableaux et textures résidents, niveaux de mipmap compris. Les tampons temporaires de décodage et la mémoire interne du pilote ne sont pas inclus. Les versions autonomes peuvent passer `enabled: false`. Le protocole `file:` utilise le catalogue de base par défaut.

Les GLB gzip contiennent les PNG standard pour les visionneuses glTF et deux textures KTX2 dans des vues binaires référencées par `texture.extras.labKTX2`. La variante prise en charge est RGBA8 avec supercompression ZLIB. Le navigateur décompresse l’albédo sRGB et la rugosité/métal linéaire avant envoi au GPU. La mémoire vidéo reste celle de textures RGBA8. `decodePart` se limite aux maillages rigides de ce générateur, avec une seule primitive par fichier. Le décalage d’origine local se trouve dans `mesh.extras.labOffsetY`.

Pour régénérer les pièces depuis les ateliers avec Blender 4.3 et Pillow, lancer les commandes suivantes à la racine du Lab.

```sh
blender -b Flottaison-4.0.blend --python-exit-code 1 -P models/shared/stream_glb.py -- labs/shared/assets 0 engine.turbine boiler.flywheel battery.barrels sub.propeller
blender -b Emergence-12.0.blend --python-exit-code 1 -P models/shared/stream_glb.py -- labs/shared/assets -.5 works thermal fusion research arcology
```

## Visibilité, lumière et contrôles Blender

Dans `light.js`, `horizonVisible(position, camera, radius)` teste l’occultation du segment caméra–cible par le noyau opaque d’une planète, en coordonnées relatives à son centre. `atmosphere(THREE, scene)` installe une brume linéaire et une lumière hémisphérique. Appeler `update({night, storm, fog, distance})` avec trois fractions entre 0 et 1 et la distance caméra–cible. Appeler `dispose()` à la fermeture de la vue. La patine des métaux se calcule dans le repère local pour rester attachée aux pièces mobiles.

```sh
blender -b ville.blend --python-exit-code 1 -P models/shared/audit_mesh.py -- /tmp/audit.json
```

L’audit sépare les îlots par connexions de sommets, élimine les paires éloignées par leurs boîtes englobantes puis recherche les intersections de triangles. La liste `contacts` signale les croisements possibles au-delà d’un millimètre. La liste `floating` signale les îlots sans chaîne de contact avec le point bas de l’assemblage parent. L’option `--scene` en fin de commande regroupe toute la scène et prend Z = 0 comme sol. Les pièces mécaniques, les ornements et les volumes entièrement emboîtés nécessitent une vérification manuelle. L’audit ne modifie aucun modèle.

## Usure des matériaux

Dans `light.js`, `weathered(THREE, {variant, age, wet, salt})` crée un matériau standard. Les variantes `steel`, `copper`, `wood`, `stone` et `paint` ont leurs propres teintes de surface, d’usure et de rugosité. Les intensités vont de 0 à 1. L’humidité assombrit les surfaces et réduit la rugosité. Le sel sec éclaircit les dépôts. L’âge détermine la perte d’éclat et de métal. Les modifications restent réversibles et ne nécessitent aucune recompilation.

```js
const wall = weathered(THREE, {variant: 'stone', age: .2})
wearMaterial(wall, {wet: rain, salt: .15})
```

Pour les pièces GLB, `stream.climate` applique les trois valeurs aux pièces résidentes et aux futurs chargements. Les pièces utilisent les couleurs de leurs atlas et la variante associée à leur identifiant. Le comparateur vérifie aussi que la patine modifie chaque pièce, puis que le retour à l’état sec et neuf restitue la capture d’origine.

## Copies locales et calcul en arrière-plan

`saveStore` de `storage.js` enregistre des données JSON dans IndexedDB, sous une clé composée du jeu et du nom de la copie. Le JSON est figé au moment de l’appel. Les opérations du même jeu sont ordonnées dans la page. Pour les données d’au moins 256 octets, la compression gzip est retenue si elle réduit la taille et si le navigateur prend en charge les deux flux de compression et de décompression. Une écriture n’est confirmée qu’après validation de la transaction. L’appelant garde sa sauvegarde habituelle si le navigateur refuse l’accès ou manque de place.

```js
const copies = saveStore('emergence')
const bytes = await copies.put('chronologie', world)
const state = await copies.get('chronologie') // undefined si absente
await copies.remove('chronologie')
```

`taskWorker` de `task.js` reçoit une URL de Worker module et une fonction de repli. Dans le module Worker, appeler `serveTask(simulate)` sur la même fonction pure. Les données doivent être compatibles avec `structuredClone`. Chaque résultat est associé à sa requête même si les réponses reviennent dans le désordre. Si le Worker ne peut pas démarrer, le calcul se fait sur une copie locale. Les erreurs de simulation remontent à l’appelant.

```js
const predictor = taskWorker(new URL('./simulation.js', import.meta.url), simulate)
const forecast = await predictor.run({world, steps: 20})
predictor.dispose()
```

## Tests

Les contrôles Blender utilisent le binaire `blender`. Les trois derniers nécessitent Playwright avec Chromium et le comparateur utilise aussi Pillow.

```sh
node tests/shared.test.mjs
node tests/shared_stream.test.mjs
node tests/shared_swell.test.mjs
python3 -B tests/shared_mesh.py
python3 -B tests/shared_glb.py
python3 -B tests/shared_audit.py
python3 -B tests/shared_runtime.py
python3 -B tests/shared_visual.py
python3 -B tests/shared_swell.py
```

Le comparateur rend les neuf pièces sur une grille fixe et contrôle chaque case séparément. Une différence RGB absolue moyenne supérieure à 3 sur 255 ou une case vide fait échouer le test. La capture actuelle est écrite dans `/tmp/lab-parts.png`. Après validation visuelle d’une évolution voulue, `--record` remplace la référence `tests/shared_parts.png`.

Les parcours Playwright dans `tests/archipel.py` et `tests/territoires.py` couvrent l’intégration des deux jeux dans Chromium.

## Ombres

`cascades(THREE, scene, sun)` équipe une scène orthographique avec un seul soleil directionnel. Appeler `prepare(group)` pour les matériaux standard puis `update(focus, centre, rayon, actif)` avant le rendu. Flottaison superpose une carte de proximité centrée sur la sélection et une carte couvrant la cité. Le mélange en bord de carte limite la démarcation. Si les ombres sont désactivées ou si la version de Three.js est incompatible, le moteur conserve son éclairage habituel.

## Captures des profils Max

Captures de Chromium. Les vues mobiles de Filon, Braise et Veille sont réduites à 660 pixels de large pour la consultation. Le menu de Flottaison et le panneau d’Émergence montrent le diagnostic en fonctionnement.

| Jeu | Téléphone simulé | Bureau |
| --- | --- | --- |
| Filon | [Vol](captures/filon-mobile.webp) | [Vol](captures/filon-bureau.webp) |
| Braise | [Vallée](captures/braise-mobile.webp) | [Vallée](captures/braise-bureau.webp) |
| Veille | [Foyer](captures/veille-mobile.webp) | [Foyer](captures/veille-bureau.webp) |
| Flottaison | [Menu](captures/flottaison-mobile.webp) | [Menu](captures/flottaison-bureau.webp) |
| Émergence | [Globe](captures/emergence-mobile.webp) | [Globe](captures/emergence-bureau.webp) |
