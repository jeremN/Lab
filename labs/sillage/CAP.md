# Sillage · Feuille de route proposée

**Une traversée de quelques minutes, jouable au pouce.** On quitte un port orbital, on choisit une route, on traverse un secteur mouvant et on revient avec une histoire à raconter. Le duel rapide reste accessible dès l’accueil. Les chantiers ci-dessous sont des propositions, dans l’ordre où les essayer.

## 1. Prendre le vaisseau en main

- Ajouter un vol libre sans rival. Trois balises facultatives pour apprendre à accélérer, virer et s’arrêter près d’un quai.
- Tester un cadrage qui garde le vaisseau au-dessus du pouce. Permettre d’inverser les boutons et de régler la course du manche.
- Sur téléphone, vérifier qu’on peut faire demi-tour, lever le doigt puis reprendre ailleurs sans perdre la coque de vue. Comparer les trois pilotages avec le même parcours.

## 2. Faire vivre le secteur

- Créer trois secteurs à partir de graines partageables. Un anneau de glace qui dérive, un chantier naval où circulent des remorqueurs et une lune avec une zone d’ombre.
- Montrer la vitesse relative et la trajectoire prévue à l’approche d’une balise. Ajouter une aide au rendez-vous désactivable.
- Garder les collisions et la gravité identiques sur tous les appareils. Ajuster les poussières, le détail des coques et les reflets selon le temps de rendu.

## 3. Donner un métier à chaque coque

| Coque | Premier contrat | Geste à maîtriser |
|---|---|---|
| Corvette | Cartographier trois balises avant leur passage dans l’ombre | Enchaîner les virages |
| Tanker | Livrer une cargaison fragile à un port en mouvement | Anticiper le freinage |
| Frégate | Guider un convoi entre les débris | Garder une vitesse relative faible |
| Amiral | Récupérer des capsules à la dérive | Déployer puis rappeler les drones |

Commencer par le tanker. Sa masse doit se sentir dès le départ et le quai doit rester atteignable en vol assisté. Les autres contrats réutiliseront les balises, les zones d’arrivée et le système de rendez-vous.

## 4. Relier les trajets

Proposer à chaque escale deux routes visibles sur une carte simple. Le passage près de la lune raccourcit le trajet mais exige un freinage précis. Le détour par les docks donne accès aux réparations. Après trois escales, afficher la route parcourue et permettre de rejouer la même graine. Sauvegarder localement à chaque arrivée.

## 5. Donner du relief aux voyages

Ajouter des feux de position, des ombres qui traversent la coque et une caméra d’inspection au port. Garder les sons centrés sur les vibrations du bord. Proposer un mode photo et une courte relecture de l’arrivée, désactivable pour économiser la mémoire.

## 6. Ouvrir un atelier orbital

Partager par lien une configuration de départ avec lune, balises, trafic et densité d’astéroïdes. Prévoir des limites de taille et une validation avant chargement. Conserver un accès immédiat à toutes les coques et au vol libre.

## Vérifications à chaque étape

Tester portrait, paysage, reprise après mise en arrière-plan, multitouch et souris. Rejouer le même trajet en WebGL et WebGPU. Mesurer les temps de rendu sur un vrai téléphone après dix minutes de vol, avec un objectif de 30 images/s stables sur mobile modeste et 60 sur appareil puissant.
