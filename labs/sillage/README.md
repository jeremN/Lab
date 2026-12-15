# Sillage · Duel orbital

Ouvre [le jeu](index.html) depuis le serveur du Lab. Cinq segments de coque par pilote. Les impulsions disparaissent au contact des astéroïdes. L’arc supérieur indique la recharge de l’esquive. Esquive juste avant le contact pour renvoyer une impulsion au rival.

- ZQSD, WASD ou flèches pour piloter, souris pour orienter, clic maintenu pour émettre des impulsions. Espace pour esquiver et Échap pour la pause.
- Sur écran tactile, glisse sur le manche à gauche et maintiens Pulse pour suivre le rival. Le bouton Esquive tient compte de la direction du manche.
- Réglages permet de changer de couleur et de choisir entre trois niveaux de difficulté. Le son est facultatif.

Simulation à 120 pas par seconde, rendu WebGPU ou WebGL 2, nébuleuse et modèles générés localement. Aucun téléchargement externe. Depuis la racine, lancer `node --test tests/sillage.test.mjs`.

## Vol orbital

Dans **Réglages**, glisse sur l’aperçu pour tourner le vaisseau. Avant le départ, choisis **Vol → Orbital** pour désactiver le freinage automatique. La poussée agit dans la direction du geste ou des touches. La coque s’oriente indépendamment. Maintiens **Maj** ou **Freiner** pour appliquer une poussée opposée à ta vitesse.

Les points projettent 1,5 seconde de dérive sans poussée. L’attraction de la lune suit une loi en inverse du carré de la distance. La vitesse est donnée en unités de jeu par seconde. Le modèle reste une approximation en deux dimensions avec des obstacles fixes et un bord d’arène rebondissant.

## Inspection des coques

Dans **Réglages** ou en pause, glisse horizontalement pour faire pivoter le vaisseau, verticalement pour l’incliner. **Voir le rival** affiche l’autre coque et **Zoom +** agrandit la vue. Les couleurs s’appliquent à ton vaisseau.

Les deux modèles ont une géométrie allégée pendant le duel. L’inspection ajoute les conduites, passerelles, nervures de moteur et marquages. Les reliefs des roches et de la lune sont générés localement. Les petits fragments de roche sont décoratifs.
