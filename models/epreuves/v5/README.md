# Portraits 6.0

Avec Blender 4.3.2 et ImageMagick, depuis la racine du Lab :

```sh
cd labs/epreuves
bash ../../models/epreuves/v5/build.sh
```

Le script écrit les deux portraits comprimés, leurs textures, les patrons différentiels et les poses Appel, Garde, Horizon et Envol dans le dossier du studio. Les bustes et les corps articulés restent dans /tmp. Définir EPREUVES_OUT pour changer le répertoire de sortie des corps. Le fichier ambre.blend contient les textures peintes et la cage avant adaptation. Les corps de départ sont les scènes mica.blend et rune.blend du répertoire parent.

Le travail suit le [guide d’Azakhary](https://github.com/azakhary/honey-greenhouse/blob/main/docs/README.md). Les planches servent à relever les proportions et à comparer les résultats. Le modèle Honey n’est pas utilisé. Les volumes de profil sont interprétés.

* volume.py déforme les sections et conserve la correspondance des sommets entre les expressions. rune.py construit le second buste avec son béret et sa monture. ajuster.py et finition.py travaillent les mèches, le sourire et les verres.
* corps.py ajoute dix os de doigts au squelette et raccorde la tête et le col à deux repères distincts. Les bras, le dos et les mains sont évalués dans Blender. Les mouvements du vent et les retouches des plis dans le navigateur ne sont pas inclus dans le squelette.
* export.py regroupe les géométries par matière. Les positions et les écarts des clés faciales sont quantifiés séparément. Les données sont stockées en petit-boutiste dans une archive gzip par personnage. Le navigateur n’a besoin ni de Blender ni des fichiers sources.

Depuis la racine, servir le Lab sur le port 8732 et lancer `python3 tests/epreuves_volume.py` avec Chromium et Playwright. Le test du studio 3.5 cible désormais sa page d’archives.

Crédit des anciens éléments ajustés avec [Face Lab de toyxyz](https://github.com/toyxyz/Anime-Character-AI-Guide) sous [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Les surfaces et les couleurs ont été retravaillées pour Épreuves.

## Aquarelle 5.1

`meches.py` reprend les courbes dans Blender et détache des fils fins de chaque ruban. L’exporteur stocke les coordonnées de brossage dans les UV des cheveux. Pour comparer les versions, utiliser le même zoom et mettre le portrait en pause. Le grain et le tracé des contours sont appliqués par `lavis51.js` dans le studio, après le rendu des volumes.

Le patron des vêtements reste indexé sur les anneaux des corps 3.5. Le studio recalcule les plis avec la géométrie posée. Après une modification, exécuter `node tests/epreuves_plis.cjs` depuis la racine pour contrôler les quatorze silhouettes.
