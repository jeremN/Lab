'use strict'
/* Attaches : la forme des languettes. Tout est en pixels ; a est la demi-largeur du cou, r l'arrondi qui le raccorde. */
const LIENS = (() => {
  const b = (v, a, c) => v < a ? a : v > c ? c : v, n = v => +v.toFixed(2)
  /* Plus on écarte, plus le cou s'amincit ; au-delà de la limite il n'existe plus */
  const cou = (g, o) => b(o.large - (g - o.repos) * (o.large - o.fin) / (o.casse - o.repos), 0, o.max)
  /* Deux bords plats en y0 et y1, centrés en c0 et c1 */
  const pont = (c0, y0, c1, y1, a, r) => { const g = y1 - y0; r = Math.min(r, g / 2); const m = Math.max(0, g / 2 - r) * .55, p = (s, k) => { const x0 = c0 + s * a, x1 = c1 + s * a; return k ? [[x0 + s * r, y0], [x0, y0], [x0, y0 + r], [x0, y0 + r + m], [x1, y1 - r - m], [x1, y1 - r], [x1, y1], [x1 + s * r, y1]] : 0 }, d = p(1, 1), q = p(-1, 1).reverse(), t = v => v.map(n).join(' '); return `M${t(d[0])}Q${t(d[1])} ${t(d[2])}C${t(d[3])} ${t(d[4])} ${t(d[5])}Q${t(d[6])} ${t(d[7])}V${n(y1 + 1)}H${n(q[0][0])}V${n(y1)}Q${t(q[1])} ${t(q[2])}C${t(q[3])} ${t(q[4])} ${t(q[5])}Q${t(q[6])} ${t(q[7])}V${n(y0 - 1)}H${n(d[0][0])}Z` }
  /* La bosse qui reste après la rupture ; s = 1 vers le bas, −1 vers le haut */
  const bosse = (c, y, a, r, s) => a < .2 ? '' : `M${n(c + a + r)} ${n(y)}Q${n(c + a)} ${n(y)} ${n(c + a)} ${n(y + s * r)}A${n(a)} ${n(a)} 0 0 ${s > 0 ? 1 : 0} ${n(c - a)} ${n(y + s * r)}Q${n(c - a)} ${n(y)} ${n(c - a - r)} ${n(y)}V${n(y - s)}H${n(c + a + r)}Z`
  /* Raccord entre un bout rond (centre y, rayon R) et un cou : où quitter le rond, où rejoindre le cou */
  const conge = (R, a, r) => { const X = a + r, Y = Math.sqrt(Math.max(0, (R + r) ** 2 - X * X)); return { x: X * R / (R + r), y: Y * R / (R + r), f: Y } }
  /* L'étiquette : deux gélules et un cou. Le talon a sa propre forme. bas = hauteur du talon, ou nul s'il est parti. */
  const etiquette = (o, talon) => {
    const { c, R, h, a, r } = o, k = conge(R, a, r), y1 = h[0] + R, y2 = h[1] - R, y3 = h[2] + R, y4 = h[3] - R, P = [[c - R, y1, 'M']], A = (x, y, q, s) => `A${n(q)} ${n(q)} 0 0 ${s} ${n(x)} ${n(y)}`
    let d = `M${n(c - R)} ${n(y1)}` + A(c + R, y1, R, 1) + `V${n(y2)}` + A(c + k.x, y2 + k.y, R, 1) + A(c + a, y2 + k.f, r, 0) + `V${n(Math.max(y2 + k.f, y3 - k.f))}` + A(c + k.x, y3 - k.y, r, 0) + A(c + R, y3, R, 1) + `V${n(y4)}`
    const t = talon
    if (t.a > .2) { const q = conge(R, t.a, t.r), x = c + (t.dx || 0); d += A(c + q.x, y4 + q.y, R, 1) + A(c + t.a, y4 + q.f, t.r, 0); if (t.relie) { const yb = Math.max(y4 + q.f + .5, t.y - t.r), m = (yb - y4 - q.f) * .5; d += `C${n(c + t.a)} ${n(y4 + q.f + m)} ${n(x + t.a)} ${n(yb - m)} ${n(x + t.a)} ${n(yb)}` + `Q${n(x + t.a)} ${n(t.y)} ${n(x + t.a + t.r)} ${n(t.y)}V${n(t.y + 1)}H${n(x - t.a - t.r)}V${n(t.y)}Q${n(x - t.a)} ${n(t.y)} ${n(x - t.a)} ${n(yb)}` + `C${n(x - t.a)} ${n(yb - m)} ${n(c - t.a)} ${n(y4 + q.f + m)} ${n(c - t.a)} ${n(y4 + q.f)}` } else d += A(c - t.a, y4 + q.f, t.a, 1); d += A(c - q.x, y4 + q.y, t.r, 0) + A(c - R, y4, R, 1) } else d += A(c - R, y4, R, 1)
    return d + `V${n(y3)}` + A(c - k.x, y3 - k.y, R, 1) + A(c - a, y3 - k.f, r, 0) + `V${n(Math.min(y2 + k.f, y3 - k.f))}` + A(c - k.x, y2 + k.y, r, 0) + A(c - R, y2, R, 1) + 'Z'
  }
  /* Ressort : k sa force, z son amortissement (1 = sans rebond) */
  class Ressort { constructor(p = 0, k = 200, z = 1) { this.p = this.c = p; this.v = 0; this.k = k; this.z = z } get calme() { return Math.abs(this.c - this.p) < .02 && Math.abs(this.v) < .2 } avance(h) { this.v += (this.k * (this.c - this.p) - 2 * this.z * Math.sqrt(this.k) * this.v) * h; this.p += this.v * h } pose() { this.p = this.c; this.v = 0 } }
  return { borne: b, cou, pont, bosse, conge, etiquette, Ressort }
})()
if (typeof module !== 'undefined') module.exports = LIENS
