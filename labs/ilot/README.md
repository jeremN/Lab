# Îlot 0.4 · Les chemins de la vallée

Les hameaux se raccordent aux moulins, aux autres hameaux et à la porte terrestre du port. Celle-ci est à l’opposé de la rivière. Une forêt peut relayer le chemin. Les ponts des tronçons droits n’acceptent que les deux directions de leur tablier. Les méandres et les montagnes restent infranchissables.

Deux chemins ouvrent un marché. Avec un troisième, un beffroi domine le bourg. Le résultat est annoncé avant la pose et recalculé à chaque annulation, y compris pour les cartes de la 0.3. Les promeneurs font des allers-retours sur les segments reliés. Pour regarder les ailes du moulin et la cascade, choisir **Admirer la vallée** puis **Vue au sol** dans le menu. Le réglage système de réduction des animations désactive le mouvement continu.

# Îlot 0.3 · La vallée des mélèzes

[Composer une vallée](index.html) · [Jardins suspendus](jardins.html)

Prolonge la rivière de trois tuiles ou plus, termine par un port et pose trois hameaux. Chaque arête doit coïncider avec les voisines. Un clic sur + prévisualise une orientation possible. Tourne de 60° puis confirme. La palette Terres ajoute forêts, sommets et moulins. La construction reste ouverte jusqu’à 61 cases. Le menu permet de masquer le plateau pour observer le paysage.

Glisser déplace la vue. Deux doigts permettent de zoomer et tourner, ou utiliser la molette et le bouton droit. Les poses sont conservées dans le navigateur sous `ilot.vallee.1`. Une partie peut être annulée coup par coup.

Depuis la racine, `blender -b -P models/ilot/vallee.py` produit le fichier de travail Ilot-Villages.blend et les maillages de vallee.json. Le moteur partage les géométries par variante. Lancer `node --test tests/ilot.test.mjs` pour contrôler les raccords.

# Îlot 0.2 · Les jardins suspendus

[Ouvrir la maquette](jardins.html) · [Les trois jardins](jardins.webp)

En 0.2, la lune active le [crépuscule](soir.webp) et les lanternes. La gouache ouvre la vue sur la mer, le mode Encre conserve le support papier. Les hauts-fonds et le liseré d’écume suivent le relief. Les maisons, les arbres et les ponts sont reconstruits à partir des données 0.1.


- **Vue** permet de faire tourner la maquette. Pincer ou utiliser la molette pour zoomer, toucher ◎ pour reprendre le cadrage initial.
- **Terre** étend le rivage. **Eau** creuse au-dessous du niveau de la mer et retire les constructions dont le centre est submergé. Le liseré d'écume suit la nouvelle rive.
- **Maison** se pose sur la prairie et s'étire selon l’axe du terrain. **Arbre** permet aussi de planter en glissant. **Sentier** pose des planches en eau peu profonde et sur les traversées.
- **Visite** rapproche la caméra du chat. Toucher le sol pour déplacer le point de vue ou le chat pour le caresser. Glisser pour regarder autour de soi. La visite est une caméra libre à hauteur réduite, sans collisions ni recherche de chemin.
- Le bouton de rendu alterne entre gouache et contours à l’encre. Les deux rendus utilisent la même géométrie.

Les trois jardins sont enregistrés ensemble dans le stockage local du navigateur sous `ilot-jardins-1`. Les 25 dernières modifications sont annulables jusqu'au changement de jardin ou au rechargement. Le relief est un maillage modifiable de 97 × 97 sommets. L’eau est une surface animée à niveau fixe. Le passage entre jardins est une transition verticale.

Depuis la racine, lancer `python3 -m http.server 8732` puis `python3 tests/ilot.py` avec Chromium et Playwright.
