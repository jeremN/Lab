# Alcôve 0.4 · Les Quais de nuit

Sur [les Quais](visite.html#quais), toucher le soleil pour allumer les lanternes et les reflets. Les halos et les traits sur la mer sont regroupés en deux appels de rendu. [Capture nocturne](quais-nuit.webp).

L’arrivée devant une façade ouvre une miniature. Glisser, pincer, passer du jour à la nuit, puis choisir **Entrer** pour lancer le projet ou **Sortir** pour retrouver la promenade. Échap revient aussi au quartier. Les six destinations déclinent les deux décors Blender d’Épreuves avec des palettes et des montages différents. Le quartier classique en 2D reste accessible.

[Visite 3D](visite.html) · [Les Quais](visite.html#quais) · [Jardin classique](index.html)

Toucher le sol pour marcher sur l’allée, glisser pour tourner, pincer ou utiliser la molette pour zoomer. Toucher une façade ou son nom, puis **Entrer**. Le bouton **Quais** mène à Havres, Flottaison et Émergence. Le parapluie active la pluie. Les deux quartiers mémorisent la caméra, la position et la lumière dans l’onglet. La version classique reste accessible par **2D** et sert de repli sans WebGL.

Les maillages répétés du décor sont instanciés à partir des [sources Blender](../../models/alcove). Pour les réexporter depuis la racine du dépôt, lancer les commandes suivantes.

```sh
blender -b models/alcove/Quartier.blend -P models/alcove/visite.py
blender -b -P models/alcove/quais.py
```

## Alcôve 0.1 · Le jardin du Lab

[Se promener](index.html) · [Accueil classique](../../index.html) · [Scène Blender](../../models/alcove/Quartier.blend)

Le château de sable mène à Estran, la chaumière à Clairière et l’observatoire à Sillage. Glisser sur le jardin pour marcher, ou utiliser les flèches, ZQSD ou WASD. Un appui sur un bâtiment ou son nom lance la promenade guidée. À la porte, choisir **Entrer** ou toucher de nouveau la destination. Les trois liens restent utilisables sans script.

Le bouton en haut à droite alterne entre jour et nuit. La position et la lumière sont mémorisées dans cet onglet pour le retour depuis un jeu. L’accueil classique reste accessible par **Lab**.

## Fabrication

La scène orthographique est modélisée dans Blender 4.3 et rendue deux fois avec Cycles. Le décor est précalculé, la caméra se déplace dans le cadre et le navigateur anime le personnage et les effets sur un canevas. La perspective est fixe. Le fichier Blender contient la scène de jour. Le script ajoute l’éclairage nocturne lors du second rendu.

Depuis la racine du dépôt, avec Blender, ImageMagick, Chromium et Playwright Python installés, lancer les commandes suivantes.

```sh
blender -b -t 4 --python-exit-code 1 -P models/alcove/quartier.py -- 2880 14
blender -b -t 4 --python-exit-code 1 -P models/alcove/quartier.py -- night 2400 10
blender -b -t 4 --python-exit-code 1 -P models/alcove/finition.py
convert labs/alcove/jardin.webp -resize 800 -quality 86 labs/alcove/quartier.webp
python tests/alcove.py
```
