# Estran · Atelier de sable

[Ouvrir Estran](https://jeremn.github.io/Lab/labs/estran/) · [Retour au Lab](../../index.html)

Un îlot en 3D à modeler librement. Le menu en haut à droite permet de commencer sur une plage vierge ou de retrouver le château de départ.

- Glisser sur le sable pour ajouter de la matière, creuser ou lisser. La taille règle le rayon du pinceau et l’échelle des constructions.
- Poser une tour, une arche, un escalier ou un fanion sur le sable émergé. Toucher une tour avec le fanion pour la pavoiser ou changer sa couleur.
- Tracer un mur en glissant entre deux points. Utiliser Tourner ou la touche R pour orienter une pièce.
- Retirer une construction en la touchant avec l’outil Retirer. Annuler et rétablir avec les flèches ou Ctrl/Cmd Z et Maj Ctrl/Cmd Z.
- Pour tourner autour de l’île, utiliser Caméra, le bouton droit ou deux doigts. Pour zoomer, pincer ou utiliser la molette.

La dernière plage est enregistrée dans le stockage local du navigateur si disponible. Les 35 dernières actions sont annulables pendant la session. Le moteur affiche un niveau de mer fixe et une écume animée. Une excavation sous ce niveau révèle l’eau, même sans passage vers la mer. La version 1.0 ne simule pas encore l’écoulement, les marées, l’érosion ou les effondrements.

Le projet utilise WebGL et une copie locale de Three.js 0.160.1, sous [licence MIT](LICENSE-three.txt). Les modèles, textures et effets sont générés par le code de l’expérience.
