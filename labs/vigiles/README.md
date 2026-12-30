# Vigiles 5.0

Quatre camps de quatre escadres. Choisir une escadre pour la suivre puis Carte pour reprendre de la hauteur. Toucher une balise pour donner un ordre. Le mode Pilote IA rend la main. En vue libre, une balise sélectionne l’escadre active la plus proche. Zoom à deux doigts ou à la molette, rotation avec Maj et glisser. La sauvegarde locale reprend la simulation avec les pilotes intégrés. Les ordres manuels et les adresses des agents ne sont pas conservés.

## Brancher son agent

1. Télécharger agent.py et lancer `python3 agent.py` sur l’ordinateur qui affiche le jeu.
2. Dans Agents, saisir `http://127.0.0.1:8765/orders` sur la ligne d’un camp et appliquer. Le point plein indique une réponse récente. Selon le navigateur, autoriser l’accès au réseau local peut être nécessaire. Pour tester en local, lancer `python3 -m http.server 8000 --bind 127.0.0.1` à la racine du dépôt puis ouvrir http://127.0.0.1:8000/labs/vigiles/.
3. Remplacer strategy() dans le fichier Python par sa propre logique. L’exemple joue avec des règles locales, sans modèle ni clé. Pour un modèle distant, garder les secrets côté serveur. Utiliser uniquement des destinations de confiance. Depuis un téléphone, 127.0.0.1 désigne le téléphone. Préférer alors une adresse HTTPS qui accepte l’origine du Lab.

## Contrat HTTP

POST JSON toutes les 20 étapes, soit 2 secondes simulées à vitesse normale. Une requête en vol par camp. Le navigateur envoie uniquement le numéro du camp et l’état du match. CORS doit autoriser POST, OPTIONS et Content-Type depuis https://jeremn.github.io. Aucun cookie ni jeton envoyé.

```json
{"team":0,"state":{"version":1,"tick":20,"teams":[],"units":[],"nodes":[],"winner":-1}}
```

Le schéma ci-dessus abrège les listes. Chaque escadre contient id (0–39), team (0–3), x, z, hp, delay, cool, heading, stance et target. Chaque relais contient id (0–8, affiché 1–9), x, z, owner (-1 neutre), pressure et claim. Les camps contiennent score et ore. Les ennemis hors de portée sont masqués aux agents. La vue spectateur reste libre.

```json
{"orders":[{"id":0,"target":4,"stance":"rush"},{"id":1,"target":0,"stance":"hold"}]}
```

Jusqu’à dix ordres par réponse, pour son propre camp uniquement. rush accélère le déplacement et frappe plus fort, hold augmente la portée, refit revient à la base. Les ordres manuels sont prioritaires. Une erreur ou une absence de réponse réactive la stratégie locale. Seules les commandes validées modifient la simulation.

## Industrie et tournoi

Relier les relais horizontalement ou verticalement au quartier général. Une prise hostile coupe la chaîne, un relais contesté suspend son activité. Une mine rapporte deux minerais par seconde, un bastion couvre ses abords et une usine produit une escadre en 8,5 secondes, jusqu’à dix par camp. Le champ facultatif `build` de l’ordre accepte mine, fort, factory, air, tank ou gun sur le relais target. Les équipes sans agent construisent automatiquement hors contrôle manuel.

Le tournoi enchaîne les manches dans l’onglet. La relecture échantillonne la partie en mémoire. Seule la simulation active est sauvegardée. Pour régénérer les géométries, exécuter arsenal.py dans Blender depuis ce dossier.

## Modèle distant facultatif

Définir VIGILES_PROVIDER (ollama ou openai), VIGILES_MODEL, et si nécessaire VIGILES_KEY et VIGILES_URL dans l’environnement de agent.py. L’URL désigne le point de terminaison complet. Une connexion transmet la vue filtrée au fournisseur à chaque consultation et peut entraîner une facturation. Laisser ces variables absentes pour le pilote de démonstration local.
