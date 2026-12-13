# Lab

[Accueil](index.html) · [Les Îles d’Ambre](labs/iles-ambre/index.html) · [Strates 3.0](labs/strates/index.html) · [Strates Worlds 4.3](labs/strates-worlds/index.html) · [Estran 2.9.1](labs/estran/index.html) · [Laboratoire 3.0](labs/estran/index.html#laboratoire) · [Clairière 1.0.1](labs/clairiere/index.html)

Ouvrir `index.html` dans un navigateur ou servir la racine du dépôt avec `python3 -m http.server 3000`. Aucun paquet à installer.

## Ajouter une expérience

1. Créer `labs/mon-lab/index.html` avec ses fichiers locaux.
2. Dans le fichier `index.html` à la racine, dupliquer le lien `<a class="lab">` dans la grille.
3. Remplacer le titre, le chemin du lien et les images de couverture et d’icône. Pour une icône individuelle, garder uniquement `background-image` dans son style. Le premier jeu utilise une portion de sa planche de personnages.
4. Ajouter un lien de retour vers `../../index.html` dans la nouvelle expérience.

Les liens relatifs permettent de servir le site dans un sous-dossier, notamment avec GitHub Pages depuis la racine de `main`.

## Publication

Le [workflow GitHub Actions](https://github.com/jeremN/Lab/actions/workflows/pages.yml) publie [le Lab](https://jeremn.github.io/Lab/) sur GitHub Pages à chaque push sur `main`. Il peut aussi être lancé manuellement depuis Actions. Le site inclut `index.html`, `lab.css`, `lab.svg` et tout le dossier `labs/`.
