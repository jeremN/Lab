# Rempart

Ouvrir **Rempart.blend** avec Blender 4.3. Les objets sont orientés suivant X vers la proue et Z vers le pont. Le modèle contient la structure fixe et les douze panneaux. Sillage ajoute les moteurs, les radiateurs mobiles et les éléments propres au chantier. Les indices de matériau correspondent à la palette de `labs/sillage/rempart.js`.

Après modification du fichier Blender, exécuter depuis la racine du dépôt

```sh
blender -b models/sillage/Rempart.blend --python-exit-code 1 -P models/sillage/export.py
node --test tests/keels.test.mjs
python tests/gallery.py
```

Conserver sur les panneaux la propriété entière `armor` signée de 1 à 6 de chaque côté, de la poupe à la proue. Le moteur détache les triangles correspondants lors des impacts. Les pièces fixes portent la valeur zéro. Chaque objet exporté doit rester sous 65 536 sommets et 65 536 triangles, dans l’intervalle de coordonnées ±2,047.

Le script `rempart.py` reconstruit le modèle d’origine et réécrit **Rempart.blend**. Pour conserver des retouches manuelles, utiliser uniquement `export.py`.
