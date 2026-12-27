'use strict'
/* Trois questions, sept étapes chacune. La réponse dépend du nombre d'anneaux : à trois, elle se trompe parfois ; à sept, elle a cherché à se contredire. */
const QUESTIONS = [
  { q: 'Est-ce que ce contrat me lie encore ?', pas: [
    ['Lire le contrat', '14 pages, signé le 3 mars 2022.'],
    ['Trouver sa durée', 'Clause 7 : trois ans.'],
    ['Voir s’il se renouvelle', 'Tout seul, sauf lettre envoyée deux mois avant.'],
    ['Fouiller les courriers', 'Une lettre de résiliation, du 20 décembre 2024.'],
    ['Vérifier qu’elle est arrivée', 'Accusé de réception signé le 23 décembre.'],
    ['Lire les avenants', 'Un seul, et il ne parle que du prix.'],
    ['Chercher à se contredire', 'Rien ne tient contre.']],
    r: { 3: 'Oui, sans doute. Il dure trois ans, puis il se renouvelle tout seul.', 5: 'A priori non. Ta lettre du 20 décembre est partie à temps, et elle est arrivée.', 7: 'Non. Il a pris fin le 3 mars 2025, et aucun avenant ne dit le contraire.' } },
  { q: 'Pourquoi les ventes baissent-elles à Lyon ?', pas: [
    ['Lire les ventes', '12 % de moins en octobre.'],
    ['Comparer aux autres villes', 'Lyon est la seule à baisser.'],
    ['Regarder autour', 'Des travaux devant l’un des magasins.'],
    ['Compter les tickets', 'Autant de tickets qu’avant.'],
    ['Suivre l’argent qui manque', 'Il arrive sous un code inconnu.'],
    ['Lire le journal des caisses', 'Deux magasins recodés le 1er octobre.'],
    ['Refaire le total', '1 % de plus, avec les deux codes.']],
    r: { 3: 'À cause des travaux, devant l’un des magasins.', 5: 'Elles ne baissent peut-être pas. Les clients sont là, mais une partie de l’argent est rangée ailleurs.', 7: 'Elles ne baissent pas. Deux magasins ont changé de code le 1er octobre, et Lyon gagne 1 %.' } },
  { q: 'Quel train prendre pour arriver avant midi ?', pas: [
    ['Lire les horaires', 'Départs à 8 h 14, 9 h 02 et 9 h 46.'],
    ['Calculer les arrivées', '10 h 58, 11 h 44 et 12 h 30.'],
    ['Garder le plus tardif', '9 h 02, arrivée à 11 h 44.'],
    ['Ajouter la marche', 'Vingt minutes depuis la gare.'],
    ['Relire l’invitation', 'À midi, la porte ferme.'],
    ['Regarder les retards', 'Jamais plus de dix minutes à 8 h 14.'],
    ['Vérifier les places', 'Il en reste onze.']],
    r: { 3: 'Celui de 9 h 02. Il arrive à 11 h 44.', 5: 'Celui de 8 h 14. Avec le suivant et vingt minutes de marche, tu trouverais porte close à 12 h 04.', 7: 'Celui de 8 h 14. Il reste onze places, et même en retard tu serais là avant midi.' } }]
const NIVEAUX = [3, 5, 7]
if (typeof module !== 'undefined') module.exports = { QUESTIONS, NIVEAUX }
