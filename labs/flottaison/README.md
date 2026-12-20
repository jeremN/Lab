# Flottaison 2.0 · Le dernier phare

[Campagne](index.html#campagne) · [Survie](index.html#survie) · [Bac à sable](index.html#libre) · [Le premier grain](grain.html)

## Réunir les cités

En campagne, touche le titre du chapitre pour lire l’objectif. La première relève peut alimenter le dessalement grâce au phare. Construis un quai supplémentaire pour alterner bois et métal pendant que le premier pêche. Chaque chapitre accompli donne trois points de savoir et huit de moral. Après la fusion, la partie continue.

- **Cité → Réseaux** détaille la production. Après le dessalement, les serres prélèvent de l’eau et les raffineries consomment du bois. Seuls les pontons raccordés au phare, hors incendie et sous huit dégâts produisent. **Habitants** affiche la couchette, le métier, les besoins et le repos de chaque personne.
- **Cap → Carte des courants** propose un parcours gratuit. Avec un propulseur, réserver un autre secteur adjacent coûte deux carburants à l’arrivée. En bac à sable, touche une case pour la rejoindre immédiatement. Le signal de rencontre reste disponible tant que tu es dans le secteur. Deux points de confiance et un emplacement libre permettent de fusionner avec la Vigie ou l’Union.
- Touche un ponton puis **Atelier** pour changer son orientation ou sa couleur. **Déplacer** conserve le stock et les améliorations. Préserve un chemin vers le phare pour les autres pontons.
- **Expédition** détache un ponton pour trois relèves. Pour envoyer un quartier entier, détache d’abord les amarres vers le phare. Les emplacements restent réservés. Une seule expédition peut partir à la fois. Tu peux rappeler le groupe depuis **Flotte** avant son retour, sans récolte.
- La glace aggrave les collisions. Les ouragans endommagent les coques et une raffinerie exposée peut prendre feu. Interviens depuis le registre avant que les flammes ne franchissent les passerelles.

Les sauvegardes 1.0 gardent leurs clés et sont enrichies au chargement. La campagne utilise un troisième emplacement. Le menu permet d’afficher le compteur de performances, également accessible par `?perf`. Les shaders, le réglage de la résolution et l’export Blender s’appuient sur les bibliothèques du Lab dans `labs/shared` et `models/shared`.

## Tenir le cap

La survie commence avec le phare, un quai et douze places supplémentaires dans les maisons. Le bouton Relève avance d’un quart. ▶ automatise les relèves toutes les huit secondes. L’ouverture d’un panneau, une décision et la mise en arrière-plan arrêtent cette lecture.

1. Dans **Bâtir**, choisis une installation puis un cercle vert. Les voisins sont reliés automatiquement. Jusqu’à 49 pontons occupent une grille de sept par sept. Construire un second quai permet de récupérer du bois sans interrompre la pêche.
2. **Flotte** affecte les navettes à la récupération, au sauvetage et à l’exploration. Les marins opèrent les quais reliés dans leur ordre de construction. Les chantiers utilisent les réserves connectées au phare. Une unité de métal pèse deux tonnes.
3. **Cité** affecte les équipes de six habitants, fixe la politique de bord et affiche la santé et les besoins en vivres. Les personnes malades ne travaillent plus. Si le moral tombe à zéro ou si tous les habitants sont malades, la partie se termine.
4. **Études** permet notamment de débloquer les turbines. Construis un propulseur puis règle la vitesse et la prochaine manœuvre dans **Cap**. Le courant traverse 36 secteurs de douze milles répartis entre six régions qui se succèdent indéfiniment. Le losange représente un obstacle. Les collisions sont calculées par couloir et par relève.
5. Les stocks en haut de la vue ouvrent le registre. Touche un bâtiment pour gérer les transferts, consolider les caissons, détacher ou rétablir les liaisons et démonter. Une rupture isole les stocks sans les détruire. Un charpentier peut réparer sans bois si le stock est inaccessible.

La gîte et le tangage suivent la surface animée. La tension de jeu est évaluée à chaque relève selon la charge, les dégâts et la tempête. Les silhouettes de navettes et de passants illustrent les affectations. Leurs déplacements ne commandent pas la durée des relèves.

Le menu permet de changer de mode et de reprendre une sauvegarde locale. Le bac à sable dispose de toutes les recherches, de constructions gratuites, du choix de région et de besoins vitaux suspendus. Aucun compte n’est nécessaire. Les trois parties sont enregistrées séparément dans le navigateur. Une carte plane de secours est prévue si WebGL est indisponible.

## Développement

Servir la racine du Lab en HTTP. Le jeu utilise Three.js fourni dans le Lab. Pour régénérer les modèles depuis la racine avec Blender 4.3 et vérifier les mécaniques, utiliser les commandes suivantes.

```sh
blender -b --factory-startup -P models/flottaison/shipyard.py -- /tmp/Flottaison.blend
node --test tests/flottaison.test.mjs tests/archipel.test.mjs tests/houle.test.mjs tests/shared.test.mjs labs/flottaison/flot.test.mjs
```

## Initiation · Le premier grain

La traversée dure dix relèves. À chaque départ, choisis le ponton de livraison et la ressource. La ligne de prévision indique la masse reçue et les trois marges après déchargement, dans l’ordre bâbord, phare, tribord. Chaque rotation consomme un vivre, sauf les repas assurés par la cantine. Les transferts et travaux sont gratuits en temps.

Un renfort coûte deux bois et un métal, pris dans le stock commun en priorité sur le ponton sélectionné. Il faut trois renforts pour gagner. Le bouton Équiper permet ensuite une installation définitive gratuite par ponton. Le caisson ajoute deux points de marge locale, la cantine économise un repas toutes les trois relèves et la grue collecte une unité de bois ou de métal supplémentaire. Une seule cantine dessert les trois quartiers.

La houle qui compte pour la survie est celle annoncée pour le départ. La marge peut donc devenir négative au début de la relève suivante. Transfère du stock avant de repartir. Les crêtes individuelles de la mer animée ne déclenchent pas de naufrage.

En 3D, toucher un ponton le sélectionne. Glisser pour tourner et incliner, pincer ou utiliser la molette pour zoomer sur la sélection. Le bouton ◎ rétablit la vue d’ensemble. En absence de WebGL, le rendu 2D conserve les commandes de gestion. Une partie reste en mémoire jusqu’au rechargement de la page.

Tests de logique et de houle avec `node flot.test.mjs`.
