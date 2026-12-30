# Tellure · évolution

Un bac à sable planétaire original pour navigateur WebGL 2. Le rendu utilise la copie de Three.js du Lab et le budget de résolution partagé. Aucune ressource externe à télécharger.

## Prise en main

- **Relief** — Tourner à un doigt, pincer pour zoomer. En mode Élever ou Creuser, glisser pour peindre et utiliser deux doigts pour naviguer. À la souris, zoomer à la molette. Le bouton ◎ ramène au globe.
- **Vie** — Arroser un versant, planter une forêt et choisir Suivre pour observer une coccinelle. Les coccinelles ont besoin de terres émergées tempérées. Quitter le suivi en glissant.
- **Géologie** — Passer en coupe, tourner la planète, déclencher un rift ou toucher le terrain avec les outils Volcan et Cratère. La coupe montre le noyau, le manteau et la croûte.
- **Orbites** — Système affiche les corps et une prévision des trajectoires des planètes. Ajouter des lunes ou des astres, activer les anneaux, lancer une météorite. Impact relance le temps si nécessaire.
- **Réglages** — Changer le climat, le rayon du pinceau, le niveau de la mer, les nuages, la rotation et le cycle lumineux. Choisir Naturel ou Gouache. Photo PNG exporte la vue sans interface.
- **Temps** — II suspend la simulation. Les vitesses ×1, ×10 et ×100 modifient l’horloge géologique. ka et Ma indiquent des milliers et millions d’années.

## Sauvegarde

Une copie locale tellure.v1 contient le relief, les champs de vie, le climat et les corps orbitaux. Elle est enregistrée périodiquement, en quittant la page ou sur demande. Le coffre de l’accueil permet d’en conserver une autre copie. Les préférences de présentation, la caméra, les trajectoires des insectes et les six états d’annulation restent propres à la session. Si la sauvegarde change dans un autre onglet, recharger la page pour reprendre la copie récente.

## Modèle

Le maillage contient 10 242 cellules reliées. Le climat dépend de la latitude, du relief, de la chaleur et du réglage global. Les précipitations et l’humidité sont des champs simplifiés. Le ruissellement suit le voisin le plus bas et déplace des sédiments. La mer est un niveau global. La végétation répond à l’humidité et à la température. Les nuages utilisent un bruit 3D échantillonné dans une couche sphérique.

Les forces gravitationnelles sont mutuelles avec intégration par petits pas. Les collisions additionnent les masses et combinent les vitesses. Tellure et son étoile restent présentes. Les éclats sont des particules de courte durée. La coupe et les plaques illustrent la géologie. Le cycle de lumière est indépendant de la position de l’étoile. Les échelles, la durée de l’érosion et les horloges sont artistiques. À vitesse élevée, les calculs climatiques sont regroupés et l’accélération orbitale est plafonnée.

Depuis la racine du dépôt, lancer `node tests/tellure.test.mjs`.

## Évolution

Les échanges océan, air et sol suivent les voisins du maillage. La pluie dépend de la saturation et du relief. Les troupeaux cherchent le meilleur pâturage, se reproduisent ou disparaissent. Les archives v1 sans humidité atmosphérique ou troupeaux restent lisibles.

Dans Géologie, +1 Ga extrapole seize déplacements de plaques et la luminosité stellaire. Orbites → Binaire remplace les orbites par un système à deux étoiles issu de la graine et de l’âge du monde. Annuler restaure les corps précédents. Les impacts excavent le relief et éjectent jusqu’à six fragments gravitationnels. La bande d’anneaux reste décorative. Ce modèle réduit ne simule ni la rupture volumétrique du globe ni une histoire astrophysique à haute précision.

## Fracture et observation

Géologie → Fracturer répartit les triangles du globe entre 22 volumes fermés autour du noyau. La gravité adoucie, les contacts de proximité et les 560 particules qui s’aplatissent en disque constituent une expérience temporaire. Réunir ou Annuler rétablit le monde intact. Les astres ne continuent pas leur course pendant cette expérience.

Orbites → Binaire génère un système à deux étoiles. Toucher un cercle numéroté pour lire la contribution de chaque étoile au flux reçu, en unités terrestres. Les seuils de 0,55 et 1,45 sont indicatifs. Une orbite tempérée ne garantit ni la présence d’eau ni la vie. Géologie → +1 Ga avance l’âge de la planète et fait évoluer l’éclat des deux étoiles sans simuler un milliard d’années d’orbites.
