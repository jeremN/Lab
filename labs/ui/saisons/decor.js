'use strict'
/* Saisons : ce qui bouge, sans dessin. y = 0 est le bord haut du champ, le ciel est négatif. */
const DECOR = (() => {
  const b = (v, a, c) => v < a ? a : v > c ? c : v, lisse = (a, c, v) => { v = b((v - a) / (c - a), 0, 1); return v * v * (3 - 2 * v) }
  /* Saison du calendrier, à l'heure de l'appareil (hémisphère nord) */
  const saison = d => { const j = (d.getMonth() + 1) * 100 + d.getDate(); return j < 320 || j >= 1221 ? 'hiver' : j < 621 ? 'printemps' : j < 922 ? 'ete' : 'automne' }
  /* Le bord haut d'un cadre arrondi : 0 au milieu, il descend dans les coins */
  const arc = (x, W, r) => { const d = x < r ? r - x : x > W - r ? x - W + r : 0; return d >= r ? r : r - Math.sqrt(r * r - d * d) }
  const bruit = (x, k = 0) => Math.sin(x * 1.7 + k) * .5 + Math.sin(x * 3.1 + k * 2.3 + 1.3) * .3 + Math.sin(x * 6.7 + k * 1.1 + 4) * .2
  /* Des tiges couchées par le vent et la main, qui se redressent en oscillant un peu */
  class Herbe {
    constructor(n) { this.n = n; this.q = new Float32Array(n); this.v = new Float32Array(n) }
    pas(dt, t) { const { q, v, n } = this; for (let i = 0; i < n; i++) { const g = q[i ? i - 1 : 0], d = q[i < n - 1 ? i + 1 : i], vent = 1.5 * bruit(i / n * 5 - t * .8, 2) + .7 * bruit(i / n * 14 - t * 1.7); v[i] += (vent * 6 - 46 * q[i] - 4.4 * v[i] + 30 * (g + d - 2 * q[i])) * dt } for (let i = 0; i < n; i++) q[i] = b(q[i] + v[i] * dt, -.95, .95) }
    pousse(u, f, l = .05) { for (let i = 0; i < this.n; i++) { const d = (i / (this.n - 1) - u) / l; if (Math.abs(d) < 3) this.v[i] = b(this.v[i] + f * Math.exp(-d * d), -9, 9) } }
    lit(u) { const x = b(u, 0, 1) * (this.n - 1), i = Math.min(this.n - 2, x | 0), f = x - i; return this.q[i] * (1 - f) + this.q[i + 1] * f }
  }
  /* Une corde d'eau : les rides filent, rebondissent aux bouts et s'éteignent */
  class Onde {
    constructor(n) { this.n = n; this.q = new Float32Array(n); this.v = new Float32Array(n) }
    pas(dt) { const { q, v, n } = this, h = dt / 2; for (let k = 0; k < 2; k++) { for (let i = 0; i < n; i++) v[i] += (900 * ((i ? q[i - 1] : q[1]) + (i < n - 1 ? q[i + 1] : q[n - 2]) - 2 * q[i]) - 5 * q[i] - 1.5 * v[i]) * h; for (let i = 0; i < n; i++) q[i] = b(q[i] + v[i] * h, -9, 9) } }
    pousse(u, f, l = .025) { for (let i = 0; i < this.n; i++) { const d = (i / (this.n - 1) - u) / l; if (Math.abs(d) < 3) this.v[i] += f * (1 - 2 * d * d * .5) * Math.exp(-d * d) } }
    lit(u) { const x = b(u, 0, 1) * (this.n - 1), i = Math.min(this.n - 2, x | 0), f = x - i; return this.q[i] * (1 - f) + this.q[i + 1] * f }
  }
  /* Un tas de feuilles : chacune dort jusqu'à ce qu'on la pousse ou qu'on retire celles du dessous */
  const profil = u => .037 * lisse(.35, .52, u) * (1 - lisse(.72, .985, u)) + .016 * lisse(.35, .39, u) * (1 - lisse(.95, .985, u)) + .021 * lisse(.07, .13, u) * (1 - lisse(.17, .245, u)) + (u > .28 && u < .335 ? .007 : 0) + (u > .035 && u < .055 ? .006 : 0)
  class Tas {
    constructor(W, r, e, rnd, pr = profil, seul = true) { Object.assign(this, { W, r, e, rnd, seul, l: [], max: 0, t: 0 }); const R = e * .5; for (let y = R; y < W * .09; y += e * .82) for (let x = W * .03; x < W * .98; x += e) { const X = x + (rnd() - .5) * e * .9; if (y - R * .4 < pr(X / W) * W * (.86 + .28 * rnd())) this.l.push(this.neuve(X, arc(X, W, r) - y + rnd() * R, true)) } this.l.sort(() => rnd() - .5); this.max = this.l.length + 24 }
    neuve(x, y, dort) { const r = this.rnd; return { x, y, vx: 0, vy: 0, a: r() * 6.283, w: 0, c: r(), t: .82 + r() * .4, f: r() * 6.283, vol: 0, dort: !!dort, z: 0, o: 1, mort: 0 } }
    seme() { const r = this.rnd, f = this.neuve(this.W * (.3 + .62 * r()), -this.W * (.3 + .06 * r())); f.vol = 1; f.o = 0; f.vx = -8 + 16 * r(); this.l.push(f) }
    pas(dt) {
      const { l, e, W, r } = this, g = new Map(), c = e * 1.05, cle = (x, y) => Math.floor(x / c) * 4099 + Math.floor(y / c); this.t += dt; let vols = 0
      for (const f of l) { const k = cle(f.x, f.y), v = g.get(k); v ? v.push(f) : g.set(k, [f]); if (f.vol) vols++ }
      if (this.seul && vols < 11 && this.rnd() < dt * 1.5) this.seme()
      for (const f of l) {
        if (f.mort) f.o -= dt * 1.6; else if (f.o < 1) f.o = Math.min(1, f.o + dt * 1.2); if (f.dort) continue
        if (f.vol) { f.f += dt * (1.6 + f.c * 1.6); f.vx += ((Math.sin(f.f) * 34 + bruit(this.t * .4 + f.c * 9) * 12) - f.vx) * dt * 2; f.vy += ((30 + 16 * Math.cos(f.f * 2)) - f.vy) * dt * 2.4; f.w = Math.cos(f.f) * 1.6 } else { f.vy += 430 * dt; const d = Math.exp(-dt * 2.2); f.vx *= d; f.vy *= d; f.w *= Math.exp(-dt * 3) }
        f.x += f.vx * dt; f.y += f.vy * dt; f.a += f.w * dt; let touche = 0; const vite = Math.hypot(f.vx, f.vy)
        const i0 = Math.floor(f.x / c), j0 = Math.floor(f.y / c)
        for (let i = -1; i < 2; i++) for (let j = -1; j < 2; j++) for (const o of g.get((i0 + i) * 4099 + j0 + j) || []) { if (o === f || o.mort || (o.vol && f.vol)) continue; let dx = f.x - o.x, dy = f.y - o.y, d = Math.hypot(dx, dy); if (d >= e) continue; if (d < .01) { dx = .1 - f.c * .2; dy = -.1; d = .15 } const m = (e - d) / d; if (o.dort) { f.x += dx * m * .55; f.y += dy * m * .55; if (!f.vol && vite > 46) { o.dort = false; o.vx += f.vx * .3; o.vy += f.vy * .12 } } else { f.x += dx * m * .3; f.y += dy * m * .3; o.x -= dx * m * .25; o.y -= dy * m * .25 } if (dy < 0 || !f.vol) touche = 1 }
        if (f.x > 0 && f.x < W) { const s = arc(f.x, W, r) - e * (.7 - f.c); if (f.y > s && f.y < s + 26) { f.y = s; if (f.vy > 0) f.vy *= -.12; touche = 1; if (f.x < r * .5) f.vx -= 60 * dt; if (f.x > W - r * .5) f.vx += 60 * dt } }
        if (touche) { if (f.vol) { f.vol = 0; f.vx *= .3; f.vy *= .3 } const k = Math.exp(-dt * 9); f.vx *= k; if (f.vy > 0) f.vy *= k; f.w *= k } f.z = touche ? f.z + dt * (vite < 20 ? 1 : .2) : 0; if (f.z > .22) { f.dort = true; f.vx = f.vy = f.w = 0 }
        if (f.y > 60) f.mort = 1
      }
      if (l.length > this.max) { const f = l[Math.floor(this.rnd() * l.length)]; if (f.dort) f.mort = 1 } if (l.some(f => f.mort && f.o <= 0)) this.l = l.filter(f => !(f.mort && f.o <= 0))
    }
    souffle(x, y, vx, vy, R) { let n = 0; for (const f of this.l) { const dx = f.x - x, dy = f.y - y, d = Math.hypot(dx, dy); if (d > R || f.mort) continue; const k = 1 - d / R; f.dort = false; f.z = 0; f.vx = b(f.vx + vx * k * .42 + dx / (d + 1) * 20 * k, -330, 330); f.vy = b(f.vy + vy * k * .3 - (Math.abs(vx) * .2 + 12) * k, -260, 260); f.w += (vx * .03 + (f.c - .5) * 8) * k; n++ } if (n) for (const f of this.l) if (f.dort && Math.abs(f.x - x) < R * .8 && f.y < y + 4) { f.dort = false; f.z = 0 } return n }
  }
  return { borne: b, lisse, saison, arc, bruit, profil, Herbe, Onde, Tas }
})()
if (typeof module !== 'undefined') module.exports = DECOR
