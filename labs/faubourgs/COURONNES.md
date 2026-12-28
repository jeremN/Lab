# La vallée des Couronnes · prototype 7.0

Ouvrir vallee.html depuis le Lab. Bourg retourne au jeu de gestion d’origine. Les constructions et le numéro d’acte sont conservés localement dans deux clés faubourgs.couronnes.1 et faubourgs.couronnes.1.chapter. La bataille en cours est temporaire.

Faire glisser le terrain, pincer pour zoomer et tourner à deux doigts ou avec Maj et la souris. Les boutons Marché et Vallée recadrent la caméra. Sélectionner une pièce puis toucher son emplacement. Appuyer à nouveau pour quitter l’outil.

Le siège est facultatif. Chaque acte ajoute six assaillants par vague. Lever le pont ralentit les assaillants. Ajouter des tours près de la rive et des gardes avant le début du siège. Rallier déplace la formation. Chaque hameau occupé renforce les frappes des défenseurs pour le siège en cours.

Les villages sont fixes et les trois actes utilisent le même terrain. Le cheminement direct et les obstacles avec ralentissement sont simplifiés. Le placement ne vérifie pas toutes les collisions avec le décor. Les maisons étendent une zone de terre battue sans simulation économique.

Relancer la génération depuis ce dossier avec blender -b -P bourg.py sous Blender 4.3.2 pour recréer bourg.json.
