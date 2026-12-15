# Sillage · Duel orbital

Ouvre [le jeu](index.html) depuis le serveur du Lab. Cinq segments de coque par pilote. Les impulsions disparaissent au contact des astéroïdes. L’arc supérieur indique la recharge de l’esquive. Esquive juste avant le contact pour renvoyer une impulsion au rival.

- ZQSD, WASD ou flèches pour piloter, souris pour orienter, clic maintenu pour émettre des impulsions. Espace pour esquiver et Échap pour la pause.
- Sur écran tactile, glisse sur le manche à gauche et maintiens Pulse pour suivre le rival. Le bouton Esquive tient compte de la direction du manche.
- Réglages permet de changer de couleur et de choisir entre trois niveaux de difficulté. Le son est facultatif.

Simulation à 120 pas par seconde, rendu WebGPU ou WebGL 2, nébuleuse et modèles générés localement. Aucun téléchargement externe. Depuis la racine, lancer `node --test tests/sillage.test.mjs`.
