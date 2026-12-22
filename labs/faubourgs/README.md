# Faubourgs 3.7 · Les fêtes du beffroi

Ouvre le conseil et construis une aile puis un beffroi dans **Chantiers et annexes**. Dans **Fêtes du beffroi**, choisis le monument qui accueillera les festivités. La scène du marché possède déjà un hôtel de ville équipé.

Une fête coûte deux écus pour tout le bourg. Le cadran indique la saison et les sept repères sous le cadran suivent le jour de la semaine. Les fanions gardent la couleur de la saison d’ouverture pendant les trois jours de fête.

| Saison d’ouverture | Bénéfice à chacun des trois prochains passages de jour |
| --- | --- |
| Printemps | 12 points de fertilité supplémentaires par champ, dans la limite de 100 |
| Été | 2 écus |
| Automne | 3 vivres |
| Hiver | 2 bois avant le chauffage |

À chaque versement, le château fournit aussi un bois, l’hôtel de ville ajoute deux points de moral ou le monastère donne huit points de soins aux enfants. Si le monument disparaît, le bourg perd les versements des jours où il est absent. Attends sept jours entre deux ouvertures. Les anciennes parties ne lancent aucune fête automatiquement.

[Cadran sur ordinateur](beffroi37.webp) · [Conseil sur mobile](fetes37.webp)

# Faubourgs 3.6 · Les caravanes

Ouvre **Conseil → Domaines et échanges → Caravanes des domaines**. Relie une halle à un entrepôt achevé, acquiers le domaine et choisis **Commander une fois** ou le renouvellement des commandes. Le tarif affiché au départ est verrouillé et le paiement est immédiat. Chaque domaine peut avoir un chariot en route.

**Voir le chariot** cadre le chargement. Sa position change à chaque passage de jour. Les détours sur terre contournent les obstacles quand un passage est disponible à proximité. Les franchissements suivent les ponts existants. Une coupure suspend la progression. Si la halle disparaît, le convoi peut rejoindre une autre halle accessible. Les vivres attendent cinq places libres dans un entrepôt à destination.

Suspendre les commandes ou désactiver les caravanes laisse arriver les cargaisons déjà payées. Les anciennes sauvegardes gardent les échanges instantanés par défaut.

[Chariot sur ordinateur](chariot36.webp) · [Commande sur mobile](commande36.webp)

## Essai visuel du marché

[Vue actuelle](valavant.webp) · [Étude aquarelle](valapres.webp)

Ce prototype reste séparé du rendu jouable. Dans le fragment du compositeur orthographique de `clairiere/painting.js`, insérer [les fonctions de lavis](../../models/faubourgs/lavis.glsl) avant le main et remplacer la dernière ligne de grain par [la passe de pigments](../../models/faubourgs/pigments.glsl). L’essai utilise la profondeur pour projeter les touches dans l’espace de la scène. Les bords de papier sont fixes dans le cadre. Les détails des objets mobiles et le coût sur téléphone restent à étudier.

# Faubourgs 3.5 · Les apprentis

Ouvre le conseil, descends jusqu’à **Foyers et apprentis**, puis déplie une famille. Quand le foyer compte trois personnes, choisis son métier et touche **Transmettre**. L’inscription coûte deux écus et engage le foyer dans une seule spécialité. **Voir la maison** cadre son enseigne. Les quatre marques sous le panneau indiquent les jours de pratique. La bordure devient dorée à la maîtrise.

L’apprentissage demande quatre jours de pratique, même non consécutifs. Un autre métier, une convalescence, un besoin sous 25 % ou la perte de l’accès au lieu de travail suspendent la progression et le bonus. Les cultures s’arrêtent aussi en hiver. Une réaffectation conserve la spécialité. Si la famille quitte le logement, son savoir-faire part avec elle.

| Métier | Lieu de pratique | Gain dès le quatrième jour |
| --- | --- | --- |
| Culture | Cultures, blé, verger ou potager | 1 vivre par jour |
| Pêche | Débarcadère ou roseaux | 1 vivre par jour |
| Bois | Forêt ou arbre | 1 bois par jour |
| Commerce | Halle | 1 écu par jour |
| Transport | Entrepôt | 1 écu par chargement effectué |

