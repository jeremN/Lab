const test=require('node:test'),assert=require('node:assert/strict')
const {QUESTIONS,NIVEAUX}=require('../labs/ui/oculus/questions.js')
test('sept étapes par question, une réponse par effort, toutes différentes',()=>{
 for(const q of QUESTIONS){assert.equal(q.pas.length,7);for(const p of q.pas)assert.ok(p.length===2&&p[0]&&p[1]);assert.deepEqual(Object.keys(q.r).map(Number),NIVEAUX);assert.equal(new Set(Object.values(q.r)).size,3)}
})
test('la typographie garde les ? et les heures d’un seul tenant',()=>{
 const t=JSON.stringify(QUESTIONS);assert.ok(!/ [?%]/.test(t));assert.ok(!/\d h \d/.test(t))
})
test('les dates et les heures tiennent debout',()=>{
 const an=y=>new Date(y);assert.ok(an('2024-12-20')<an('2025-01-03'));assert.equal(11*60+44+20,12*60+4)   // deux mois avant l’échéance ; 11 h 44 plus vingt minutes
 assert.ok(10*60+58+10+20<12*60)
})
