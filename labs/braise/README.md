# Braise 2.0 · L’atelier des écluses

[Scène de référence sous Blender](atelier.webp) · [Jouer](index.html)

Sélectionne un blindé puis touche **2×** pour examiner sa peinture et son mécanisme autour de sa position actuelle. **1×** rend la vue d’ensemble. En pause, choisis **Pause tactique** pour garder les commandes et arrêter le temps. Touche ▶ pour relancer la bataille.

Le menu de pause propose trois missions sur le même plateau. Les deux écluses conservent les règles de la version 1.0. Dans Le blocus, garde les deux ponts sans interruption pendant 20 secondes. Dans Convoi de nuit, résiste 120 secondes à des renforts plus fréquents. Détruire la citadelle rouge fonctionne aussi pour ces deux missions. La sauvegarde reste commune aux trois missions. Changer de mission remplace la bataille en cours après confirmation.

Le terrain, les bosquets et la résine sont précalculés sous Cycles. Les sept assemblages mobiles et bâtiments utilisent les maillages Blender dans une scène Three.js orthographique. Le relief des figurines est projeté au-dessus du plan tactique. La peinture, les reflets et les ombres de contact sont simulés en jeu. Le mode Éco ou une indisponibilité de WebGL réutilisent les figurines précalculées de la version 1.0.

Depuis la racine du dépôt avec Blender 4.3, ces commandes régénèrent respectivement la scène de référence et le fichier .blend dans le dossier parent du dépôt, le terrain et les maillages.

```sh
blender -b -t 4 -P tools/atelier.py -- atelier
PLATE=1 blender -b -t 4 -P tools/atelier.py -- atelier
KIT=1 blender -b -t 4 -P tools/atelier.py -- atelier
```

# Braise 1.0

Le champ de bataille repose sur un socle en coupe avec des berges en relief et des ponts à treillis. Le plateau est incliné en paysage et vu de dessus en portrait. Ouvre la pause pour changer de vue. Le jeu mémorise ce choix et corrige la visée tactile selon la perspective.

[Mobile](apercu-1.0.webp) · [Bureau](bureau-1.0.webp)

# Braise 0.9

Les deux camps disposent de bâtiments et de véhicules modélisés dans Blender. Les blindés, les dirigeables et les tourelles utilisent seize vues par camp. La visée reste continue entre les vues. Les arbres utilisent cinq silhouettes.

Les vues sont précalculées avec Cycles. Le dessin Canvas prend le relais pendant le chargement ou en cas d’échec. Pour régénérer la [planche](miniatures.webp) depuis la racine avec Blender 4.3, lance `blender -b -t 4 -P tools/miniatures.py -- braise`.

[Mobile en Max](apercu-0.9.webp) · [Bureau en Max](bureau-0.9.webp)

# Braise 0.8

Repère la fonderie à ses verrières, les extracteurs à leur volant et les bastions à leurs canons doubles. Les dirigeables ont des empennages aux couleurs de leur camp. Les impacts projettent des étincelles suivies de fumée.

[Mobile en Max](apercu-0.8.webp) · [Bureau en Max](bureau-0.8.webp)

# Braise 0.7

Les fonderies ont des toitures en dents de scie et des fours incandescents. Les écluses tournent au fil du courant et les deux rives se couvrent de bosquets. Le terrain est mis en cache et recalculé au changement d’orientation ou de qualité.

[Mobile en Max](apercu-0.7.webp) · [Bureau en Max](bureau-0.7.webp)

# Braise 0.6

Sélectionne des blindés puis touche la roue près du pont. Quatre secondes de présence sans blindé ennemi suffisent à prendre l’écluse. Elle rapporte un engrenage par seconde même si tu repars. La présence des deux camps bloque la capture et le revenu. Si un ennemi commence à reprendre le pont, le revenu reste suspendu. Les aéronefs ne peuvent pas capturer une écluse.

[Aperçu mobile](apercu-0.6.webp) · [Aperçu bureau](bureau-0.6.webp)

# Braise 0.5

Glisse un cadre autour des blindés et aéronefs alliés, puis relâche pour les sélectionner. Touche ensuite un point de destination ou un ennemi. Un cadre vide conserve la sélection. Les bâtiments et les troupes adverses restent exclus.

[Aperçu mobile](apercu-0.5.webp) · [Aperçu bureau](bureau-0.5.webp)

# Braise 0.4

Touche la citadelle turquoise puis la carte pour fixer le ralliement des prochains renforts. Touche la citadelle deux fois pour retirer le drapeau. Les blindés affichent le trajet par les ponts. Les anneaux turquoise signalent les filons exploitables et les points turquoise indiquent où construire un bastion.

[Aperçu mobile](apercu-0.4.webp)

# Braise 0.3

Les cercles indiquent la portée des troupes sélectionnées. Un panache de fumée signale une unité sous 55 % de résistance.

# Braise 0.2 · Feu concentré

Touche un ennemi pour le désigner à la sélection. Tes troupes le poursuivent jusqu’à portée de tir. **Tenir** annule cette priorité.

# Braise 0.1 · Les deux écluses

Une escarmouche steampunk en temps réel contre l’ordinateur. La Compagnie turquoise et la Ligue rouge se disputent les ateliers d’une vallée coupée par deux écluses. Détruis la citadelle adverse avant la chute de la tienne.

- Sélectionne une unité ou toute l’escadre puis touche le terrain. Les unités tirent automatiquement. Tenir annule la marche.
- Les blindés passent par les ponts. Les aéronefs franchissent le fleuve et peuvent attaquer l’économie adverse.
- Installe un extracteur sur le gisement doré de ta rive pour financer les renforts. Les bastions défendent les passages. La construction nécessite une unité amie à proximité.
- La vapeur se recharge. À partir de 50 %, une surpression double la cadence de tir pendant sept secondes.
- En portrait, ta base est en bas. En paysage, elle est à gauche. La pause ouvre le guide et la commande de redémarrage. La bataille est enregistrée dans ce navigateur.

Les graphismes et le moteur sont propres au Lab. La [séquence d’Aaron Layton](https://x.com/AaronLayton/status/2134726448825184403) donne un exemple de lisibilité des combats au-dessus d’une rivière. Cette première carte propose deux itinéraires et une réserve de vapeur commune. Aucun fichier de Command & Conquer n’est requis.
