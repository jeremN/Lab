# Sillage · Duel orbital

Ouvre [le jeu](index.html) depuis le serveur du Lab. Les impacts déplacent les astéroïdes et en détachent des éclats qui dérivent quelques secondes. L’arc supérieur indique la recharge de l’esquive. Esquive juste avant le contact pour renvoyer une impulsion au rival.

- ZQSD, WASD ou flèches pour piloter, souris pour orienter, clic maintenu pour émettre des impulsions. Espace pour esquiver et Échap pour la pause.
- Sur téléphone, **Pouce libre** place le manche sous ton doigt. Glisse de quelques millimètres pour accélérer, reviens au centre pour couper la poussée. Après un grand geste, le centre suit le pouce. En vol assisté, relâcher ralentit la coque. En orbite, elle continue sur sa lancée.
- **Réglages → Pilotage** propose aussi **Sur la coque** et **Manche fixe**. Avec Pouce libre, décoche **Pulse au toucher** pour garder la commande manuelle. Le bouton Pulse reste utilisable à l’arrêt. Les choix sont mémorisés sur cet appareil.
- Réglages permet de changer de couleur et de choisir entre trois niveaux de difficulté. Le son est facultatif.

Simulation à 120 pas par seconde, rendu WebGPU ou WebGL 2, nébuleuse et modèles générés localement. Aucun téléchargement externe. Depuis la racine, lancer `node --test tests/sillage.test.mjs`.

## Flotte

Dans **Réglages → Coque**, choisis la frégate équilibrée (5 PV), la corvette agile (4 PV), le tanker lourd (8 PV) ou le vaisseau amiral (6 PV). Avec ce dernier, touche **Drones** ou presse **E** pour lancer huit appareils. Leur retour répare un point de coque. La recharge dure douze secondes à compter du départ.

## Vol orbital

Dans **Réglages**, glisse sur l’aperçu pour tourner le vaisseau. Avant le départ, choisis **Vol → Orbital** pour désactiver le freinage automatique. La poussée agit dans la direction du geste ou des touches. La coque s’oriente indépendamment. Maintiens **Maj** ou **Freiner** pour appliquer une poussée opposée à ta vitesse.

Les points projettent 1,5 seconde de dérive sans poussée. L’attraction de la lune suit une loi en inverse du carré de la distance. La vitesse est donnée en unités de jeu par seconde. Le modèle reste une approximation en deux dimensions avec des obstacles fixes et un bord d’arène rebondissant.

## Inspection des coques

Dans **Réglages** ou en pause, glisse horizontalement pour faire pivoter le vaisseau, verticalement pour l’incliner. **Voir le rival** affiche l’autre coque et **Zoom +** agrandit la vue. Les couleurs s’appliquent à ton vaisseau.

Les deux modèles ont une géométrie allégée pendant le duel. L’inspection ajoute les conduites, passerelles, nervures de moteur et marquages. Les reliefs des roches et de la lune sont générés localement. Les petits fragments de roche sont décoratifs.

[Consulter la feuille de route proposée](CAP.md)
