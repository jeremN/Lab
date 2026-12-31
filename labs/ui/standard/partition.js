'use strict'
/* Standard : ce que joue chaque carte à l'instant t d'une boucle de dix secondes. Aucun dessin ici. */
const PARTITION = (() => {
  const TOUR = 10, b = (v, a = 0, c = 1) => v < a ? a : v > c ? c : v, L = (a, c, v) => { v = b((v - a) / (c - a)); return v * v * (3 - 2 * v) }, mod = (v, n) => ((v % n) + n) % n
  /* arrivée souple, avec un rien de dépassement */
  const pose = (a, c, v) => { v = b((v - a) / (c - a)); return 1 - Math.pow(1 - v, 3) * (1 - 1.1 * v) }, vie = (t, a, z, d = .5) => ({ o: L(a, a + d * .8, t) * (1 - L(z, z + .35, t)), p: pose(a, a + d, t) })
  const latence = t => ({ moi: vie(t, .3, 9), points: L(1.25, 1.5, t) * (1 - L(2.35, 2.6, t)), halo: L(1.45, 1.95, t) * (1 - .8 * L(2.1, 3.4, t)) * (1 - L(9.1, 9.4, t)), agent: vie(t, 1.85, 9.15), reponse: vie(t, 2.45, 9.25, .6) })
  /* la lumière descend le long du visage, deux fois par boucle */
  const voix = t => { const u = mod(t, 5); return { v: -.06 + 1.12 * L(0, 3.5, u), f: L(0, .5, u) * (1 - L(3, 3.8, u)), souffle: .5 + .5 * Math.sin((u / 5 - .12) * 2 * Math.PI) } }
  const visage = t => { const u = mod(t, 5) - 1.8, n = L(0, 1.35, u); return { y: n, f: L(0, .3, u) * (1 - L(1.15, 1.6, u)), bras: b(u / 1.5) , vif: L(.05, .3, u) * (1 - L(1.1, 1.6, u)), doute: L(.15, .45, u) * (1 - L(1.15, 1.5, u)) } }
  const relais = t => { const u = mod(t, 5) - 2, cote = mod(t, TOUR) < 5 ? 0 : 1; return { cote, p: b(u / 1.35), la: u > 0 && u < 1.42 ? L(0, .18, u) * (1 - L(1.32, 1.42, u)) : 0, onde: b((u - 1.35) / .95) } }
  const anneau = t => { const u = mod(t, 5); return { a: 270 * b((u - .25) / 4.4), f: L(.25, .7, u) * (1 - L(4.25, 4.75, u)), efface: L(2.15, 2.5, u) * (1 - L(2.86, 2.87, u)), trace: u < 2.5 ? 1 : L(2.86, 3.3, u), halo: L(3, 3.35, u) * (1 - L(3.5, 4.4, u)) } }
  const DEB = .5, FIN = 8.7, lecture = t => b((t - DEB) / (FIN - DEB)), instant = x => DEB + b(x) * (FIN - DEB)
  const dits = t => ({ agent: vie(t, .9, 9.2), elle: vie(t, 4, 9.2, .6), onde: 1 - .75 * L(9.1, 9.5, t) * (1 - L(9.75, 10, t)), tete: L(DEB - .2, DEB, t) * (1 - L(8.9, 9.2, t)) })
  /* les bosses de la voix, toujours les mêmes */
  const bosse = i => { const e = .5 + .5 * Math.sin(i * .72 - 1.3), g = .55 + .45 * Math.sin(i * .19 + .9); return b(.1 + .9 * e * e * g + .08 * Math.sin(i * 2.9), .1, 1) }
  /* la demi-largeur du visage, du sommet du crâne (0) au menton (1) */
  const tete = v => { v = b(v); if (v < .43) return Math.pow(1 - ((.43 - v) / .43) ** 2, .47); return Math.pow(1 - Math.pow(b((v - .43) / .57), 1.75), .55) }
  /* le chemin d'un appel : le tronc, la barre, puis la descente vers la personne */
  const chemin = (p, cote) => { const s = cote ? 1 : -1, x = 214 + 80 * s, l = [24, 70, 15.7, 14], n = l.reduce((a, c) => a + c); let d = b(p) * n; if (d < l[0]) return [214, 170 + d]; d -= l[0]; if (d < l[1]) return [214 + d * s, 194]; d -= l[1]; if (d < l[2]) { const a = d / l[2] * Math.PI / 2; return [x - 10 * s + 10 * s * Math.sin(a), 204 - 10 * Math.cos(a)] } d -= l[2]; return [x, 204 + d] }
  return { TOUR, latence, voix, visage, relais, anneau, lecture, instant, dits, bosse, tete, chemin, borne: b, lisse: L, mod }
})()
if (typeof module !== 'undefined') module.exports = PARTITION
