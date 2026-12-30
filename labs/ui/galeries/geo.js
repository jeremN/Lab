'use strict'
/* Galeries : les formes et les mouvements, sans page autour. p est la position, en nombre d'images, et peut être entre deux. */
const GEO = (() => {
  const b = (v, a, c) => v < a ? a : v > c ? c : v, lisse = t => { t = b(t, 0, 1); return t * t * (3 - 2 * t) }
  /* Écart le plus court sur une boucle de n images */
  const ecart = (i, p, n) => { let d = (i - p) % n; if (d >= n / 2) d -= n; if (d < -n / 2) d += n; return d }
  /* Arc : angle et diamètre d'une image à d places de l'active */
  const arc = (d, D, R) => { const a = Math.sign(d) * Math.PI / 2 * (1 - Math.exp(-.613 * Math.abs(d))); return { x: R * (1 - Math.cos(a)), y: R * Math.sin(a), t: D * Math.exp(-1.6 * (Math.pow(d * d + .012, .55) - Math.pow(.012, .55))) } }
  /* Diagonale : les cadres se touchent presque, la grande part d'en haut à gauche et finit en bas à droite */
  const part = d => { d = Math.abs(d); return d < 1 ? 1 - .77 * d : d < 2 ? .23 * (2 - d) : 0 }
  const diagonale = (p, n, L, H, x0, g) => { const c = [], i0 = b(Math.floor(p), 0, n - 1), f = p - i0; for (let i = 0; i < n; i++) { const k = part(i - p); c.push({ l: L * k, h: H * k, y: (H - H * k) * lisse((i - p + 1) / 2), k }) } /* g : l'espace juste avant ce cadre */ c.forEach((q, i) => { q.g = i ? g * Math.min(1, q.k / .23, c[i - 1].k / .23) : 0 }); c[i0].x = x0 - f * (c[i0].l + (i0 < n - 1 ? c[i0 + 1].g : 0)); for (let i = i0 + 1; i < n; i++) c[i].x = c[i - 1].x + c[i - 1].l + c[i].g; for (let i = i0 - 1; i >= 0; i--) c[i].x = c[i + 1].x - c[i].l - c[i + 1].g; return c }
  /* Un cadre arrondi dont les bords gonflent de e pixels */
  const bombe = (L, H, m, r, e) => { const n = v => +v.toFixed(2), x = m, y = m, X = L - m, Y = H - m; return `M${n(x + r)} ${n(y)}Q${n(L / 2)} ${n(y - 2 * e)} ${n(X - r)} ${n(y)}Q${n(X)} ${n(y)} ${n(X)} ${n(y + r)}Q${n(X + 2 * e)} ${n(H / 2)} ${n(X)} ${n(Y - r)}Q${n(X)} ${n(Y)} ${n(X - r)} ${n(Y)}Q${n(L / 2)} ${n(Y + 2 * e)} ${n(x + r)} ${n(Y)}Q${n(x)} ${n(Y)} ${n(x)} ${n(Y - r)}Q${n(x - 2 * e)} ${n(H / 2)} ${n(x)} ${n(y + r)}Q${n(x)} ${n(y)} ${n(x + r)} ${n(y)}Z` }
  /* Un ressort sans rebond : k règle sa vivacité */
  class Ressort { constructor(p = 0, k = 60) { this.p = this.c = p; this.v = 0; this.k = k } get calme() { return Math.abs(this.c - this.p) < 4e-4 && Math.abs(this.v) < 4e-3 } avance(dt) { const w = Math.sqrt(this.k), n = Math.ceil(dt / .008), h = dt / n; for (let i = 0; i < n; i++) { this.v += (this.k * (this.c - this.p) - 2 * w * this.v) * h; this.p += this.v * h } if (this.calme) { this.p = this.c; this.v = 0 } } pose(c) { this.p = this.c = c; this.v = 0 } }
  return { ecart, arc, part, diagonale, bombe, Ressort, borne: b, lisse }
})()
if (typeof module !== 'undefined') module.exports = GEO
