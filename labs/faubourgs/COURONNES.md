# La vallée des Couronnes · prototype 10.0

Ouvrir vallee.html depuis le Lab. Bourg retourne au jeu de gestion d’origine. Les constructions et le numéro d’acte sont conservés localement dans deux clés faubourgs.couronnes.1 et faubourgs.couronnes.1.chapter. La bataille en cours est temporaire.

Faire glisser le terrain, pincer pour zoomer et tourner à deux doigts ou avec Maj et la souris. Les boutons Marché et Vallée recadrent la caméra. Sélectionner une pièce puis toucher son emplacement. Appuyer à nouveau pour quitter l’outil.

Le siège est facultatif. Chaque acte ajoute six assaillants par vague. Lever le pont ralentit les assaillants. Ajouter des tours près de la rive et des gardes avant le début du siège. Rallier déplace la formation. Chaque hameau occupé renforce les frappes des défenseurs pour le siège en cours.

Les villages sont fixes et les trois actes utilisent le même terrain. Le cheminement direct et les obstacles avec ralentissement sont simplifiés. Le placement ne vérifie pas toutes les collisions avec le décor. Les maisons étendent une zone de terre battue avec un revenu par passage de caravane.

Relancer la génération depuis ce dossier avec blender -b -P bourg.py sous Blender 4.3.2 pour recréer bourg.json.

## Conseil des domaines

Dans Conseil, toucher le nom du domaine pour passer au suivant, signer un pacte pour 10 écus ou changer la formation. Chaque pacte apporte quatre gardes lors du prochain siège. Les conquêtes sont acquises après une victoire. Le commerce rapporte deux écus plus un par pacte, domaine acquis et maison construite. À partir de 25 écus, une nouvelle famille peut financer sa maison pour six écus sur les neuf parcelles de l’est.

Une percée prolongée au marché détruit les maisons les plus proches de la place. Les décombres restent après le siège. Reconstruire coûte quatre écus par maison. La clé locale faubourgs.couronnes.1.realm conserve le trésor, les pactes, les domaines et les ruines. Le commerce et les combats sont des simulations simplifiées. Les armées se déplacent en ligne directe et les archers appliquent leurs dégâts à distance.