Les villages antérieurs conservent leurs foyers et ne paient aucune formation automatiquement.

[Enseigne sur ordinateur](metier35.webp) · [Conseil sur mobile](famille35.webp)

# Faubourgs 3.4 · Les rues habitées

Ouvre le conseil en touchant les ressources, puis coche **Bâtir le long des rues**. Les chemins tracés à la main, les pavés et les sentiers créés par les trajets répétés peuvent accueillir de nouvelles maisons. Les parcelles **Habitat** accessibles gardent la priorité. L’option est désactivée par défaut, y compris dans les anciennes parties.

Quand les maisons sont pleines, il faut au moins 55 % de moral, un vivre par foyer et 4 bois. Les ouvriers recherchent un terrain sec et peu pentu à proximité d’un foyer. À distance comparable, ils privilégient la rue la plus empruntée. Ils orientent la façade vers la rue et aménagent un accès au seuil.

**Voir le chantier** cadre les fondations puis la charpente. Avec des ouvriers disponibles et un accès maintenu, la maison est prête le troisième jour. Décoche l’option pour empêcher de nouveaux départs de chantier. Les travaux commencés se poursuivent.

[Charpente sur ordinateur](rues34.webp) · [Maison sur mobile](bourg34.webp)

# Faubourgs 3.3 · Les routes du marché

Dans le conseil, active **Transport en plusieurs jours**. Le transporteur charge jusqu’à trois vivres entre une halle et un entrepôt. Un chariot couvre huit unités par jour. La cargaison est déduite du stock de départ et entre dans les réserves à l’arrivée. Si un pont ferme, le convoi attend une liaison praticable. Consulte les chantiers pour connaître la durée restante.

# Faubourgs 3.2 · Le quartier du marché

Sur les terres **Habitat**, les ouvriers privilégient les parcelles proches des foyers et des halles. Les maisons proches d’une halle accessible se tournent vers elle. Un trajet répété vers le marché fait apparaître un chemin. Les maisons disposent du même atelier de façade que Clairière.

Active **Incendies et maladies** au conseil pour ajouter des risques saisonniers. En été, place un puits ou un aqueduc à moins de neuf unités des habitations pour éviter les dégâts. En hiver ou en période de pénurie, un monastère achevé réduit le repos des foyers malades de trois jours à un.

# Faubourgs 3.1 · Implantation

La [pose précise](../clairiere-next/README.md) permet de positionner maisons et tours avec les flèches et de confirmer après avoir changé de point de vue. La barre du conseil se masque pendant cette opération. Dans **Ajuster**, chaque poignée affiche sa mesure pendant la manipulation.

# Faubourgs 3.0 · Le conseil des rives

[Ouvrir le bourg](./index.html). Touche la barre des ressources pour affecter les foyers à la culture, à la pêche, au commerce ou au bois. En mode automatique, la proximité d’un lieu de travail oriente leur choix. Les maisons, les chemins et les jardins se placent librement. Les grands travaux consomment du bois et des écus.

**Passer un jour** applique la récolte, la consommation, le vieillissement et les arrivées. **Vie autonome** fait avancer les jours toutes les 30 secondes lorsque le jeu est visible, hors menus. Ajoute une halle pour les caravanes et les fêtes, un débarcadère près de la rivière pour la pêche, un aqueduc pour les cultures ou un grand édifice pour le moral. Les trajets des personnages et des véhicules illustrent l’économie. La production est calculée par foyer chaque jour.

Le projet réutilise les scripts de Clairière et de Clairière Next. Il utilise son propre dossier, son propre cache hors ligne et le préfixe de sauvegarde `faubourgs-`. Après modification du moteur partagé, régénérer les inventaires avec `python3 offline.py` depuis la racine.

## 2.0 · Domaines et échanges

**Travaux publics** permet de bâtir un entrepôt en trois jours. Relie-le à une halle puis attribue le métier Transport à un foyer. Chaque transporteur met jusqu’à trois vivres en réserve en laissant deux jours de nourriture au bourg. Il rapporte les provisions en cas de pénurie. Chaque entrepôt peut conserver 18 vivres.

