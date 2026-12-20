# Bibliothèque commune du Lab · 2.0

Les jeux importent directement `lab.js`. Aucun paquet externe ni seconde instance de Three.js ne sont nécessaires.

- `adaptiveQuality(renderer, {small, targetFPS})` détermine un plafond de résolution et de détail. Après le rendu, si `frame(now)` renvoie vrai, appliquer `ratio` au moteur et redimensionner la vue. Passer zéro en deuxième argument de `frame` quand le rendu est volontairement ralenti. `?perf` affiche les mesures.
- `waterGLSL` fournit les fonctions de réflexion de Fresnel et d’écume. Les deux jeux utilisent la réflexion. Flottaison ajoute le champ des sillages et les facteurs de lumière de `weatherLight`. Émergence conserve son éclairage planétaire.
- `surface(THREE, type, options)` produit un matériau physique avec une texture procédurale pour les géométries possédant des UV. Les variantes disponibles sont `wood`, `steel`, `stone`, `copper` et `paint`.
- [Export Blender](../../models/shared/mesh_export.py) convertit les sommets, les indices des triangles et leurs rôles de matériau en catalogues JavaScript compacts. Les générateurs propres à chaque jeu choisissent les volumes et les couleurs.

## Profils et instanciation

`quality.mount(element)` ajoute le menu des profils et la case FPS. Le choix reste enregistré sur l’appareil quand le stockage est autorisé. Un paramètre d’URL permet de tester un profil au démarrage sans l’enregistrer. Les limites manuelles remplacent celles du mode automatique, avec adaptation active sous le plafond.

| Profil | URL | Niveau maximal | Densité maximale |
| --- | --- | --- | --- |
| Auto | `?quality=auto` | 0 à 2 | Selon l’appareil |
| Éco | `?quality=eco` | 0 | 0,8 |
| Mobile | `?quality=mobile` | 1 | 1,25 |
| Élevé | `?quality=high` | 2 | 1,75 |
| Ultra | `?quality=ultra` | 3 | 2,25 |

La densité dépend aussi de l’écran. Seul Ultra peut dépasser la densité native sur écran 1×, jusqu’à 1,25×. Sous 75 % de la cadence cible pendant une seconde, le niveau baisse. La remontée demande six fenêtres consécutives à 94 % ou plus. Les pauses de plus d’une demi-seconde sont exclues. Les paramètres fixés à la création de la scène, comme la taille des cartes d’ombres, prennent effet à la prochaine ouverture.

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

Le script écrit `ville-high.glb.gz` et `ville-low.glb.gz`. Décompresser avec gzip avant de charger le fichier GLB. Les deux versions gardent les pivots et la hiérarchie. La version allégée simplifie les maillages à partir de 96 faces avec un ratio cible de 45 %. Cet export de maquettes statiques est destiné aux scènes à palette. Il remplace les UV et les matériaux en mémoire par des projections par face et un atlas de couleur, rugosité et métal. Les graphes complexes, l’émission des fenêtres et les animations du jeu ne sont pas inclus. Le fichier Blender source reste intact. Les jeux chargent directement leurs catalogues JS, indépendamment de cet export.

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

Depuis la racine du Lab, les deux derniers contrôles nécessitent respectivement Blender et Playwright avec Chromium.

```sh
node tests/shared.test.mjs
python3 -B tests/shared_mesh.py
python3 -B tests/shared_glb.py
python3 -B tests/shared_runtime.py
```

Les parcours Playwright dans `tests/archipel.py` et `tests/territoires.py` couvrent l’intégration des deux jeux dans Chromium.

## Ombres

`cascades(THREE, scene, sun)` équipe une scène orthographique avec un seul soleil directionnel. Appeler `prepare(group)` pour les matériaux standard puis `update(focus, centre, rayon, actif)` avant le rendu. Flottaison superpose une carte de proximité centrée sur la sélection et une carte couvrant la cité. Le mélange en bord de carte limite la démarcation. Si les ombres sont désactivées ou si la version de Three.js est incompatible, le moteur conserve son éclairage habituel.
