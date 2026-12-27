'use strict'
/* L'hérédité, sans dessin. Une personne a 22 paires de chromosomes. Pour chaque enfant, un parent recoupe ses deux copies et n'en donne qu'une.
   On suit chaque fragment jusqu'à son ancêtre : c'est de là que viennent toutes les parts affichées. */
const GENES = (() => {
  const LONG = [248, 242, 198, 190, 182, 171, 159, 145, 138, 134, 135, 133, 114, 107, 102, 90, 83, 80, 59, 64, 47, 51], TOTAL = LONG.reduce((a, b) => a + b)   // tailles réelles, en millions de lettres
  const COUPES = { f: 42, m: 26 }   // recoupes par enfant, en moyenne : une mère recoupe plus qu'un père
  /* Un seul gène par trait : c'est simplifié, mais la place et la règle sont les vraies */
  const TRAITS = [
    { cle: 'roux', nom: 'Cheveux roux', c: 15, u: .99, deux: true, a: g => g === 'f' ? 'rousse' : 'roux', etre: 'd’être roux', n: ['n’est roux', '', 'sont roux'] },
    { cle: 'o', nom: 'Groupe O', c: 8, u: .96, deux: true, a: () => 'du groupe O', etre: 'd’être du groupe O', n: ['n’est du groupe O', 'est du groupe O', 'sont du groupe O'] },
    { cle: 'lait', nom: 'Digère le lait', c: 1, u: .56, deux: false, a: () => 'à l’aise avec le lait', etre: 'de digérer le lait', n: ['ne digère le lait', 'digère le lait', 'digèrent le lait'] }]
  const ANCETRES = []   // allèles des deux copies de chaque ancêtre
  let serie = 0
  const ancetre = (nom, g, alleles) => { const f = ANCETRES.push(alleles) - 1; return { id: serie++, nom, g, f, copies: [0, 1].map(h => LONG.map(() => [[1, f, h]])) } }
  const poisson = (l, r) => { const L = Math.exp(-l); let k = 0, p = 1; do { k++; p *= r() } while (p > L); return k - 1 }
  const gamete = (p, r) => LONG.map((l, c) => {
    const n = poisson(COUPES[p.g] * l / TOTAL, r), coupes = Array.from({ length: n }, r).sort((a, b) => a - b).concat(1), out = []; let h = r() < .5 ? 0 : 1, de = 0
    for (const fin of coupes) { for (const [f, a, b] of p.copies[h][c]) { if (f <= de) continue; const e = Math.min(f, fin), d = out[out.length - 1]; if (d && d[1] === a && d[2] === b) d[0] = e; else out.push([e, a, b]); if (f >= fin) break } de = fin; h = 1 - h } return out
  })
  const enfant = (mere, pere, nom, g, r) => ({ id: serie++, nom, g, mere, pere, copies: [gamete(mere, r), gamete(pere, r)] })
  const origine = (p, h, c, u) => p.copies[h][c].find(s => u <= s[0])
  const parts = p => { const m = new Map(); for (const k of p.copies) k.forEach((segs, c) => { let d = 0; for (const [f, a] of segs) { m.set(a, (m.get(a) || 0) + (f - d) * LONG[c] / TOTAL / 2); d = f } }); return m }
  const alleles = (p, t) => [0, 1].map(h => { const [, a, b] = origine(p, h, t.c, t.u); return ANCETRES[a][t.cle]?.[b] || 0 })
  const etat = (p, t) => { const n = alleles(p, t).reduce((a, b) => a + b); return n === 2 || n && !t.deux ? 'visible' : n ? 'cache' : 'absent' }
  /* La chance du prochain enfant, exacte : chaque parent donne l'une de ses deux copies au hasard */
  const chance = (m, p, t) => { const a = alleles(m, t).reduce((x, y) => x + y) / 2, b = alleles(p, t).reduce((x, y) => x + y) / 2; return t.deux ? a * b : 1 - (1 - a) * (1 - b) }
  const enMots = c => c === 0 ? 'aucune chance' : c === 1 ? 'toutes les chances' : { .25: '1 chance sur 4', .5: '1 chance sur 2', .75: '3 chances sur 4' }[c]
  const de = n => /^[AEIOUYÉÈÊÂÎH]/i.test(n) ? 'd’' + n : 'de ' + n
  return { LONG, TOTAL, TRAITS, ANCETRES, ancetre, gamete, enfant, origine, parts, alleles, etat, chance, enMots, de }
})()
if (typeof module !== 'undefined') module.exports = GENES
