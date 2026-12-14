# Clairière Next · Les rives du bourg

[Ouvrir le jeu](https://jeremn.github.io/Lab/labs/clairiere-next/) · [Clairière 4.0](../clairiere/) · [Lab](../../index.html)

Le premier lancement crée un village de huit maisons sur deux rives. Dans **Carnet**, saisis une graine de 0 à 999999 et choisis **Générer le village** ou **Au hasard**. Chaque maison reste modifiable dans **Ajuster**. Générer remplace la scène active. **Annuler** restaure la précédente. Les sauvegardes, modèles et villages de Next ont leur propre espace. Le format d’échange reste compatible avec la 4.0.

Le module Rust calcule l’implantation, la largeur, la profondeur, la hauteur, la rotation, le toit et la courbure des maisons. JavaScript ajoute la rivière, les ponts, les chemins et les jardins. Le générateur JavaScript de secours reprend la même séquence de nombres.

Three.js dessine la scène en WebGL. WebGPU calcule sur une grille de 144 × 144 points une approximation de l’occlusion et de la lumière diffuse renvoyée par les maisons et les arbres. Le calcul reprend après une modification du village. Le carnet indique les technologies actives. Sans WebGPU, les ombres et l’éclairage WebGL restent disponibles. Ajouter `?gpu=0` à l’adresse force ce mode.

Le module compilé est fourni. Pour le reconstruire depuis ce dossier avec Rust 1.88.0, exécuter les commandes suivantes.

```sh
rustup target add wasm32-unknown-unknown
rustc --target wasm32-unknown-unknown -O -C strip=symbols --crate-type cdylib bourg.rs
```
