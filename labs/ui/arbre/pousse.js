'use strict'
/* Arbre : comment il pousse et ce que l'année lui fait. Base en (0, 0), le ciel est négatif. */
const POUSSE = (() => {
  const b = (v, a, c) => v < a ? a : v > c ? c : v, L = (a, c, v) => { v = b((v - a) / (c - a), 0, 1); return v * v * (3 - 2 * v) }
  const COURONNE = [[0, -212, 146, 82], [-92, -168, 74, 46], [98, -174, 70, 46], [8, -268, 84, 42]]
  /* Chaque point de lumière attire la branche la plus proche, puis disparaît quand elle l'atteint */
  const arbre = rnd => {
    const X = [0], Y = [0], P = [-1], PAS = 5, A = [], ajoute = (x, y, p) => { X.push(x); Y.push(y); P.push(p); return X.length - 1 }
    const vers = (i, pts) => { for (const [x, y] of pts) { let d; while ((d = Math.hypot(x - X[i], y - Y[i])) > PAS * 1.2) i = ajoute(X[i] + (x - X[i]) / d * PAS, Y[i] + (y - Y[i]) / d * PAS, i) } return i }
    const t = vers(0, [[2, -22], [-3, -46], [2, -72]]), g = vers(t, [[-14, -92], [-42, -118], [-74, -134]]), d = vers(t, [[16, -96], [38, -124], [72, -140]]), c = vers(t, [[4, -98], [-4, -128], [6, -160]]); vers(g, [[-104, -146]]); vers(d, [[108, -156]]); vers(c, [[-22, -192]])
    /* Deux temps : quelques points éloignés tirent de grandes branches espacées, puis beaucoup de points proches les garnissent de rameaux */
    const etend = (nb, touche, voit, brise, tours) => {
      while (A.length < nb) { const [x, y, a, h] = COURONNE[rnd() < .55 ? 0 : 1 + (rnd() * 3 | 0)], w = rnd() * 6.283, q = Math.sqrt(rnd()); A.push({ x: x + Math.cos(w) * a * q, y: y + Math.sin(w) * h * q, i: -1, d: 1e9 }) }
      let vu = 0; for (let k = 0; k < tours && A.length; k++) {
        const n = X.length; for (const a of A) for (let i = vu; i < n; i++) { const e = Math.hypot(a.x - X[i], a.y - Y[i]); if (e < a.d) { a.d = e; a.i = i } } vu = n
        for (let j = A.length - 1; j >= 0; j--) if (A[j].d < touche) A.splice(j, 1)
        const S = new Map(); for (const a of A) if (a.d < voit && a.i >= t) { const v = S.get(a.i) || [0, 0]; v[0] += (a.x - X[a.i]) / a.d; v[1] += (a.y - Y[a.i]) / a.d; S.set(a.i, v) } if (!S.size) break
        for (const [i, v] of S) { const e = Math.hypot(...v), p = P[i], ix = (X[i] - X[p]) / PAS, iy = (Y[i] - Y[p]) / PAS; if (e < .05) continue; const x = v[0] / e + ix * .45 + (rnd() - .5) * brise, y = v[1] / e + iy * .45 - .08 + (rnd() - .5) * brise, f = Math.hypot(x, y); if (f > .05) ajoute(X[i] + x / f * PAS, Y[i] + y / f * PAS, i) }
      } A.length = 0
    }
    etend(95, 17, 130, 1.1, 46); etend(2100, 8.5, 32, 1.1, 11)
    /* On taille les moignons */
    { const M = X.length, G = new Int32Array(M).fill(1), C = new Int32Array(M), mort = new Uint8Array(M), nv = new Int32Array(M); for (let i = M - 1; i > 0; i--) { G[P[i]] = Math.max(G[P[i]], G[i] + 1); C[P[i]]++ } let n = 0; for (let i = 0; i < M; i++) { if (i && (mort[P[i]] || C[P[i]] > 1 && G[i] < 3 && G[i] < G[P[i]] - 1)) { mort[i] = 1; continue } nv[i] = n; X[n] = X[i]; Y[n] = Y[i]; P[n] = i ? nv[P[i]] : -1; n++ } X.length = Y.length = P.length = n }
    const n = X.length, E = Array.from({ length: n }, () => []); for (let i = 1; i < n; i++) E[P[i]].push(i)
    for (let k = 0; k < 2; k++) for (let i = 1; i < n; i++) if (E[i].length) { const e = E[i][0]; X[i] = X[i] * .5 + (X[P[i]] + X[e]) * .25; Y[i] = Y[i] * .5 + (Y[P[i]] + Y[e]) * .25 }
    const R = new Float32Array(n), D = new Float32Array(n); for (let i = n - 1; i >= 0; i--) { let s = 0; for (const e of E[i]) s += R[e] ** 2.4; R[i] = E[i].length ? s ** (1 / 2.4) : .62 } for (let i = 1; i < n; i++) D[i] = D[P[i]] + Math.hypot(X[i] - X[P[i]], Y[i] - Y[P[i]])
    const k = 8.6 / R[0]; for (let i = 0; i < n; i++) R[i] = Math.max(.42, R[i] * (R[i] > 1 ? k : 1)) + 5.2 * Math.exp(-D[i] / 7.5)
    /* Une branche suit toujours sa fille la plus grosse ; les autres en commencent une nouvelle */
    const B = [], file = [[0, -1]]; while (file.length) { let [i, p] = file.pop(); const l = p < 0 ? [] : [p]; for (;;) { l.push(i); if (!E[i].length) break; const s = E[i].slice().sort((a, c) => R[c] - R[a]); for (const e of s.slice(1)) file.push([e, i]); i = s[0] } B.push(l) }
    const T = []; for (let i = 0; i < n; i++) if (R[i] < 1.7 && Y[i] < -112 && rnd() < (E[i].length ? .42 : 1)) { const x = X[i], y = Y[i]; T.push({ i, dx: (rnd() - .5) * 13, dy: (rnd() - .5) * 11, a: rnd() * 6.283, t: .72 + rnd() * .5, h: rnd(), v: rnd() * 3 | 0, l: b(.5 + (-(y + 205) / 90) * .34 - x / 150 * .2 + (rnd() - .5) * .62, 0, .999) }) } T.sort((a, c) => a.l - c.l)
    return { n, x: Float32Array.from(X), y: Float32Array.from(Y), p: Int32Array.from(P), r: R, d: D, max: Math.max(...D), branches: B, touffes: T, bouts: [...Array(n).keys()].filter(i => !E[i].length && D[i] > 120) }
  }
  /* L'année commence le 1er décembre : quatre saisons d'un quart chacune. u va de 0 à 1 ; h, de 0 à 1, dit si une touffe est en avance ou en retard. */
  const moment = d => { const a = new Date(d.getFullYear(), 0, 1), j = Math.round((new Date(d.getFullYear(), d.getMonth(), d.getDate()) - a) / 864e5); return ((j + 31) / 365) % 1 }
  const an = (u, h = .5) => { const e = (h - .5) * .05; return { neige: L(0, .055, u - e * .3) * (1 - L(.2, .265, u + e)), fleur: L(.27, .345, u - e) * (1 - L(.42, .475, u - e)), vert: L(.40, .5, u - e), roux: L(.715, .795, u - e), chute: L(0, .022, u - (.835 + .128 * h)), tas: L(.8, .92, u) + (1 - L(0, .05, u)) * (u < .06 ? 1 : 0), herbe: L(.24, .36, u) } }
  const MOIS = ['décembre', 'janvier', 'février', 'mars', 'avril', 'mai', 'juin', 'juillet', 'août', 'septembre', 'octobre', 'novembre'], dit = u => { const m = (u % 1) * 12, f = m % 1; return (f < .33 ? 'début ' : f < .67 ? 'mi-' : 'fin ') + MOIS[Math.min(11, m | 0)] }
  const SAISONS = ['hiver', 'printemps', 'ete', 'automne'], saison = u => SAISONS[Math.min(3, (u % 1) * 4 | 0)]
  const graine = g => () => { g = g * 16807 % 2147483647; return g / 2147483647 }
  return { graine, arbre, an, moment, dit, saison, SAISONS, borne: b, lisse: L }
})()
if (typeof module !== 'undefined') module.exports = POUSSE
