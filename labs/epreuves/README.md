# Épreuves 0.2 · Miniatures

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
