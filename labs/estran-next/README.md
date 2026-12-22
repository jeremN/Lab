# Estran Next 6.0 · Au fil du pinceau

Creuse depuis le sable vers la mer et maintiens le pinceau au bord du chenal. L’eau commence à entrer pendant le geste. En pause, seul le relief change. L’annulation restaure aussi les profondeurs d’eau du début du geste.

Le calcul suit le dernier segment du pinceau et conserve les échanges entre cellules, sans transfert au bord de la zone temporaire. Comme auparavant, les marées, les sources et la simulation distante attendent le relâchement. Le calcul global réconcilie alors les zones mouillées et les décors. Les scènes contenant des voûtes, la sculpture en volume et le laboratoire gardent le traitement complet.

Le test Chromium `tests/pinceau.py` compare le rafraîchissement du terrain sur 25 appels par mode. Sur la plage de test au format paysage, le pinceau standard immobile couvre 729 cellules sur 19 481. Le coût du rendu GPU et la fréquence d’affichage sur téléphone ne sont pas mesurés.

[Chenal en cours de creusement](pinceau60.webp) · [Râteau en vue mobile](rateau60.webp)

# Estran Next 5.8 · Anses et cordons

Ouvre **Paysages → Sur mesure** puis choisis un point de départ.

- [Anse ocre sur mobile](anse58.webp) laisse un espace de construction entre deux pointes de grès et un rideau de palmiers.
- [Cordon boréal sur ordinateur](cordon58.webp) abrite une cuvette derrière une bande de sable. Règle **Passe** au minimum pour partir à sec. Dans **Voir le plan**, choisis **Creuser une rivière** et relie la cuvette à la mer à droite. Le message indique si la mer atteint le centre du bassin.

Les deux aperçus utilisent la même règle de connexion que le remplissage initial. Les décors sont placés après les coups de pinceau. Réduis leur densité ou décoche **Décors** pour aménager toi-même la plage.

Le lien de graine reproduit les réglages, y compris l’ouverture et la densité. En présence de tracés manuels, crée la plage et sauvegarde-la dans la galerie pour garder ces modifications.

# Estran Next 5.7 · Sous le sable

Sélectionne **Creuser** ou **Ajouter**, puis **Réglages → Profil en volume**. Choisir une voûte ou une coupe droite active la sculpture en volume. Pour conserver le pinceau sphérique d’origine, coche **Sculpter en volume**. Décoche cette case pour retravailler le sol en surface.

Pour traverser une dune, pars devant la pente, règle le centre du pinceau avec **− / +** par pas de 12,5 cm et trace jusqu’au versant opposé. Le profil voûté garde le sol plat et arrondit le plafond. La coupe droite conserve une hauteur constante. L’aimantation sur la grille fonctionne aussi en volume.

La coupe montre le terrain et l’eau en travers de l’écran au dernier point visé. Le contour blanc indique le gabarit du pinceau avant arrondi à la grille. Une voûte trop large ou privée de ses appuis peut s’effondrer. Le sable utilise les mêmes colonnes de 32 couches que les anciennes sauvegardes.

[Coupe sur mobile](voute57.webp) · [Galerie sur ordinateur](galerie57.webp)

# Estran Next 5.6 · Le sable et l’eau

L’humidité se diffuse entre les grains voisins. Les murs bloquent cette diffusion, la vase et le tassement la ralentissent. Avec l’érosion active, le courant peut saper une berge saturée et déposer le sable dans le chenal. Racines et tassement stabilisent les berges. Ce modèle simplifié opère à la surface du terrain.

Ouvre **Commandes de la plage → Marée et érosion → Observer le sable**.

- [Saturation sur mobile](saturation56.webp) va du jaune sec au bleu saturé.
- [Variation du relief sur ordinateur](relief56.webp) compare le terrain à son état au moment de la sélection. Les pertes apparaissent en rouge et les dépôts en vert, avec une intensité maximale à 3 cm. Les coups de pinceau comptent aussi.

Touche la légende pour revenir au rendu naturel. Les vues et le relief de référence restent temporaires. Le format de sauvegarde reste inchangé.

# Estran Next 5.5 · Aperçu de vague

Dans **Marée**, règle la taille de la vague ponctuelle. Le profil indique la surélévation à la source avant la propagation sur le relief. Les dégâts directs ne sont possibles qu’à partir de la vague moyenne, si la case est cochée. L’érosion et la fragilité des constructions restent indépendantes.

