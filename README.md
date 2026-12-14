# Lab

[Accueil](index.html) · [Les Îles d’Ambre](labs/iles-ambre/index.html) · [Strates 3.0](labs/strates/index.html) · [Strates Worlds 4.3](labs/strates-worlds/index.html) · [Estran 2.16](labs/estran/index.html) · [Laboratoire 3.0](labs/estran/index.html#laboratoire) · [Clairière 4.0](labs/clairiere/index.html)

Ouvrir `index.html` dans un navigateur ou servir la racine du dépôt avec `python3 -m http.server 3000`. Aucun paquet à installer.

## Versions expérimentales Next

[Clairière Next](labs/clairiere-next/index.html) · [Estran Next](labs/estran-next/index.html)

Les deux jeux partagent les outils et le rendu Three.js des versions classiques avec des sauvegardes séparées. Ouvrir les pages en HTTPS ou sur localhost pour WebGPU. Le rendu WebGL reste disponible sans WebGPU. Les détails et les limites sont décrits dans les notes de [Clairière Next](labs/clairiere-next/README.md) et [Estran Next](labs/estran-next/README.md).

Depuis la racine, lancer `python tests/next.py` avec Chromium et Playwright pour vérifier le calcul WebGPU logiciel, le repli sur le processeur, les sauvegardes et la conservation des volumes.

## Ajouter une expérience

1. Créer `labs/mon-lab/index.html` avec ses fichiers locaux.
2. Dans le fichier `index.html` à la racine, dupliquer le lien `<a class="lab">` dans la grille.
3. Remplacer le titre, le chemin du lien et les images de couverture et d’icône. Pour une icône individuelle, garder uniquement `background-image` dans son style. Le premier jeu utilise une portion de sa planche de personnages.
4. Ajouter un lien de retour vers `../../index.html` dans la nouvelle expérience.

Les liens relatifs permettent de servir le site dans un sous-dossier, notamment avec GitHub Pages depuis la racine de `main`.

## Publication

Le [workflow GitHub Actions](https://github.com/jeremN/Lab/actions/workflows/pages.yml) publie [le Lab](https://jeremn.github.io/Lab/) sur GitHub Pages à chaque push sur `main`. Il peut aussi être lancé manuellement depuis Actions. Le site inclut `index.html`, `lab.css`, `lab.svg` et tout le dossier `labs/`.
