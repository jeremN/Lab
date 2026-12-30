# Ajustement des visages · Épreuves 3.5

Les observations sont exprimées en pixels dans un recadrage de 200 × 174 pixels agrandi deux fois, commençant en (530, 470) sur chaque planche de 1536 × 1024. Les points sont des estimations manuelles corrigées pour la légère inclinaison des têtes. Sous la frange et les lunettes, les contours sont interprétés. Face Lab estime le profil à partir de la face.

## Reproduire les deux ajustements

Depuis la racine du Lab, avec Node 24 et Blender 4.3, utiliser un dossier de travail distinct pour le moteur.

```sh
git clone https://github.com/toyxyz/Anime-Character-AI-Guide.git /tmp/epreuves-toyxyz
git -C /tmp/epreuves-toyxyz checkout 22ed72c23f65a1c6ffe12110f6e3625a2ecdfd8e
node models/epreuves/face-lab/sample.cjs /tmp/epreuves-toyxyz
blender -b -t 4 --python-exit-code 1 -P models/epreuves/etude.py -- mica
blender -b -t 4 --python-exit-code 1 -P models/epreuves/etude.py -- rune
```

Le script écrit les deux solutions face-lab/v1 dans labs/epreuves. Il affiche les dossiers temporaires contenant les rapports et les modèles intermédiaires. Les fichiers f32 contiennent 145 rangées de 41 couples x,z sur un demi-visage, en flottants 32 bits petit-boutistes. Ils permettent de relancer Blender sans accès réseau.

Le script Blender rééchantillonne la surface de Face Lab et la raccorde à la calotte d’Épreuves. Il adapte la projection du nez et du menton et conserve une surface fermée pour les paupières peintes. Les oreilles, coiffures, accessoires et costumes sont construits séparément. Le JSON contient les réglages de départ de Face Lab. Les retouches Blender et les expressions peintes sont propres au studio.

Face Lab et données de base de [toyxyz](https://github.com/toyxyz/Anime-Character-AI-Guide) sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Le moteur externe reste sous licence MIT.
