'use strict'
/* Lever : où se trouve le bord de la planète selon le défilement p, de 0 à 1. Les hauteurs sont en part d'écran, 0 tout en haut. */
const COURSE = (() => {
  const b = (v, a, c) => v < a ? a : v > c ? c : v, A = [0, .34], C = [.52, .93], part = (p, [a, c]) => b((p - a) / (c - a), 0, 1)
  /* sens 1 : la planète est en bas et monte ; sens −1 : elle est en haut et s'en va */
  const bord = p => p < (A[1] + C[0]) / 2 ? { sens: 1, y: .76 - .80 * part(p, A), nuit: part(p, A) === 1 } : { sens: -1, y: 1.26 - 1.258 * part(p, C), nuit: part(p, C) === 0 }
  /* La courbure s'aplatit quand le bord approche du haut : on descend vers la planète */
  const fleche = (y, W, H) => Math.max(.003 * H, Math.min(.24 * H, .27 * W) * (y > .76 ? 1 + (y - .76) * .5 : .08 + .92 * Math.max(0, y) / .76))
  const rayon = (f, W) => (W * W / 4 + f * f) / (2 * f)
  const halo = (y, W, H) => Math.min(H, W * 1.15) * (.32 - .06 * b(y, 0, 1))
  const textes = p => [p < A[1], p > .37 && p < .62, p > .765]
  return { bord, fleche, rayon, halo, textes, borne: b }
})()
if (typeof module !== 'undefined') module.exports = COURSE