Dans **Domaines et échanges**, acquiers le droit de commercer avec Vire, Lorme ou Brume puis active les transactions souhaitées. Chaque jour, les échanges puisent dans les stocks des deux parties. En hiver, Lorme cesse de produire des vivres. Ces territoires sont gérés depuis le conseil. La surface constructible reste la même.

Déplie une famille sous **Foyers** pour consulter ses besoins. Place un puits ou un aqueduc à moins de neuf unités pour que les familles deviennent artisanes au quatrième jour puis bourgeoises au huitième. Un monastère assure les soins et l’accès à l’eau pour un foyer par niveau, un château collecte un péage tous les trois jours et un hôtel de ville prélève un écu par foyer bourgeois dans la limite de sa capacité. Après trois jours de chantier, ajoute une aile et un beffroi sous **Chantiers et annexes** pour augmenter les capacités du monastère, du château et de l’hôtel de ville.

## 1.3 · Du champ au fournil

Dans **Conseil des rives → Terres du bourg**, choisis Habitat, Cultures ou Forêt. Glisse sur un sol sec pour peindre des parcelles. Un foyer qui travaille le bois gagne une unité supplémentaire par jour si une forêt est accessible. Quand toutes les maisons sont occupées, le conseil peut ouvrir un chantier de trois jours sur une parcelle libre et sèche pour 4 bois, avec un moral de 55 % et des provisions suffisantes.

Pour produire du pain, peins une parcelle de cultures, place un moulin et construis un fournil. Affecte un foyer aux cultures. Hors hiver, ce foyer récolte deux unités de blé par jour. Le moulin transforme jusqu’à trois unités le lendemain. Le fournil consomme un bois par fournée et produit deux pains par unité de farine le jour suivant. Le pain rejoint les vivres.

Les livraisons cherchent un trajet à sec ou un passage par un pont ouvert. Après trois passages, un chemin apparaît. Les charrettes montrent les dernières livraisons. La recherche de trajet accepte un seul pont par liaison et ne contourne pas les bâtiments.

## 2.5 · Terres et saisons

Depuis le conseil, active les saisons de sept jours pour faire tourner le calendrier. Les champs récupèrent cinq points de fertilité par jour et quatorze en hiver. Chaque unité de blé coûte dix points. En automne, la récolte atteint trois unités. L’hiver suspend la culture et consomme un bois par tranche de trois foyers. Un manque de chauffage affecte le moral.

La construction a besoin d’un trajet depuis une maison occupée. Le premier habitat peut démarrer sans ouvrier. Les habitants suivent les horaires du cycle solaire ou une boucle de trente secondes si l’heure est fixe. Les familles aisées embellissent leurs façades.

Les prix dépendent des réserves et de la saison. Dans **Domaines et échanges**, utilise **Voir** pour cadrer un hameau acquis. Le relais coûte quatre bois et augmente le réapprovisionnement quotidien d’une unité. Les extensions en bordure restent réservées aux relais. Les bâtiments du centre se placent librement.

**Conseil → Scène de marché → Charger le marché du Val** ouvre une scène modifiable avec six foyers, deux halles, un moulin et trois domaines. Cette action remplace le village courant. Pour retrouver celui-ci, utilise Annuler avant de quitter la page ou sauvegarde-le dans la bibliothèque avant de charger le marché.

## 3.0 · Les premiers foyers

Dans **Conseil → Quartiers et vie des hameaux**, « Fonder un bourg à trois foyers » crée une petite implantation avec puits, parcelles et trois métiers. Cette commande remplace le village courant et peut être annulée. Les familles s’installent près des ressources. Le conseil indique le niveau atteint par les foyers de chaque quartier.

« Commerce entre les trois hameaux » active les échanges de surplus. Vire produit du bois, Lorme des vivres et Brume des écus. Chaque village consomme également les ressources reçues de ses voisins. Les commandes du conseil puisent dans les stocks disponibles après ces échanges. Les hameaux approvisionnés ajoutent des balcons à leurs maisons. Les réserves sont conservées dans la sauvegarde du bourg.
