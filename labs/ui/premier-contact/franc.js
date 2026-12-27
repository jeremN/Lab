'use strict'
/* L'avis, sans interface : trois réponses donnent une phrase, puis un verdict. Des règles, pas une IA. */
const FRANC = (() => {
  const QUESTIONS = [
    { cle: 'etat', q: 'Où en est le design de ton produit\u00a0?', o: [['solide', 'Solide, on le tient', 'Le design tient la route.'], ['glisse', 'Il glisse à chaque livraison', 'Le design glisse à chaque livraison.'], ['rustine', 'Un patchwork, maintenant', 'C’est devenu un patchwork.'], ['ia', 'Fait par une IA, il manque un œil', 'Une IA l’a fait, et il manque un œil.'], ['zero', 'Presque pas de design encore', 'On part presque de zéro.']] },
    { cle: 'cout', q: 'Qu’est-ce que ça te coûte\u00a0?', o: [['lent', 'On livre moins vite', 'Ça vous ralentit.'], ['perdus', 'Les gens se perdent', 'Les gens s’y perdent.'], ['pire', 'Chaque ajout aggrave les choses', 'Chaque ajout aggrave les choses.'], ['rien', 'Rien pour l’instant', 'Ça ne coûte rien pour l’instant.'], ['autre', 'Autre chose', '']] },
    { cle: 'besoin', q: 'De quoi as-tu besoin\u00a0?', plusieurs: true, o: [['systeme', 'Un design system', 6], ['mvp', 'Un MVP', 6], ['cle', 'Une fonction clé', 2], ['neuf', 'Un coup de neuf', 3], ['audit', 'Un audit UX', 1], ['saispas', 'Je ne sais pas encore', 0]] }]
  const DETAILS = [
    { cle: 'nom', q: 'Comment tu t’appelles\u00a0?', p: 'Ton prénom…', t: 'text', auto: 'given-name' },
    { cle: 'mail', q: 'Où est-ce que je te réponds\u00a0?', p: 'toi@exemple.fr', t: 'email', auto: 'email' },
    { cle: 'quand', q: 'C’est pour quand\u00a0?', o: [['semaine', 'Cette semaine'], ['mois', 'D’ici un mois ou deux'], ['calme', 'Rien ne presse']] }]
  const TOUT = [...QUESTIONS, ...DETAILS], option = (cle, v) => TOUT.find(q => q.cle === cle).o.find(o => o[0] === v)
  const liste = l => l.length < 2 ? l.join('') : l.slice(0, -1).join(', ') + ' et ' + l[l.length - 1], mini = s => s[0].toLowerCase() + s.slice(1), net = s => String(s || '').trim().replace(/\s+/g, ' ')
  /* Ce qu'on affiche dans le résumé pour une réponse */
  const dit = (cle, r) => { const v = r[cle]; if (cle === 'cout' && v === 'autre') return net(r.autre); if (Array.isArray(v)) return liste(v.map((x, i) => i ? mini(option(cle, x)[1]) : option(cle, x)[1])); return TOUT.find(q => q.cle === cle).o ? option(cle, v)[1] : net(v) }
  const echo = r => {
    const c = r.cout === 'autre' ? `Et il y a ça\u00a0: «\u00a0${net(r.autre).replace(/[.\s]+$/, '')}\u00a0».` : option('cout', r.cout)[2], b = r.besoin.includes('saispas') ? 'Le besoin, on le cherchera ensemble.' : `Il te faut donc ${liste(r.besoin.map(x => mini(option('besoin', x)[1])))}.`
    return `${option('etat', r.etat)[2]} ${c} ${b}`
  }
  const semaines = r => r.besoin.reduce((a, x) => a + option('besoin', x)[2], 0)
  const enSemaines = n => n > 7 ? `${['deux', 'trois', 'quatre', 'cinq'][Math.round(n / 4) - 2]} mois` : n === 1 ? 'une semaine' : `${['', '', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept'][n]} semaines`
  /* Le verdict franc : oui, peut-être ou non */
  const avis = r => {
    const n = semaines(r), nom = net(r.nom), format = n <= 2 ? 'Un sprint' : n <= 7 ? 'Un projet' : 'Dans ton équipe', duree = `environ ${enSemaines(n)}`
    if (r.etat === 'solide' && r.cout === 'rien') return { v: 'non', titre: 'Pas besoin de moi', duree: '', texte: `Franchement, ${nom}, tu n’as pas besoin de moi. Ton design tient et rien ne coince. Garde ton budget.` }
    if (r.besoin.length > 3) return { v: 'peut', titre: 'Trop pour une personne', duree, texte: `${nom}, c’est trop pour une seule personne. Garde les deux choses qui te coûtent le plus, et là je peux t’aider.` }
    if (r.besoin.includes('saispas')) return { v: 'peut', titre: 'Un échange d’abord', duree: 'une heure', texte: `Je ne sais pas encore, ${nom}, et toi non plus. On en parle une heure. Si je ne sers à rien, je te le dirai.` }
    if (r.quand === 'semaine' && n > 1) return { v: 'peut', titre: 'Pas cette semaine', duree, texte: `Oui, ${nom}, mais pas pour cette semaine. Il faut ${duree} pour bien le faire. Si tu peux attendre, je suis là.` }
    return { v: 'oui', titre: format, duree, texte: `Oui, ${nom}, je suis la bonne personne. ${r.etat === 'ia' ? 'Je garde ce que l’IA a réussi et je reprends le reste.' : r.cout === 'lent' || r.cout === 'pire' ? 'On répare d’abord ce qui vous freine.' : r.cout === 'perdus' ? 'On commence par regarder où les gens se perdent.' : 'On commence petit, et on avance.'} Compte ${duree}.` }
  }
  const mail = s => /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/.test(net(s))
  const resume = r => [...QUESTIONS, ...DETAILS].map(q => `${q.q} ${dit(q.cle, r)}`).concat(avis(r).texte).join('\n')
  return { QUESTIONS, DETAILS, dit, echo, semaines, avis, mail, net, resume }
})()
if (typeof module !== 'undefined') module.exports = FRANC
