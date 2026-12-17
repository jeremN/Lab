# Rempart et Zénith

Ouvrir **Rempart.blend** ou **Zenith.blend** avec Blender 4.3. Les objets sont orientés suivant X vers la proue et Z vers le pont. Le modèle contient la structure fixe et les douze panneaux. Sillage ajoute les moteurs, les radiateurs mobiles et les éléments propres au chantier. Les indices de matériau correspondent à la palette de `labs/sillage/capital.js`.

Après modification du fichier Blender, exécuter depuis la racine du dépôt

```sh
blender -b models/sillage/Rempart.blend --python-exit-code 1 -P models/sillage/export.py
blender -b models/sillage/Zenith.blend --python-exit-code 1 -P models/sillage/export.py
node --test tests/keels.test.mjs
python tests/gallery.py
```

Conserver sur les panneaux la propriété entière `armor` signée de 1 à 6 de chaque côté, de la poupe à la proue. Le moteur détache les triangles correspondants lors des impacts. Les pièces fixes portent la valeur zéro. Chaque objet exporté doit rester sous 65 536 sommets et 65 536 triangles, dans l’intervalle de coordonnées ±2,047.

Les scripts `rempart.py` et `zenith.py` reconstruisent les modèles d’origine et réécrivent chacun leur fichier Blender. Pour conserver des retouches manuelles, utiliser uniquement `export.py`.

## Technique de modélisation

Dans **Zenith.blend**, la collection **Découpes** permet de modifier le rayon des angles intérieurs et la profondeur des logements. Les gabarits restent exclus de l’export. Le biseau de finition intervient après la soustraction booléenne sur les casemates et les mantelets. Les [démonstrations de découpe de Hard Ops](https://hardops-manual.readthedocs.io/en/latest/tips_boolean_exp/) et [l’exemple de chanfrein autour d’une ouverture](https://hardops-manual.readthedocs.io/en/latest/workflows/) ont guidé cette passe. Les scripts utilisent les modificateurs natifs de Blender.
