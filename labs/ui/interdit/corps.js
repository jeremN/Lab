'use strict'
/* Deux corps sculptés par le calcul : une tête voilée, puis le sarcophage du navigateur.
   Chaque grain connaît ses deux places. Ceux du visage restent le visage : il finit derrière la vitre. */
const CORPS = (() => {
  const len = Math.hypot, b01 = v => v < 0 ? 0 : v > 1 ? 1 : v, mix = (a, b, t) => a + (b - a) * t
  const uni = (a, b, k) => { const h = b01(.5 + .5 * (b - a) / k); return mix(b, a, h) - k * h * (1 - h) }, creuse = (a, b, k) => -uni(-a, b, k)
  const oeuf = (x, y, z, a, b, c) => (len(x / a, y / b, z / c) - 1) * Math.min(a, b, c)
  const caps = (x, y, z, ax, ay, az, bx, by, bz, r1, r2) => { const px = x - ax, py = y - ay, pz = z - az, dx = bx - ax, dy = by - ay, dz = bz - az, h = b01((px * dx + py * dy + pz * dz) / (dx * dx + dy * dy + dz * dz)); return len(px - dx * h, py - dy * h, pz - dz * h) - mix(r1, r2, h) }
  const visage = (x, y, z) => {
    const X = Math.abs(x)
    let d = oeuf(x, y - .20, z + .06, .43, .50, .50)                               // crâne
    d = uni(d, oeuf(x, y + .18, z - .08, .325, .46, .36), .16)                     // face
    d = uni(d, oeuf(x, y + .53, z - .25, .15, .115, .13), .11)                     // menton
    d = uni(d, oeuf(X - .215, y + .10, z - .27, .13, .10, .11), .12)               // pommettes
    d = uni(d, caps(X, y, z, .03, .125, .425, .26, .135, .315, .04, .03), .07)     // arcades
    d = creuse(d, oeuf(X - .165, y - .035, z - .47, .105, .062, .095), .055)       // orbites
    d = uni(d, oeuf(X - .16, y - .028, z - .335, .082, .056, .075), .012)          // paupières closes
    d = uni(d, caps(x, y, z, 0, .10, .43, 0, -.145, .525, .026, .046), .045)       // nez
    d = uni(d, oeuf(X - .052, y + .155, z - .455, .038, .034, .05), .025)
    d = uni(d, caps(X, y, z, 0, -.292, .445, .098, -.312, .385, .030, .012), .022) // lèvres
    d = uni(d, caps(X, y, z, 0, -.352, .440, .082, -.334, .392, .034, .012), .020)
    d = creuse(d, caps(X, y, z, 0, -.321, .487, .11, -.323, .405, .009, .006), .012)
    return uni(d, caps(x, y, z, 0, -.45, -.02, 0, -1.05, -.10, .20, .24), .09)     // cou
  }
  const voile = (x, y, z) => Math.max(uni(oeuf(x, y - .20, z + .12, .60, .68, .62), oeuf(x, y + 1.02, z + .14, .98, .72, .56), .34), -oeuf(x, y + .06, z - .52, .37, .66, .62))
  const tete = (x, y, z) => uni(visage(x, y, z), voile(x, y, z), .02)

  /* Le sarcophage : une coiffe et des épaules, effilées vers le bas. La vitre est un ovale à hauteur de visage. */
  const HAUT = .90, BAS = -1.28, VITRE = { y: .44, a: .165, b: .245 }
  const profil = (y, sommet, large, bas) => { const t = (sommet - y) / .52; if (t <= 0 || y < BAS) return 0; const dome = t < 1 ? Math.sqrt(1 - (1 - t) ** 2) : 1, k = (sommet - y) / (sommet - BAS), bout = Math.sqrt(b01((y - BAS) / .16)); return mix(large, bas, k * k * .7 + k * .3) * dome * (.35 + .65 * bout) }
  const rayon = (y, ca, sa) => { // demi-grand axe x, demi-petit axe z
    const w1 = profil(y, HAUT, .37, .19), w2 = profil(y, .30, .52, .20), e = (w, p) => w ? w / Math.pow(Math.pow(Math.abs(ca), 2.4) + Math.pow(Math.abs(sa) / p, 2.4), 1 / 2.4) : 0
    return -uni(-e(w1, .92), -e(w2, .64), .035)
  }
  const arches = (x, y) => { const h = y > VITRE.y ? y - VITRE.y : 0; return len(x, h * .80) }  // les stries : des arcs au-dessus de la vitre, des droites dessous
  const place = (y, a) => { const c = Math.cos(a), s = Math.sin(a), r = rayon(y, c, s), x = c * r, z = s * r, q = arches(x, y); const k = r ? 1 + .016 * Math.sin(q * 92) : 1; return [x * k, y, z * k] }

  function sculpte(n) {
    const A = new Float32Array(n * 3), B = new Float32Array(n * 3), C = new Float32Array(n * 3), D = new Float32Array(n * 3), K = new Float32Array(n)
    const normale = (v, i, g) => { const l = len(...g) || 1; v[i * 3] = g[0] / l; v[i * 3 + 1] = g[1] / l; v[i * 3 + 2] = g[2] / l }
    let j = 0; const libres = []
    for (let i = 0; i < n; i++) {
      const y = 1 - 2 * (i + .5) / n, r = Math.sqrt(1 - y * y), a = 2.399963 * i, dx = Math.cos(a) * r, dy = y, dz = Math.sin(a) * r
      let t = 1.9; for (let k = 0; k < 46; k++) { const d = tete(dx * t, dy * t - .12, dz * t); if (d < .0015) break; t -= d * .82; if (t < .05) break }
      const p = [dx * t, dy * t - .12, dz * t], e = .006, g = [0, 1, 2].map(q => { const u = [...p], v = [...p]; u[q] += e; v[q] -= e; return tete(...u) - tete(...v) })
      A.set(p, i * 3); normale(B, i, g)
      if (dz > .1 && p[1] > -.68 && visage(...p) < voile(...p)) {           // le visage rétrécit, s'étire, et passe derrière la vitre
        K[i] = 1; const m = 1 - .22 * b01(-p[1] / .5), h = p[1] > .1 ? p[1] * 1.28 - .028 : p[1]; C.set([p[0] * .38 * m, (h + .02) * .56 + VITRE.y - .015, p[2] * .34 + .04], i * 3); normale(D, i, [B[i * 3] / .38, B[i * 3 + 1] / .60, B[i * 3 + 2] / .34])
      } else libres.push(i)
    }
    // les autres grains se partagent le sarcophage, étage par étage, à surface égale
    const E = [0], P = 400; for (let k = 0; k < P; k++) { const y = HAUT - (HAUT - BAS) * (k + .5) / P; E.push(E[k] + rayon(y, 1, 0) + .02) }
    const rang = libres.slice().sort((u, v) => u - v), m = rang.length
    for (let q = 0; q < m; q++) {
      const cible = (q + .5) / m * E[P]; while (E[j + 1] < cible) j++
      const y = HAUT - (HAUT - BAS) * (j + (cible - E[j]) / (E[j + 1] - E[j])) / P, a = 2.399963 * q, i = rang[q], p = place(y, a), h = .006
      const u = place(Math.min(HAUT - .001, y + h), a), v = place(Math.max(BAS + .001, y - h), a), w = place(y, a + .012), o = place(y, a - .012), s = u.map((c, k) => c - v[k]), t = w.map((c, k) => c - o[k])
      let g = [s[1] * t[2] - s[2] * t[1], s[2] * t[0] - s[0] * t[2], s[0] * t[1] - s[1] * t[0]]; if (g[0] * p[0] + g[2] * p[2] < 0) g = g.map(c => -c)
      C.set(p, i * 3); normale(D, i, g)
      const f = len(p[0] / VITRE.a, (y - VITRE.y) / VITRE.b); if (p[2] > 0) K[i] = f < 1 ? 2 : f < 1.13 ? 3 : 0  // 2 : la vitre, 3 : son bord
    }
    return { A, B, C, D, K }
  }
  /* Où en est-on ? Le curseur va de 0 (machine) à 1 (navigateur), l'humaine est au milieu. */
  const lisse = v => { v = b01(v); return v * v * (3 - 2 * v) }
  const etape = v => ({ visage: lisse(v / .46), vent: lisse((v - .56) / .17) * (1 - lisse((v - .74) / .2)), navigateur: b01((v - .70) / .27) })
  return { sculpte, etape, visage, voile, tete, rayon, VITRE, HAUT, BAS }
})()
if (typeof module !== 'undefined') module.exports = CORPS
