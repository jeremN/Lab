'use strict'
/* Déplie : la carte selon la hauteur de son bord haut dans l'écran (0 en haut, 1 en bas). */
const PLI = (() => {
  const b = (v, a, c) => v < a ? a : v > c ? c : v, HAUT = .52, BAS = .8
  const ouvre = t => { const k = 1 - b((t - HAUT) / (BAS - HAUT), 0, 1); return k * k * (3 - 2 * k) }
  const carte = (k, W) => { const m = W < 700 ? .07 : .106; return { marge: W * m * (1 - k), rayon: 22 * Math.min(1, (1 - k) * 2.2), glisse: (1 - k) * Math.min(46, W * .05), taille: .94 + .06 * k } }
  return { ouvre, carte, HAUT, BAS, borne: b }
})()
if (typeof module !== 'undefined') module.exports = PLI
