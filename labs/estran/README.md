# Estran 1.1 · Atelier de sable

[Ouvrir Estran](https://jeremn.github.io/Lab/labs/estran/) · [Retour au Lab](../../index.html)

Un îlot en 3D à modeler librement. Le menu en haut à droite permet de commencer sur une plage vierge ou de retrouver le château de départ.

- Glisser sur le sable pour ajouter de la matière, creuser ou lisser. La taille règle le rayon du pinceau et l’échelle des constructions.
- Poser une tour, une arche, un escalier ou un fanion sur le sable émergé. Toucher une tour avec le fanion pour la pavoiser ou changer sa couleur.
- Tracer un mur en glissant entre deux points. Utiliser Tourner ou la touche R pour orienter une pièce.
- Retirer une construction en la touchant avec l’outil Retirer. Annuler et rétablir avec les flèches ou Ctrl/Cmd Z et Maj Ctrl/Cmd Z.
- Pour tourner autour de l’île, utiliser Caméra, le bouton droit ou deux doigts. Pour zoomer, pincer ou utiliser la molette.

## Marées, chenaux et érosion

Le bouton sous la barre de commandes indique la marée. Choisir un cycle de 90 secondes, une montée vers la pleine mer, une descente vers la basse mer ou un niveau fixe. Fixer le niveau laisse les courants se stabiliser. L’érosion est désactivable séparément.

Creuser un bassin dans les terres le laisse sec, même sous le niveau de la mer. Ouvrir un chenal suffisamment profond depuis le rivage laisse l’eau avancer vers le bassin. Au reflux, l’eau peut rester piégée derrière un seuil. L’outil Ajouter permet de dresser une digue. Les bâtiments sont décoratifs et ne bloquent pas le courant.

La simulation transporte de l’eau entre les cases voisines d’une grille de 161 × 161 points. Le sable humide sèche progressivement. Les courants déplacent un peu de sable des berges vers les cases immergées. Le modèle ne simule ni infiltration ni effondrement des constructions. Le sable ajouté dans l’eau remplace une partie de celle-ci.

Le navigateur conserve la plage, la marée et l’eau des bassins si le stockage local est disponible. Les anciennes plages sont reprises en remplissant uniquement les zones reliées à la mer. Les 35 dernières actions sont annulables pendant la session.

Pour vérifier l’écoulement sans navigateur, exécuter `node hydro.test.cjs` dans ce dossier.

Le projet utilise WebGL et une copie locale de Three.js 0.160.1, sous [licence MIT](LICENSE-three.txt). Les modèles, textures et effets sont générés par le code de l’expérience.
