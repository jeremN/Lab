# Sillage · Duel et traversées

[Vol libre, contrats et commandes de voyage](CAP.md) · [Essayer un secteur partagé](./index.html#carte=ice.652.22.6.4)

Ouvre [le jeu](index.html) depuis le serveur du Lab. Les impacts déplacent les astéroïdes et en détachent des éclats qui dérivent quelques secondes. L’arc supérieur indique la recharge de l’esquive. Esquive juste avant le contact pour renvoyer une impulsion au rival.

- ZQSD, WASD ou flèches pour piloter, souris pour orienter, clic maintenu pour émettre des impulsions. Espace pour esquiver et Échap pour la pause.
- Sur téléphone, **Pouce libre** place le manche sous ton doigt. Glisse de quelques millimètres pour accélérer, reviens au centre pour couper la poussée. Après un grand geste, le centre suit le pouce. En vol inertiel, relâcher le pouce coupe la poussée et conserve la vitesse.
- **Réglages → Pilotage** propose aussi **Sur la coque** et **Manche fixe**. Avec Pouce libre, décoche **Pulse au toucher** pour garder la commande manuelle. Le bouton Pulse reste utilisable à l’arrêt. Les choix sont mémorisés sur cet appareil.
- Réglages permet de changer de couleur et de choisir entre trois niveaux de difficulté. Le son est facultatif.

Simulation à 120 pas par seconde, rendu WebGPU ou WebGL 2, nébuleuse et modèles générés localement. Aucun téléchargement externe. Depuis la racine, lancer `node --test tests/sillage.test.mjs`.

## Flotte

Dans **Réglages → Coque**, choisis la frégate équilibrée (5 PV), la corvette agile (4 PV), le tanker lourd (8 PV) ou le vaisseau amiral (6 PV). Avec ce dernier, touche **Drones** ou presse **E** pour lancer huit appareils. Leur retour répare un point de coque. La recharge dure douze secondes à compter du départ.

## Modes de vol

Avant le départ, choisis **Réglages → Vol**. Le jeu mémorise ce choix sur l’appareil.

- **Inertiel** (par défaut). La vitesse acquise dépend de la puissance et de la durée de la poussée. Accélère vers la droite puis vers le haut pour dériver en diagonale. La coque peut pivoter sans modifier sa trajectoire. Maintiens **Freiner** ou **Maj** pour annuler ta vitesse.
- **Orbital**. La gravité de la lune courbe la trajectoire, même moteurs coupés.
- **Assisté**. Le vaisseau ralentit automatiquement dès que tu relâches la commande.

En vol inertiel et orbital, les points indiquent 1,5 seconde de dérive sans poussée. La vitesse est donnée en unités de jeu par seconde. Les collisions avec les astéroïdes, le rival ou la limite du secteur peuvent modifier la trajectoire.

## Inspection des coques

Dans **Réglages** ou en pause, glisse horizontalement pour faire pivoter le vaisseau, verticalement pour l’incliner. **Voir le rival** affiche l’autre coque et **Zoom +** agrandit la vue. Les couleurs s’appliquent à ton vaisseau.

Les vaisseaux ont une géométrie allégée pendant le duel. L’inspection ajoute les conduites, passerelles, nervures de moteur et marquages. Les reliefs des roches et de la lune sont générés localement. Les petits fragments de roche sont décoratifs.

[Consulter les six chantiers et les commandes de voyage](CAP.md)
