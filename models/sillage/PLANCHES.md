# Planches de conception et de contrôle

Avant la modélisation, préparer une planche par variante. Garder la même coque, la même posture des éléments mobiles et les mêmes repères de pont dans les six dessins.

- Dessus, profil bâbord et dessous, proue vers la gauche. Aligner les extrémités, le centre des batteries et les cloisons principales sur les mêmes verticales.
- Face et arrière, pont vers le haut. Reporter les largeurs depuis la vue de dessus et les hauteurs depuis le profil. Vérifier les évidements, la position des rétrofusées et l’espace libre autour des tuyères.
- Utiliser une projection orthographique et une échelle commune pour ces cinq vues. Indiquer la longueur hors tout et une barre d’échelle.
- Réserver la perspective au trois-quarts. Montrer les cassures de pente, les recouvrements du blindage et les volumes en retrait. Ajouter le côté tribord si la coque est asymétrique.

Quand seule une perspective est disponible, les faces cachées restent des hypothèses. Les documenter avant de détailler les surfaces.

## Contrôle du maillage dans le moteur

Depuis la racine du dépôt, avec Blender, Chromium et le module Python Playwright installés, exécuter les commandes suivantes.

```sh
blender -b -t 3 --python-exit-code 1 -P models/sillage/series.py
python tests/patina.py
python models/sillage/planches.py
```

On peut limiter la dernière commande à une ou plusieurs coques en ajoutant leurs identifiants, par exemple `salve ecarlate-b`. Les fichiers WebP de `labs/sillage/planches/` montrent les maillages exportés et leurs matériaux dans le moteur du hangar. Ils permettent de vérifier les différences avec les dessins de départ. Le hangar charge une planche uniquement à l’ouverture du lien.