# Estran Next 5.4 · Sillons

Choisis **Sable → Râteau → Réglages** et règle l’écartement des dents et la profondeur des sillons. Touche le sable pour tracer des cercles ou glisse pour des courbes. L’eau efface le relief au passage des vagues.

# Estran Next 5.3 · Dessiner sa plage

Dans **Mes plages → Sur mesure**, choisis une rivière, une dune ou une plage plate sous la maquette. Glisse sur le relief ou le plan, puis utilise **Annuler** pour retirer le dernier trait. Le tracé se fait au niveau de la mer. Le plan donne la meilleure précision sur une pente. Crée la plage pour conserver ces modifications dans la partie. Le partage par graine est masqué après une retouche. Changer de départ, de format, de graine ou de forme réinitialise les traits.

# Estran Next 5.2 · Visée tactile

Active **Viser au-dessus du doigt** à côté de la grille pour décaler de 54 pixels le point de contact des outils de sculpture, des murs, des tours, des rivières et des douves. Le zoom à deux doigts et la molette prennent appui sur le relief visé dans l’éditeur principal.

# Estran Next 5.1 · Dioramas

Dans **Mes plages → Sur mesure**, choisis un départ et ajuste le terrain. Le bouton sous la maquette bascule en plan. Sur la plage latérale, la mer entre par la droite. Règle la part de sable, les courbes et le relief avant de créer ou partager.

# Estran Next 5.0 · Atelier du littoral

