# Clairière 1.0.1 · Le val aux hirondelles

[Ouvrir Clairière](https://jeremn.github.io/Lab/labs/clairiere/) · [Retour au Lab](../../index.html)

Un village miniature à façonner librement. Le hameau de départ est entièrement modifiable. Ouvre le carnet pour retrouver la scène d’origine, partir d’une prairie vide ou télécharger une photo PNG.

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

Une seule carte est conservée dans le stockage local du navigateur sous la clé `clairiere-v1`. Une nouvelle carte remplace la précédente. Le fichier photo ne contient pas la sauvegarde du village.

## Rendu 1.0.1

Les tuiles, pierres, feuillages et touffes d’herbe sont générés localement. Les ombres au sol, les reflets sur l’eau et la lumière des fenêtres suivent la scène. Les villages déjà enregistrés utilisent automatiquement ce rendu.

Dans **Carnet → Rendu**, choisis **Détaillé** pour profiter aussi des ombres de contact calculées en profondeur et du flou des plans éloignés sur WebGL 2. Le mode **Économe** conserve les détails de construction et réduit la densité du feuillage. **Auto** utilise ce mode sur petit écran ou lorsque le navigateur indique des ressources limitées.
