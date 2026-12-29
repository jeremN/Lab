'use strict'
/* Horizon : la physique, à part pour pouvoir la vérifier. Unité de longueur : le rayon de l'horizon (r = 1). */
const GRAVITE = (() => {
  const borne = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, doux = (a, b, x) => { x = borne((x - a) / (b - a)); return x * x * (3 - 2 * x) }
  const CRITIQUE = Math.sqrt(27) / 2 /* sous cette distance de visée, la lumière est avalée */, BORD = 3 /* dernière orbite stable */
  /* Trajet d'un rayon venu de loin, visant à la distance b du centre. Même calcul que dans le nuanceur. */
  const rayon = (b, x = 400) => { let p = [x, b], v = [-1, 0], min = 1e9; const h2 = b * b, acc = q => { const r2 = q[0] ** 2 + q[1] ** 2, k = -1.5 * h2 / (r2 * r2 * Math.sqrt(r2)); return [q[0] * k, q[1] * k] }; for (let i = 0; i < 20000; i++) { const r = Math.hypot(...p); min = Math.min(min, r); if (r < 1) return { avale: true, min }; if (r > x * 1.05 && p[0] * v[0] + p[1] * v[1] > 0) break; const d = borne(r * .02, .004, 3), a = acc(p), m = [v[0] + a[0] * d / 2, v[1] + a[1] * d / 2]; p = [p[0] + m[0] * d, p[1] + m[1] * d]; const c = acc(p); v = [m[0] + c[0] * d / 2, m[1] + c[1] * d / 2] } return { avale: false, min, devie: Math.abs(Math.atan2(v[1], -v[0])) } }
  /* Angle apparent de l'ombre pour quelqu'un d'immobile à la distance r */
  const ombre = r => { const a = Math.asin(borne(CRITIQUE * Math.sqrt(1 - 1 / r) / r)); return r < 1.5 ? Math.PI - a : a }
  /* Chute libre depuis le repos à l'infini : distance après un temps propre t, et vitesse mesurée sur place */
  const chute = (r0, t) => Math.pow(Math.max(0, Math.pow(r0, 1.5) - 1.5 * t), 2 / 3), duree = (r0, r1) => (Math.pow(r0, 1.5) - Math.pow(r1, 1.5)) / 1.5, vitesse = r => Math.sqrt(1 / Math.max(1, r))
  /* La vie d'un mot, en secondes à l'écran : posé, emporté, cisaillé, puis figé au bord.
     tour : angle parcouru ; etire : cisaillement ; chute : r − 1 est multiplié par exp(−chute), donc jamais nul. */
  const VIE = 15, mot = t => ({ pose: doux(0, .7, t), tour: t < 1.5 ? 0 : (u => u < 3 ? u * u / 6 * .95 : 1.425 + (u - 3) * .95)(t - 1.5), etire: 26 * Math.pow(doux(4.6, 14, t), 1.5), chute: 3.6 * Math.pow(borne((t - 5.6) / 9), 1.35), reste: 1 - doux(12.2, VIE, t) })
  /* Un mot propre, assez court pour tenir sur le disque */
  const propre = s => [...String(s).normalize('NFC').replace(/[\u0000-\u001f\u007f\u200b-\u200f\u2028-\u202e\ufeff]/g, '').replace(/\s+/g, ' ').trim()].slice(0, 14).join('').trim()
  return { CRITIQUE, BORD, VIE, rayon, ombre, chute, duree, vitesse, mot, propre, doux, borne }
})()
if (typeof module !== 'undefined') module.exports = GRAVITE
