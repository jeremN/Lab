# Faubourgs 1.3 · Le conseil des rives

[Ouvrir le bourg](./index.html). Touche la barre des ressources pour affecter les foyers à la culture, à la pêche, au commerce ou au bois. En mode automatique, la proximité d’un lieu de travail oriente leur choix. Les maisons, les chemins et les jardins se placent librement. Les grands travaux consomment du bois et des écus.

**Passer un jour** applique la récolte, la consommation, le vieillissement et les arrivées. **Vie autonome** fait avancer les jours toutes les 30 secondes lorsque le jeu est visible, hors menus. Ajoute une halle pour les caravanes et les fêtes, un débarcadère près de la rivière pour la pêche, un aqueduc pour les cultures ou un grand édifice pour le moral. Les trajets des personnages et des véhicules illustrent l’économie. La production est calculée par foyer chaque jour.

Le projet réutilise les scripts de Clairière et de Clairière Next. Il utilise son propre dossier, son propre cache hors ligne et le préfixe de sauvegarde `faubourgs-`. Après modification du moteur partagé, régénérer les inventaires avec `python3 offline.py` depuis la racine.

## 1.3 · Du champ au fournil

Dans **Conseil des rives → Terres du bourg**, choisis Habitat, Cultures ou Forêt. Glisse sur un sol sec pour peindre des parcelles. Un foyer qui travaille le bois gagne une unité supplémentaire par jour si une forêt est accessible. Quand toutes les maisons sont occupées, le conseil peut bâtir une maison par jour sur une parcelle libre et sèche pour 4 bois, avec un moral de 55 % et des provisions suffisantes.

Pour produire du pain, peins une parcelle de cultures, place un moulin et construis un fournil. Affecte un foyer aux cultures. Hors hiver, ce foyer récolte deux unités de blé par jour. Le moulin transforme jusqu’à trois unités le lendemain. Le fournil consomme un bois par fournée et produit deux pains par unité de farine le jour suivant. Le pain rejoint les vivres.

Les livraisons cherchent un trajet à sec ou un passage par un pont ouvert. Après trois passages, un chemin apparaît. Les charrettes montrent les dernières livraisons. La recherche de trajet accepte un seul pont par liaison et ne contourne pas les bâtiments.
