'use strict'
/* Trois tâches de fond. Elles avancent avec le temps, se taisent, et ne remontent d'elles-mêmes que pour une question qu'elles ne peuvent pas trancher. */
const TACHES = (() => {
  const fr = v => v.toLocaleString('fr-FR', { maximumFractionDigits: 1 })
  const neuves = () => [
    { nom: 'Relire 214 fichiers', duree: 70, p: .18, dit: t => { const n = Math.round(214 * t.p); return `J’ai lu ${n} fichiers sur 214. ${t.p < .4 ? 'Rien d’anormal pour l’instant.' : 'Trois méritent ton avis.'}` },
      demande: { a: .46, q: 'Deux fichiers se contredisent sur le prix. Lequel croire\u00a0?', choix: ['Le plus récent', 'Celui qui est signé'] }, fin: t => `214 fichiers lus. Pour le prix, j’ai cru ${t.reponse ? 'celui qui est signé' : 'le plus récent'}. Trois méritent ton avis.` },
    { nom: 'Sauvegarder le disque', duree: 34, p: .32, dit: t => `${fr(38 * t.p)}\u00a0Go copiés sur 38. Tout se passe bien.`, fin: () => '38\u00a0Go copiés, puis relus. Rien à signaler.' },
    { nom: 'Traduire la notice', duree: 52, p: .08, dit: t => { const n = Math.max(1, Math.floor(22 * t.p)); return `${n} page${n > 1 ? 's traduites' : ' traduite'} sur 22.` }, fin: () => '22 pages traduites. J’ai laissé deux mots dans l’original : ils n’ont pas d’équivalent.' }]
  /* Avance d'un temps dt. Une tâche remontée s'arrête : elle t'écoute. Renvoie ce qui vient d'arriver. */
  const avance = (t, dt, dehors) => {
    if (t.fini || t.attend || dehors) return ''
    const bute = t.demande && t.reponse === undefined ? t.demande.a : 1; t.p = Math.min(bute, t.p + dt / t.duree)
    if (t.p < bute) return ''
    if (bute < 1) { t.attend = true; return 'demande' } t.fini = true; return 'fini'
  }
  const parole = t => t.attend ? t.demande.q : t.fini ? t.fin(t) : t.dit(t)
  const N = ['Aucune', 'Une', 'Deux', 'Trois']
  const ambiance = L => { const n = L.filter(t => !t.fini).length, k = L.filter(t => t.fini && !t.vu).length
    if (n) return `${N[n]} tâche${n > 1 ? 's tournent' : ' tourne'} sous le sable.${k ? ` ${N[k]} ${k > 1 ? 'ont fini et attendent' : 'a fini et attend'} sous ${k > 1 ? 'leur' : 'sa'} butte.` : ' On ne voit que le sillage.'}`
    return k ? `Plus rien ne creuse. ${N[k]} ${k > 1 ? 'buttes gardent leur' : 'butte garde son'} résultat.` : 'Le sable est immobile. Tout est fini, et tu as tout vu.' }
  return { neuves, avance, parole, ambiance }
})()
if (typeof module !== 'undefined') module.exports = TACHES
