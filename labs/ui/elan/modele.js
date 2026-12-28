'use strict'
/* Élan : deviner où va la souris avant qu'elle n'arrive.
   Un réseau minuscule regarde le geste, pas le contenu. Il note chaque cible avec les mêmes neuf indices, puis les notes sont mises en concurrence. */
const ELAN = (() => {
  const TAILLES = [9, 12, 8, 1], CHARGE = 500 /* ms, durée simulée d'un chargement */, SEUIL = .45, PAS = 16, OUBLI = 1500 /* ms avant de jeter un album que plus rien ne vise */
  const INDICES = ['direction', 'écart', 'distance', 'dessus', 'freinage', 'chemin fait', 'délai', 'virage', 'accélère']
  const NB = TAILLES.slice(1).reduce((s, n, i) => s + n * (TAILLES[i] + 1), 0), borne = (v, a, b) => v < a ? a : v > b ? b : v

  /* ---- le geste : ce que la main vient de faire ---- */
  class Geste {
    constructor() { this.pts = []; this.repos = 0; this.vide() }
    vide() { this.o = null; this.vmax = 0; this.u = [0, 0]; this.pu = [0, 0]; this.v = 0; this.pv = 0; this.tv = 0; this.a = 0; this.tour = 0; this.calme = 0 }
    bouge(x, y, t) {
      const p = this.pts, d = p[p.length - 1]
      if (d && t - d[2] > 90) { this.vide(); p.length = 0 }   // une vraie pause : un nouveau geste commence
      if (!this.o) this.o = [d ? d[0] : x, d ? d[1] : y]
      p.push([x, y, t]); while (p.length > 2 && t - p[0][2] > 140) p.shift()
    }
    /* L'état de la main à l'instant t. La vitesse retombe d'elle-même quand plus rien ne bouge. */
    etat(t) {
      const p = this.pts, d = p[p.length - 1]; if (!d) return null
      let i = p.length - 1; while (i > 0 && t - p[i - 1][2] < 56) i--
      const q = p[i > 0 ? i - 1 : 0], dt = Math.max(16, t - q[2]), dx = d[0] - q[0], dy = d[1] - q[1], l = Math.hypot(dx, dy), v = l / dt
      /* Un doigt posé tremble toujours un peu : c'est la lenteur qui dit l'arrêt, pas le silence. Au redémarrage, un nouveau geste commence. */
      if (v < .045) { if (!this.calme) this.calme = t } else { if (this.calme && t - this.calme > 80) { this.vide(); this.o = [q[0], q[1]] } this.calme = 0 }
      if (l > 1.5) { const u = [dx / l, dy / l], tour = this.u[0] || this.u[1] ? this.u[0] * u[1] - this.u[1] * u[0] : 0; this.tour += (borne(tour * 6, -1, 1) - this.tour) * .4; this.u = u } else this.tour *= .8
      if (t - this.tv >= 12) { this.a += (borne((v - this.pv) / (t - this.tv) * 90 / Math.max(.25, this.vmax), -1, 1) - this.a) * .5; this.pv = v; this.tv = t }
      this.vmax = Math.max(this.vmax, v); this.v = v
      return { x: d[0], y: d[1], u: this.u, v, vmax: Math.max(.05, this.vmax), a: this.a, tour: this.tour, pose: this.calme ? t - this.calme : 0, fait: Math.hypot(d[0] - this.o[0], d[1] - this.o[1]) }
    }
  }
  /* Les neuf indices d'une cible c = {x, y, s} (centre et côté) pour l'état e */
  const indices = (e, c, f = new Float32Array(9), k = 0) => {
    const dx = c.x - e.x, dy = c.y - e.y, d = Math.hypot(dx, dy), S = c.s, m = Math.min(1, e.v / .12), cos = d > 1 ? (dx * e.u[0] + dy * e.u[1]) / d : 1, cr = e.u[0] * dy - e.u[1] * dx, bord = Math.max(Math.abs(dx), Math.abs(dy)) - S / 2
    f[k] = cos * m; f[k + 1] = Math.min(4, Math.abs(cr) / S) * .5 * m; f[k + 2] = Math.log2(1 + d / S) * .6; f[k + 3] = bord <= 0 ? 1 : Math.max(0, .6 - bord / S); f[k + 4] = 1 - e.v / e.vmax
    f[k + 5] = e.fait / (e.fait + d + 1); f[k + 6] = Math.log2(1 + d / (e.v * 110 + S * .12)) * .4; f[k + 7] = e.tour * Math.sign(cr) * m; f[k + 8] = e.a; return f
  }

  /* ---- le réseau : 233 nombres ---- */
  class Reseau {
    constructor(poids) { this.w = Float32Array.from(poids || new Float32Array(NB)); this.act = TAILLES.map(n => new Float32Array(n)); this.g = new Float32Array(NB) }
    copie() { return new Reseau(this.w) }
    note(f, k = 0, act = this.act) {
      const w = this.w; for (let i = 0; i < 9; i++) act[0][i] = f[k + i]; let o = 0
      for (let c = 1; c < 4; c++) { const n = TAILLES[c - 1], a = act[c - 1], b = act[c]; for (let j = 0; j < TAILLES[c]; j++) { let s = w[o + n]; for (let i = 0; i < n; i++) s += w[o + i] * a[i]; o += n + 1; b[j] = c < 3 ? Math.tanh(s) : s } }
      return act[3][0]
    }
    /* Une probabilité par cible. Ce qui manque pour faire 1 : « nulle part ». */
    juge(e, cibles) { const n = cibles.length, F = new Float32Array(n * 9), z = new Float32Array(n); let m = 0; for (let j = 0; j < n; j++) { indices(e, cibles[j], F, j * 9); z[j] = this.note(F, j * 9); m = Math.max(m, z[j]) } let s = Math.exp(-m); const p = z.map(v => Math.exp(v - m)); for (const v of p) s += v; return { p: p.map(v => v / s), F } }
    /* Ajoute à g la pente de l'erreur, sachant que la bonne réponse était la cible b (-1 : aucune) */
    pente(e, cibles, b, poids = 1) {
      const { p, F } = this.juge(e, cibles), A = this.act, w = this.w, g = this.g, D = [, new Float32Array(12), new Float32Array(8)]
      for (let j = 0; j < p.length; j++) {
        const d = (p[j] - (j === b ? 1 : 0)) * poids; if (Math.abs(d) < 1e-4) continue
        this.note(F, j * 9); let o3 = 9 + 1; o3 = 12 * 10 + 8 * 13; for (let i = 0; i < 8; i++) { g[o3 + i] += d * A[2][i]; D[2][i] = d * w[o3 + i] * (1 - A[2][i] ** 2) } g[o3 + 8] += d
        const o2 = 120; for (let i = 0; i < 12; i++) { let s = 0; for (let q = 0; q < 8; q++) s += D[2][q] * w[o2 + q * 13 + i]; D[1][i] = s * (1 - A[1][i] ** 2) } for (let q = 0; q < 8; q++) { for (let i = 0; i < 12; i++) g[o2 + q * 13 + i] += D[2][q] * A[1][i]; g[o2 + q * 13 + 12] += D[2][q] }
        for (let q = 0; q < 12; q++) { for (let i = 0; i < 9; i++) g[q * 10 + i] += D[1][q] * A[0][i]; g[q * 10 + 9] += D[1][q] }
      }
      return -Math.log(Math.max(1e-7, b < 0 ? 1 - p.reduce((a, v) => a + v, 0) : p[b]))
    }
    descend(pas) { let n = 0; for (const v of this.g) n += v * v; n = Math.sqrt(n); const k = pas * Math.min(1, 4 / (n || 1)); for (let i = 0; i < NB; i++) { this.w[i] -= k * this.g[i]; this.g[i] = 0 } }
  }

  /* ---- une main simulée : départ franc, freinage, petite correction, puis clic ---- */
  const cloche = r => Math.sqrt(-2 * Math.log(1 - r() * .9999)) * Math.cos(6.283185 * r()), doux = q => q * q * q * (10 - 15 * q + 6 * q * q)
  const main = (r, plus = {}) => ({ vite: .75 + .6 * r(), courbe: .07, vise: .06, court: .04, attente: 60 + 170 * r(), tremble: .35, ...plus })
  const trajet = (r, x, y, but, m, freq = r() < .5 ? 8 : 16) => {
    const pts = []; let t = 0; const va = (bx, by, T, arc) => { const ax = x, ay = y, dx = bx - ax, dy = by - ay, bi = .82 + .24 * r(), n = Math.max(2, Math.round(T / freq)); for (let i = 1; i <= n; i++) { const q = Math.pow(i / n, bi), s = doux(q), c = Math.sin(Math.PI * s) * arc; x = ax + dx * s - dy * c + cloche(r) * m.tremble; y = ay + dy * s + dx * c + cloche(r) * m.tremble; t += freq; pts.push([x, y, t]) } }
    const d = Math.hypot(but.x - x, but.y - y), S = but.s, bx = but.x + borne(cloche(r) * .17, -.42, .42) * S, by = but.y + borne(cloche(r) * .17, -.42, .42) * S, T = (170 + 125 * Math.log2(d / S + 1)) / m.vite, e = 1 - m.court + cloche(r) * m.vise, f = cloche(r) * m.vise * .6, ax = x, ay = y
    va(ax + (bx - ax) * e - (by - ay) * f, ay + (by - ay) * e + (bx - ax) * f, T, cloche(r) * m.courbe); if (Math.hypot(bx - x, by - y) > S * .16) va(bx, by, (110 + 90 * r()) / m.vite, 0); return { pts, fin: t + m.attente, x, y }
  }
  const grille = (cols, rangs, s, ec, x0 = 0, y0 = 0, dy = ec) => Array.from({ length: cols * rangs }, (_, i) => ({ x: x0 + s / 2 + (i % cols) * (s + ec), y: y0 + s / 2 + (i / cols | 0) * (s + dy), s }))

  /* ---- les trois façons de décider ---- */
  const dedans = (c, x, y) => Math.abs(c.x - x) <= c.s / 2 && Math.abs(c.y - y) <= c.s / 2
  const vise = { survol: (e, C) => C.findIndex(c => dedans(c, e.x, e.y)), vitesse: (e, C) => { const x = e.x + e.u[0] * e.v * 120, y = e.y + e.u[1] * e.v * 120; return C.findIndex(c => dedans(c, x, y)) } }
  /* Suit un geste et note ce que chaque méthode aurait chargé, et quand. */
  class Mesure {
    constructor() { this.debut = { survol: new Map(), vitesse: new Map(), modele: new Map() }; this.jetes = { survol: 0, vitesse: 0, modele: 0 }; this.sur = -1; this.t = 0 }
    voit(t, e, C, p, sauf = -1) { const s = vise.survol(e, C), v = vise.vitesse(e, C), D = this.debut, lance = (m, j) => { if (j < 0 || j === sauf) return; const q = D[m].get(j); if (q) q.vu = t; else D[m].set(j, { d: t, vu: t }) }; if (s !== this.sur) { this.sur = s; this.t = t } if (t - this.t >= 65) lance('survol', s); lance('vitesse', v); for (let j = 0; j < p.length; j++) if (p[j] >= SEUIL) lance('modele', j); for (const m in D) for (const [j, q] of D[m]) if (t - q.vu > OUBLI) { D[m].delete(j); this.jetes[m]++ } }
    bilan(t, b) { const o = {}; for (const m in this.debut) { const D = this.debut[m], a = D.has(b) ? t - D.get(b).d : 0; o[m] = { attente: Math.max(0, CHARGE - a), inutiles: this.jetes[m] + D.size - (D.has(b) ? 1 : 0) } } return o }
  }
  /* Apprendre d'un clic : on repasse le geste, en sachant maintenant où il allait. Quelques gestes simulés évitent d'oublier le reste. */
  const apprend = (R, film, C, b, r, pas = .012) => { const n = film.length; if (n < 4) return false; for (let k = 0; k < 3; k++) { for (let i = 0; i < 10; i++) R.pente(film[Math.min(n - 1, Math.floor((i + r()) / 10 * n))], C, b, .1); for (let i = 0; i < 4; i++) { const x = exemple(r, null, null, .3), e = x.film[r() * x.film.length | 0]; R.pente(e, x.C, e.b, .1) } R.descend(pas) } return true }
  /* Un geste simulé complet, vu image par image */
  const doigt = r => main(r, { vite: .45 + .65 * r(), courbe: .13, vise: .05, court: .02, tremble: .5 })
  /* suite : part des gestes qui repartent d'un album où le doigt vient de se poser, sans se lever */
  const exemple = (r, m, C0, suite_ = 0) => {
    const s = 58 + 75 * r(), cols = 4 + (r() * 3 | 0), C = C0 || grille(cols, 4, s, 8 + 12 * r(), 0, 0, 10 + 40 * r()), l = Math.max(...C.map(c => c.x)) + C[0].s, h = Math.max(...C.map(c => c.y)) + C[0].s, G = new Geste(), film = [], ts = []
    const hors = r() < .1, b = hors ? -1 : r() * C.length | 0, main_ = m || (suite_ && r() < .45 ? doigt(r) : main(r)); let x = -60 + (l + 120) * r(), y = -40 + (h + 80) * r(); const suite = []; let t0 = 0, bAvant = -1, tAvant = 0
    const va = (but) => { const T = trajet(r, x, y, but, main_); for (const q of T.pts) suite.push([q[0], q[1], q[2] + t0]); x = T.x; y = T.y; return T }
    if (r() < suite_) { const i = r() * C.length | 0, T = va(C[i]); bAvant = i; t0 += T.pts.length ? T.pts[T.pts.length - 1][2] : 0; const pose = 130 + 520 * r(), muet = r() < .4; if (!muet) for (let q = 12; q < pose; q += 12) suite.push([x + cloche(r) * .5, y + cloche(r) * .5, t0 + q]); t0 += pose; tAvant = t0 }
    else if (r() < .16) { const autre = C[r() * C.length | 0], T = va(autre), g = suite.length; if (r() < .6) { suite.length = Math.max(3, g * (.35 + .5 * r()) | 0); [x, y, t0] = suite[suite.length - 1] } else t0 += T.fin + 120 * r() }
    const T = va(hors ? { x: r() < .5 ? l + 160 : l * r(), y: r() < .5 ? h + 130 : -120, s: 70 } : C[b]), fin = t0 + T.fin; let i = 0
    for (let t = PAS; t < fin; t += PAS) { let neuf = false; while (i < suite.length && suite[i][2] <= t) { G.bouge(...suite[i]); i++; neuf = true } if (i) { const e = G.etat(t); film.push({ ...e, u: [...e.u], b: t < tAvant ? bAvant : b }); ts.push(t) } }
    return { C, b, film, ts, fin, tAvant }
  }
  return { TAILLES, INDICES, NB, CHARGE, SEUIL, Geste, Reseau, Mesure, indices, main, doigt, trajet, grille, exemple, apprend, dedans, vise }
})()
if (typeof module !== 'undefined') module.exports = ELAN
