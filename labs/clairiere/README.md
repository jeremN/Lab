# Clairière 1.5 · Le val aux hirondelles

[Ouvrir Clairière](https://jeremn.github.io/Lab/labs/clairiere/) · [Retour au Lab](../../index.html)

Un village miniature à façonner librement. Le hameau de départ est entièrement modifiable. Ouvre le carnet pour retrouver la scène d’origine, partir d’une prairie vide ou télécharger une photo PNG.

## Visiter les Deux Moulins

Dans le **Carnet**, commence par **Mes villages → Conserver** pour garder une copie du village courant. Choisis ensuite **Visiter le hameau des Deux Moulins**. La visite remplace la carte active et peut être annulée pendant la session. Les deux moulins sont animés et tous les éléments peuvent être modifiés.

## Nouveautés de la version 1.5

- **Bâtir** propose une maison simple, des plans en L, en U ou avec cour, trois formes de tour et quatre palettes régionales. Les ailes d’un plan forment un seul bâtiment. La fusion automatique concerne les maisons simples compatibles, pas les intersections arbitraires de toitures.
- **Ajuster → Forme** affiche des poignées pour la largeur, la profondeur, la pente du toit et la hauteur. Sur une maison, règle la patine et les pilotis ou ajoute un balcon, un encorbellement ou un parement de bois. Les ouvertures se placent dans les travées avant et arrière du corps principal. Un chemin arrivant sur une de ces façades génère une porte à proximité. Les modifications manuelles ont priorité.
- **Tracer** ajoute les pavés et les escaliers droits. Glisse du pied vers le palier. Le menu Ajuster règle l’élévation du palier, la largeur, les rampes et le bois. Un escalier reste indépendant des bâtiments voisins.
- **Jardin** permet de choisir des fleurs et de repasser sur la même variété pour l’étoffer. On y trouve aussi les haies, les buissons, le blé, le potager, les herbes hautes et les objets du hameau. Ajuster permet de déplacer ou d’orienter les objets.
- **Carnet → Réglages photo** propose quatre cadrages, trois traitements colorés et le réglage du flou en rendu détaillé. Les cadrages recadrent la vue courante.
- **Sons du vallon** active une ambiance stéréo synthétisée localement. Le son s’arrête quand la page est masquée. Les oiseaux se taisent le soir.
- La brume du matin, les ombres de nuages, les matériaux assombris sous la pluie, le pollen et les lucioles accompagnent les saisons. Les rais de lumière utilisent le rendu détaillé.

## Premiers gestes

- **Vue** — glisse pour tourner, pince pour zoomer et décale la scène avec deux doigts. Sur ordinateur, utilise la molette et le clic droit. Le viseur recentre la caméra.
- **Bâtir** — touche le sol ou étire une emprise. Deux maisons droites de même couverture posées côte à côte fusionnent si leurs bords sont proches et leurs centres alignés en profondeur. Les toits obliques ou superposés restent indépendants.
- **Mur** — tire un segment droit ou dessine à main levée. Le même outil permet de tracer une clôture.
- **Tracer** — fais traverser un rempart par un chemin pour ouvrir une voûte. La traversée d’un étang devient une passerelle. Les promeneurs suivent les chemins assez longs.
- **Jardin** — plante des arbres et des fleurs, ajoute des rochers ou place des moutons au sec.
- **Relief** — élève, creuse ou aplanis le terrain. Le pinceau Étang abaisse le fond sous un niveau d’eau commun et permet de dessiner un ruisseau. L’eau est décorative.
- **Ajuster** — en mode Forme, déplace une maison par le toit, étire ses façades ou sélectionne un élément pour le régler. Pour changer une ouverture, sélectionne Fenêtre, Porte ou Mur plein et touche une travée de la façade avant ou arrière. Pour déplacer la cheminée, sélectionne Cheminée et touche un côté du toit.
- **Effacer** — touche un élément pour le retirer. Les flèches permettent d’annuler ou de rétablir les gestes, y compris un changement de carte, pendant la session.

Le soleil ouvre les réglages de saison, paysage, lumière et météo. Le carnet propose trois niveaux de rendu. Le mode économe réduit la densité de végétation et la résolution et désactive les ombres projetées.

## Installation

Ouvrir le fichier index.html ou servir la racine du Lab avec `python3 -m http.server 3000`. Aucun paquet à installer. Le rendu WebGL s’appuie sur la copie locale de Three.js sous [licence MIT](LICENSE-three.txt). Les modèles, textures de terrain et icônes sont produits par le code de Clairière.

La carte active est enregistrée automatiquement sous la clé `clairiere-v1`. Les copies nommées sont conservées séparément dans IndexedDB sur cet appareil et ce navigateur. Effacer les données du site supprime les sauvegardes. Le fichier photo ne contient pas la sauvegarde du village.

## Rendu 1.0.1

Les tuiles, pierres, feuillages et touffes d’herbe sont générés localement. Les ombres au sol, les reflets sur l’eau et la lumière des fenêtres suivent la scène. Les villages déjà enregistrés utilisent automatiquement ce rendu.

Dans **Carnet → Rendu**, choisis **Détaillé** pour profiter aussi des ombres de contact calculées en profondeur et du flou des plans éloignés sur WebGL 2. Le mode **Économe** conserve les détails de construction et réduit la densité du feuillage. **Auto** utilise ce mode sur petit écran ou lorsque le navigateur indique des ressources limitées.
