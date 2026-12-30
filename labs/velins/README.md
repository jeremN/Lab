# Vélins 1.0

Un album en six gestes. Faites glisser le doigt ou la souris puis relâchez pour laisser la matière reprendre sa place. Maintenir Espace permet de découvrir un tableau sans tracer le geste. Les flèches changent de page. Le son est facultatif et s'arrête en quittant la page. Une découverte ouvre un lien vers une autre expérience du Lab.

| Page | Geste | Découverte |
|---|---|---|
| 1 | Tirer la mer | Une chaussée mène au phare et la barque s'échoue |
| 2 | Écarter les glycines | La porte tourne vers un érable |
| 3 | Chasser la brume | Un moulin domine les terrasses |
| 4 | Balayer les feuilles | Une cane et trois petits traversent l'étang |
| 5 | Repousser la neige | Un train passe au pied du chalet |
| 6 | Ouvrir les rangs de lavande | Un lapin se redresse |

[Comparer les six tableaux au repos et après le geste](gestes.webp) · Captures WebGL dans Chromium.

## Technique et crédits

Inspiré des [animations d'offxaii](https://x.com/offxaii/status/2137580596386013575) et de la [démo Painted World](https://leojhonson.github.io/painted-world/). Les modules de rendu, géométrie, construction, végétation et synthèse sonore dans `engine/` proviennent de [Painted World](https://github.com/leojhonson/painted-world/tree/e3b57cb69f67f17dd0399fb7c00f74bb505c9635/engine), sous [licence MIT](engine/LICENSE). Le [skill de l'auteur](https://github.com/leojhonson/painted-world/blob/main/SKILL.md) détaille les touches orientées dans l'espace, les ombres et le retour au repos.

Les six compositions sont générées dans `paysage.js`. Les déformations par matériau se trouvent dans `gestes.js` et les entrées, la qualité adaptative et les liens dans `album.js`. Les mouvements sont stylisés. La marée déplace une surface et les feuilles suivent des trajectoires procédurales. Aucune simulation hydrodynamique ni vidéo de fond. WebGL 2 requis.

Depuis la racine, lancer `python3 -m http.server 8732` et ouvrir `/labs/velins/`. Test de navigation et de manipulation avec Chromium et Playwright via `python3 tests/velins.py`.