[Ouvrir le jeu](https://jeremn.github.io/Lab/labs/estran-next/) · [Estran 2.16](../estran/) · [Lab](../../index.html)

Creuse un chenal, ouvre **La marée**, active l’érosion et lance une vague. Observe les talus et les dépôts après le reflux. **Ma plage → Simulation** indique le moteur actif et permet de choisir le processeur pour la session. Le mode Ultra active la réfraction du fond. Les réglages, plans et sauvegardes sont indépendants du jeu classique.

## Creuser une galerie

Dans **Sable**, sélectionne **Creuser** ou **Ajouter**, puis **Réglages → Sculpter en volume**. Choisis le **Niveau de coupe** sous le sommet d’une dune et glisse depuis son flanc pour garder un toit. Plusieurs passages à des niveaux différents permettent d’élargir une galerie. Les appuis sont vérifiés en fin de geste.

Dans **La marée**, active **Château de sable intégral** avant de poser les murs, tours, portes, escaliers, ponts et tunnels. Ils deviennent du sable soumis aux courants et à la perte d’appuis. **Démouler en sable** applique aussi ce choix aux pièces déjà posées. Les pièces converties ne sont plus déplaçables séparément. Utilise **Annuler** pour revenir en arrière. À la limite de 50 000 cellules, les pièces supplémentaires restent des objets.

Le réglage **Vent sur le sable sec** déplace les grains meubles vers l’est ou l’ouest. Compare le résultat sur une dune sèche et sur du sable mouillé. Les courants déposent les sédiments en ralentissant et se dévient près des obstacles. La simulation conserve une seule surface libre par colonne. Les crêtes courbées et les amas d’écume en relief de l’éditeur WebGL sont visuels et désactivés en mode économique.

## De la pluie à la rupture

La pluie alimente le sol et l’eau de surface. Les pores contiennent jusqu’à 25 mm d’eau équivalente. Le tassement et l’argile ralentissent l’infiltration. L’excédent s’écoule vers les creux. En sable meuble, les pentes tiennent mieux à humidité intermédiaire. La saturation réduit la cohésion et défait le tassement.

Construis un mur dans un chenal, coche **Érosion** et remplis un seul côté. La différence entre les carrés des hauteurs d’eau sur les deux faces accumule des dégâts. L’épaisseur et le tassement ralentissent la rupture. Des fissures apparaissent, puis le mur se transforme en sable érodable. Il s’agit d’une approximation de la poussée sur le mur. Le débit réel entre cellules déclenche les filets de cascade et l’écume.

## Démouler le château

Dans **La marée → Démouler en sable**, convertis les tours et les murs en relief. Les arches et les tunnels gardent leur passage grâce à des colonnes de 32 cellules de sable superposées, limitées à 50 000 cellules occupées sur la carte. Le geste active le sable meuble et l’érosion. **Annuler** restaure les pièces. Une vague destructrice peut aussi démouler une pièce fortement touchée lorsque l’érosion est active.

Creuse sous les deux pieds d’une arche. Les blocs sans soutien tombent et alimentent les dépôts, décalés selon le courant local. Les fragments visibles illustrent cette redistribution. Le calcul des appuis se fait en Rust/WASM avec un repli JavaScript. La portée maximale est de huit cellules horizontales. L’eau reste une simulation de surface et ne calcule pas la pression sur le plafond du tunnel. Les sauvegardes Next conservent les volumes, la version classique les ignore.

Observe le retrait de l’eau sur les bancs de sable. La pente, le débit et la montée de l’eau déterminent les crêtes et les gouttelettes. L’écume dérive et persiste après le reflux. Les profils Élevé et supérieurs ajoutent un reflet dynamique de la scène en mer. Sur les plateaux, la résolution du reflet est limitée.

## Grilles et profils

Un worker pilote le calcul WebGPU. Le programme WGSL calcule les débits entre cellules, limite les sorties au volume disponible et redistribue les sédiments par paires. Chaque étape lit les résultats terminés de l’étape précédente. Le profil Ultra utilise deux demi-pas. La pluie, l’absorption, le drainage et la résistance des bâtiments restent sur le processeur.

Les scènes qui utilisent les sources ou les conduites du solveur basculent sur le processeur, tout comme les appareils sans WebGPU. Le paramètre `?gpu=0` force ce choix au démarrage. Les deux modèles d’érosion diffèrent et peuvent produire des plages différentes. L’éditeur et les sauvegardes gardent 161 × 161 cellules. Le worker calcule sur 161² ou 321² selon le profil et le test initial. Cinématique permet 513² sur les configurations disposant de ressources suffisantes. La résolution baisse après plusieurs lots de calcul trop lents. Le menu indique la taille active sous **Simulation**. Le retour sur la grille d’édition fait la moyenne des cellules fines. Les détails inférieurs à la taille d’une cellule d’édition sont donc perdus après une modification ou un rechargement. Les transferts de données entre WebGPU et WebGL ont un coût qui dépend de l’appareil.

**Ma plage → Atelier WebGPU** conserve la simulation active si le jeu tourne. Choisis un outil et touche le terrain pour creuser, ajouter, tasser, placer des tours, des murs ou des arches, ou déclencher une vague. La rotation et l’annulation sont disponibles. La vue native reprend la profondeur et le courant du solveur. Ferme-la pour retrouver tous les effets du rendu WebGL.

Dans l’atelier WebGPU, glisse avec deux doigts pour déplacer la carte, pince pour zoomer autour du milieu du geste et pivote pour tourner. À la souris, déplace la carte avec le bouton droit ou Maj + glisser. La molette zoome autour du pointeur. Avec **Caméra**, un doigt ou le bouton gauche fait tourner la vue.

Dans l’atelier WebGPU, choisis **Mur tracé** et glisse du départ à l’arrivée. Un point turquoise indique que le mur rejoint une tour, une extrémité ou le côté d’un autre mur. Touche l’aimant pour garder un passage ouvert. Ce réglage est indépendant de l’éditeur WebGL. **Mur fixe** conserve sa longueur et son orientation quand une extrémité se raccorde. Une pièce déjà convertie en grains ne fournit plus de point d’accroche.

Maintiens le doigt pour voir le gabarit de la construction, puis glisse pour la tourner autour du point de départ. Le contour devient rouge si la pièce dépasse du terrain. Relâche pour poser ou ajoute un deuxième doigt pour annuler. Une tape réutilise la dernière orientation. À la souris, maintiens Maj après le début du geste pour tourner par pas de 15°. Sur Estran, la flèche de l’escalier indique la montée.

Avec **Creuser**, **Ajouter** ou **Tasser**, touche un point ou dessine directement sur la plage. Le trait en pointillés est validé au relâchement. Pose un deuxième doigt pour abandonner le trait et naviguer. **Annuler** et **Rétablir** agissent sur un geste entier.

Le rendu Three.js de l’éditeur reste en WebGL. Les effets de réfraction, d’écume et de lumière sur le fond sont calculés dans le shader de surface. Ils ne modifient pas le volume d’eau.

Pour reconstruire le module des appuis depuis ce dossier après installation de la cible Rust, exécuter `rustc --target wasm32-unknown-unknown -O -C strip=symbols --crate-type cdylib support.rs`.

Le module d’infiltration se reconstruit avec la même commande en remplaçant `support.rs` par `soil.rs`. Le moteur utilise le calcul JavaScript équivalent en attendant le chargement de WebAssembly ou si ce dernier échoue.

## Plages sur plateau

[Explorer les quinze paysages](./#paysages). Les cinq plages côtières donnent sur la mer à l’est. Les dix îles gardent la mer sur tout le pourtour du plateau de 16 × 12. Les anciennes sauvegardes conservent leurs dimensions. Le râteau laisse des sillons qui s’effacent progressivement au passage de l’eau, même quand l’érosion générale est désactivée.

## 3.0 · Atelier du littoral

Ouvre **Ma plage → Sur mesure** puis choisis **Estuaire à bras**, **Cap percé** ou **Grottes de marée**. Utilise **Découpe** pour régler le nombre de bras ou d’ouvertures. Combine la largeur, le relief, la graine et le recul du rivage. **Décors** répartit les plantes sur les hauteurs. Le plan montre les voûtes en brun. Le lien du terrain conserve ces réglages. **Créer ma plage** remplace le terrain courant et peut être annulé. Pour retravailler une voûte utilise la sculpture en volume.

Dans **La marée**, règle **Incidence** de −35° à +35°. La houle atteint successivement les cellules du bord marin. Les obstacles dévient les flux et les reflux passent par les chenaux. La diffraction est approximée par la propagation sur la grille. Avec **Érosion**, une digue sous pression s’ouvre près de son point faible et le courant redistribue les grains vers les zones plus calmes. L’eau sous les voûtes reste une simulation de surface.

Active **Vie du littoral** pour voir les oiseaux et les crabes dès le deuxième niveau graphique. Les petites empreintes disparaissent avec le temps ou l’eau. Les profils Élevé et Ultra calculent aussi les reflets des plateaux avec une résolution réduite.

## 3.1 · Vive-eau

Dans **La marée → Niveau**, choisis **Vive-eau · 90 s**. La mer monte et descend de 0,54 unité autour du niveau moyen, contre 0,28 en cycle normal. Avec **Érosion du rivage**, le courant transporte davantage de sable meuble. Creuse une entaille dans un banc bas et observe le chenal au jusant. La vive-eau est sauvegardée avec la plage.

## 4.0 · Évolution du littoral

Dans **La marée → Évolution du littoral**, projette le terrain sur 50 marées, six mois ou deux ans. Le calcul dans un worker repère les cellules accessibles depuis la mer à pleine eau. Il transporte le sable vers les creux en tenant compte du courant initial, des plantes, du tassement et des abris sous le vent. La projection est une estimation géomorphologique accélérée. Elle ne rejoue pas chaque vague ni la destruction des ouvrages. Elle réinitialise le niveau d’eau et les sillons. Annuler restaure l’état précédent.

En temps réel, les berges extérieures des courbes alimentent les bancs intérieurs. Le relief près du bord retarde la houle oblique. Les racines ralentissent le transport du sable. **Coup de mer** déclenche une poussée de tempête accompagnée d’une grande vague. Le réglage de destruction des constructions s’applique aussi à cet événement.

## 5.0 · De la source à la mer

[Préparer une plage en terrasses](./index.html#shape=falls&seed=42&format=20&breadth=58&cuts=3&relief=48&bends=55&springRate=6&soil=gravel&trees=1). Dans **Mes plages → Sur mesure → Cascades et terrasses**, règle le nombre de marches avec Découpe, la hauteur avec Relief, puis le débit et les méandres. La source fonctionne même sans décor. Le lit est amorcé à la création. Le profil de gravier produit des zones de résistance variable. L’écume s’accentue dans les ruptures de pente sur les profils élevés.

Le drainage local transfère une fraction de l’eau des pores saturés vers le voisin le plus bas. Le volume qui dépasse la capacité du sol ressort en surface. Les murs bloquent ce transfert. Cette approximation de surface conserve les limites du modèle à une hauteur d’eau par cellule. Dans **La marée → Évolution du littoral**, les projections d’un jour et d’une semaine utilisent deux marées par jour.
