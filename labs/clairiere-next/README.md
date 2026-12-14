# Clairière Next 0.6 · Les rives du bourg

[Ouvrir le jeu](https://jeremn.github.io/Lab/labs/clairiere-next/) · [Clairière 4.0](../clairiere/) · [Lab](../../index.html)

Le premier lancement crée un village de huit maisons sur deux rives. Dans **Carnet**, saisis une graine de 0 à 999999 et choisis **Générer le village** ou **Au hasard**. Chaque maison reste modifiable dans **Ajuster**. Générer remplace la scène active. **Annuler** restaure la précédente. Les sauvegardes, modèles et villages de Next ont leur propre espace. Le format d’échange reste compatible avec la 4.0.

## La vue native dans le carnet

Choisis **Carnet → Vue WebGPU**. Glisse pour tourner et incliner la caméra. Pince, utilise la molette ou les boutons − et + pour zoomer. Ferme la vue pour reprendre la construction. Le village est figé au moment de l’ouverture. Cette vue expérimentale dessine le terrain et les groupes de géométries instanciées. Les animaux animés, les particules et certains détails du rendu WebGL sont absents. Les paramètres de mise au point et de flou du carnet sont repris à l’ouverture. Les appareils sans WebGPU conservent l’éditeur WebGL.

Le moteur natif charge les géométries une fois, produit une carte d’ombres, un reflet sur le plan de l’eau et une passe de couleur et profondeur. La dernière passe applique ombres de contact, lumière et profondeur de champ. Sur les adaptateurs logiciels, il transfère l’image calculée à un canevas 2D pour éviter les incompatibilités de présentation. La fermeture libère les ressources de la vue.

## Construire et éclairer

Sur les profils au-dessus d’Éco, les assises de pierre sont générées pièce par pièce. Utilise **Ajuster → Enduit → Pierre** pour étendre les rangs sur une façade. Les toitures proches se découpent en sous-tuiles aux intersections. Les colombages suivent les pans visibles. Les maisons rectilignes alignées comblent les petits espaces, jusqu’à 0,23 unité si le chevauchement latéral suffit. Ces ajustements restent réversibles.

Les brins d’herbe se courbent avec les rafales. Les ombres de contact s’appuient sur le relief et la végétation. Ultra et Cinématique augmentent la définition des reflets et ajoutent des échantillons de lumière volumétrique et de flou. **Diagnostic graphique** est disponible à côté du réglage du rendu.

Le module Rust calcule l’implantation, la largeur, la profondeur, la hauteur, la rotation, le toit et la courbure des maisons. JavaScript ajoute la rivière, les ponts, les chemins et les jardins. Le générateur JavaScript de secours reprend la même séquence de nombres.

Three.js dessine la scène en WebGL. WebGPU calcule sur une grille de 144 × 144 points une approximation de l’occlusion et de la lumière diffuse renvoyée par les maisons et les arbres. Le calcul reprend après une modification du village. Le carnet indique les technologies actives. Sans WebGPU, les ombres et l’éclairage WebGL restent disponibles. Ajouter `?gpu=0` à l’adresse force ce mode.

Le module compilé est fourni. Pour le reconstruire depuis ce dossier avec Rust 1.88.0, exécuter les commandes suivantes.

```sh
rustup target add wasm32-unknown-unknown
rustc --target wasm32-unknown-unknown -O -C strip=symbols --crate-type cdylib bourg.rs
```
