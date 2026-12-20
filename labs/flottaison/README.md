# Flottaison 1.0 · La cité à la dérive

[Survie](index.html) · [Bac à sable](index.html#libre) · [Le premier grain](grain.html)

## Tenir le cap

La survie commence avec le phare, un quai et douze places supplémentaires dans les maisons. Le bouton Relève avance d’un quart. ▶ automatise les relèves toutes les huit secondes. L’ouverture d’un panneau, une décision et la mise en arrière-plan arrêtent cette lecture.

1. Dans **Bâtir**, choisis une installation puis un cercle vert. Les voisins sont reliés automatiquement. Jusqu’à 49 pontons occupent une grille de sept par sept. Construire un second quai permet de récupérer du bois sans interrompre la pêche.
2. **Flotte** affecte les navettes à la récupération, au sauvetage et à l’exploration. Les marins opèrent les quais reliés dans leur ordre de construction. Les chantiers utilisent les réserves connectées au phare. Une unité de métal pèse deux tonnes.
3. **Cité** affecte les équipes de six habitants, fixe la politique de bord et affiche la santé et les besoins en vivres. Les personnes malades ne travaillent plus. Si le moral tombe à zéro ou si tous les habitants sont malades, la partie se termine.
4. **Études** permet notamment de débloquer les turbines. Construis un propulseur puis règle la vitesse et la prochaine manœuvre dans **Cap**. Le courant traverse six régions de douze milles qui se succèdent indéfiniment. Le losange représente un obstacle. Les collisions sont calculées par couloir et par relève.
5. Les stocks en haut de la vue ouvrent le registre. Touche un bâtiment pour gérer les transferts, consolider les caissons, détacher ou rétablir les liaisons et démonter. Une rupture isole les stocks sans les détruire. Un charpentier peut réparer sans bois si le stock est inaccessible.

La gîte et le tangage suivent la surface animée. La tension de jeu est évaluée à chaque relève selon la charge, les dégâts et la tempête. Les silhouettes de navettes et de passants illustrent les affectations. Leurs déplacements ne commandent pas la durée des relèves.

Le menu permet de changer de mode et de reprendre une sauvegarde locale. Le bac à sable dispose de toutes les recherches, de constructions gratuites, du choix de région et de besoins vitaux suspendus. Aucun compte n’est nécessaire. Les deux parties sont enregistrées séparément dans le navigateur. Une carte plane de secours est prévue si WebGL est indisponible.

## Développement

Servir la racine du Lab en HTTP. Le jeu utilise Three.js fourni dans le Lab. Pour régénérer les modèles depuis la racine avec Blender 4.3 et vérifier les mécaniques, utiliser les commandes suivantes.

```sh
blender -b --factory-startup -P models/flottaison/shipyard.py -- /tmp/Flottaison.blend
node --test tests/flottaison.test.mjs labs/flottaison/flot.test.mjs
```

## Initiation · Le premier grain

La traversée dure dix relèves. À chaque départ, choisis le ponton de livraison et la ressource. La ligne de prévision indique la masse reçue et les trois marges après déchargement, dans l’ordre bâbord, phare, tribord. Chaque rotation consomme un vivre, sauf les repas assurés par la cantine. Les transferts et travaux sont gratuits en temps.

Un renfort coûte deux bois et un métal, pris dans le stock commun en priorité sur le ponton sélectionné. Il faut trois renforts pour gagner. Le bouton Équiper permet ensuite une installation définitive gratuite par ponton. Le caisson ajoute deux points de marge locale, la cantine économise un repas toutes les trois relèves et la grue collecte une unité de bois ou de métal supplémentaire. Une seule cantine dessert les trois quartiers.

La houle qui compte pour la survie est celle annoncée pour le départ. La marge peut donc devenir négative au début de la relève suivante. Transfère du stock avant de repartir. Les crêtes individuelles de la mer animée ne déclenchent pas de naufrage.

En 3D, toucher un ponton le sélectionne. Glisser pour tourner et incliner, pincer ou utiliser la molette pour zoomer sur la sélection. Le bouton ◎ rétablit la vue d’ensemble. En absence de WebGL, le rendu 2D conserve les commandes de gestion. Une partie reste en mémoire jusqu’au rechargement de la page.

Tests de logique et de houle avec `node flot.test.mjs`.
