'use strict'
/* Maquette : une vraie 3D sans perspective. X part vers le bas à droite, Y vers le bas à gauche, Z monte. */
const ISO = (() => {
  const T0 = Math.PI / 4, P0 = Math.atan(Math.SQRT1_2), b = (v, a = 0, c = 1) => v < a ? a : v > c ? c : v, L = (a, c, v) => { v = b((v - a) / (c - a)); return v * v * (3 - 2 * v) }
  class Vue {
    constructor(x, y, k = 1) { Object.assign(this, { x, y, k }); this.tourne(0, 0) }
    tourne(t, p) { this.ct = Math.cos(T0 + t); this.st = Math.sin(T0 + t); this.sp = Math.sin(P0 + p); this.cp = Math.cos(P0 + p) }
    pt(X, Y, Z = 0) { return [this.x + this.k * (X * this.ct - Y * this.st), this.y + this.k * ((X * this.st + Y * this.ct) * this.sp - Z * this.cp)] }
    /* le point du sol sous un point de l'écran */
    sol(x, y) { const a = (x - this.x) / this.k, c = (y - this.y) / this.k / this.sp; return [a * this.ct + c * this.st, -a * this.st + c * this.ct] }
  }
  /* Une boîte centrée en X, Y, posée à la hauteur z : seules trois faces se voient */
  const boite = (v, X, Y, z, a, c, h) => { const p = (i, j, k) => v.pt(X + i * a / 2, Y + j * c / 2, z + k * h); const A = p(-1, -1, 1), B = p(1, -1, 1), C = p(1, 1, 1), D = p(-1, 1, 1), b1 = p(1, -1, 0), c1 = p(1, 1, 0), d1 = p(-1, 1, 0); return { haut: [A, B, C, D], gauche: [D, C, c1, d1], droite: [C, B, b1, c1], tour: [A, B, b1, c1, d1, D], fond: p(-1, -1, 0) } }
  const dans = (P, x, y) => { let d = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [a, c] = P[i], [e, f] = P[j]; if ((c > y) !== (f > y) && x < (e - a) * (y - c) / (f - c) + a) d = !d } return d }
  /* un ressort qui va vers sa cible sans jamais s'emballer */
  const ressort = (s, but, dt, k = 170, f = 20) => { const n = Math.max(1, Math.ceil(dt / .008)), h = dt / n; for (let i = 0; i < n; i++) { s.v += ((but - s.x) * k - s.v * f) * h; s.x += s.v * h } return s.x }
  /* Le flux : quatre étapes à la suite, puis un repos. e = étape en cours, p = son avancée */
  const DUREE = [.02, .84, .31, .12], JOUE = [.9, 2.6, 1.5, 1.2], REPOS = 2.4, TOUR = JOUE.reduce((a, c) => a + c) + REPOS
  const flux = t => { t = ((t % TOUR) + TOUR) % TOUR; for (let i = 0; i < 4; i++) { if (t < JOUE[i]) return { e: i, p: t / JOUE[i] }; t -= JOUE[i] } return { e: 4, p: t / REPOS } }
  const VOLUMES = { sept: { v: [.9, 1.8, 1.6, 3.1, 2.4, 1.1, 1.5], n: ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'], t: 'Passages cette semaine', p: '+18 %' }, trente: { v: [5.8, 7.2, 6.1, 8.4, 7.7, 6.6, 7.1], n: ['du 1 au 4', 'du 5 au 8', 'du 9 au 12', 'du 13 au 17', 'du 18 au 21', 'du 22 au 25', 'du 26 au 30'], t: 'Passages ce mois-ci', p: '+11 %' } }
  const somme = v => Math.round(v.reduce((a, c) => a + c) * 10) / 10, fr = (n, d = 1) => n.toFixed(d).replace('.', ',')
  const PASSAGES = [{ n: 4821, d: [.12, .84, .31, .05] }, { n: 4820, d: [.1, .42, .55, .07] }, { n: 4819, d: [.16, .61, .24, .05] }], NOMS = ['lire', 'trier', 'rédiger', 'envoyer']
  const cascade = d => { const n = d.reduce((a, c) => a + c); let x = 0; return d.map(l => { const o = [x / n, l / n]; x += l; return o }) }
  return { Vue, boite, dans, ressort, flux, DUREE, JOUE, TOUR, VOLUMES, somme, fr, PASSAGES, NOMS, cascade, borne: b, lisse: L }
})()
if (typeof module !== 'undefined') module.exports = ISO
