'use strict'
const { test } = require('node:test'), assert = require('node:assert'), G = require('../labs/ui/horizon/gravite.js')
const env = (a, b, t) => assert.ok(Math.abs(a - b) <= t, `${a} attendu ${b} ± ${t}`)

test('la lumière est avalée juste sous 2,598 rayons, et passe juste au-dessus', () => { env(G.CRITIQUE, 2.598, .001); assert.equal(G.rayon(2.57).avale, true); assert.equal(G.rayon(2.63).avale, false); assert.equal(G.rayon(1).avale, true) })
test('de loin, la lumière est déviée de deux rayons sur la distance, comme l’a prévu Einstein', () => { for (const b of [40, 80]) env(G.rayon(b, 20000).devie / (2 / b), 1, .05) })
test('un rayon qui frôle ne descend jamais sous l’orbite de la lumière', () => { for (const b of [2.62, 2.8, 4, 9]) assert.ok(G.rayon(b).min > 1.5) })
test('l’ombre grandit quand on approche : la moitié du ciel à 1,5, presque tout au bord', () => { let a = 0; for (const r of [100, 20, 8, 3, 2, 1.6, 1.5, 1.3, 1.1, 1.01]) { const o = G.ombre(r); assert.ok(o > a, 'à ' + r); a = o } env(G.ombre(1.500001), Math.PI / 2, .01); assert.ok(G.ombre(1.001) > 2.9) })
test('la chute libre franchit l’horizon en un temps fini, à la vitesse de la lumière', () => { const t = G.duree(18, 1); assert.ok(isFinite(t)); env(G.chute(18, t), 1, 1e-9); env(G.vitesse(1), 1, 1e-9); let r = 18; for (let i = 1; i <= 50; i++) { const n = G.chute(18, t * i / 50); assert.ok(n < r); r = n } })
