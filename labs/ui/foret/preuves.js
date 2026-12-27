'use strict'
/* Le raisonnement, sans dessin. Chaque source pousse une hypothèse ou la freine ; une déduction ne vaut que si sa source tient.
   La somme des poids passe dans une sigmoïde : c'est la confiance. Contester une source la retire, et tout se recalcule. */
const PREUVES = (() => {
  const H = [
    { nom: 'La pompe est usée', court: 'la pompe', base: .2 },
    { nom: 'Le filtre est bouché', court: 'le filtre', base: 0 },
    { nom: 'La vanne est fermée', court: 'la vanne', base: .3 },
    { nom: 'Le puits baisse', court: 'le puits', base: 0 }]
  const S = [
    { d: 'Facture du 12 avril', t: 'Pompe neuve, posée et garantie.', p: { 0: -2.4 }, suite: { t: 'Une pompe neuve ne s’use pas en huit mois.', p: { 0: -.8 } } },
    { d: 'Le voisin', t: 'Elle fait un drôle de bruit depuis lundi.', p: { 0: 1.2, 1: .6 } },
    { d: 'Manomètre, ce matin', t: '1,2 bar avant le filtre, 0,3 après.', p: { 1: 2.2 }, suite: { t: 'La pression tombe au filtre, pas avant.', p: { 1: .8, 2: -.6 } } },
    { d: 'Photo de mars', t: 'La cartouche était déjà brune.', p: { 1: .9 } },
    { d: 'Robinet du jardin', t: 'Un filet d’eau passe encore.', p: { 2: -2.3, 1: .5 }, suite: { t: 'Une vanne fermée couperait tout.', p: { 2: -1 } } },
    { d: 'Relevé du puits, août 2024', t: 'Niveau 40 cm sous la normale.', p: { 3: .8 }, suite: { t: 'Un relevé si vieux ne prouve plus grand-chose.', p: { 3: -.5 } } },
    { d: 'Pluviomètre', t: '62 mm tombés en novembre.', p: { 3: -.6 } }]
  /* Tout ce qui pèse sur l'hypothèse h, sources et déductions : [source, est-ce une déduction, poids] */
  const pesent = h => S.flatMap((s, i) => [[i, false, s.p[h] || 0], [i, true, s.suite?.p[h] || 0]]).filter(x => x[2])
  const juge = conteste => {
    const c = H.map((h, i) => { const x = pesent(i).reduce((a, [s, , p]) => a + (conteste.has(s) ? 0 : p), h.base); return 1 / (1 + Math.exp(-x)) })
    const rang = c.map((v, i) => i).sort((a, b) => c[b] - c[a]), [un, deux] = rang, net = c[un] >= .6 && c[un] - c[deux] >= .1
    return { c, un, deux, net, etat: c.map((v, i) => v < .28 ? 'ecartee' : net && i === un ? 'retenue' : 'possible') }
  }
  const N = ['aucune', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept'], maj = t => t[0].toUpperCase() + t.slice(1)
  const conclut = (conteste, j = juge(conteste)) => {
    if (j.net) {
      const n = pesent(j.un).filter(([s, d, p]) => !d && p > 0 && !conteste.has(s)).length, d = pesent(j.un).some(([s, d, p]) => d && p > 0 && !conteste.has(s))
      return `${H[j.un].nom}. ${n ? `${maj(N[n])} source${n > 1 ? 's le disent' : ' le dit'}${d ? ', une déduction les appuie' : ''}.` : 'Aucune source ne le dit, il ne reste que cette piste.'}`.replace(/(Une source le dit), une déduction les appuie/, '$1, une déduction l’appuie')
    }
    if (j.c[j.un] < .6) return 'Je ne sais plus. Rien ne tient assez pour trancher.'
    return `J’hésite entre ${H[j.un].court} et ${H[j.deux].court}. Il me manque une preuve.`
  }
  return { H, S, pesent, juge, conclut }
})()
if (typeof module !== 'undefined') module.exports = PREUVES
