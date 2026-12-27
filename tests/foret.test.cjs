const test=require('node:test'),assert=require('node:assert/strict')
const P=require('../labs/ui/foret/preuves.js'),j=(...c)=>P.juge(new Set(c)),dit=(...c)=>P.conclut(new Set(c))
test('au départ, une hypothèse tient et deux tombent',()=>{assert.deepEqual(j().etat,['ecartee','retenue','ecartee','possible']);assert.match(dit(),/^Le filtre est bouché\. Quatre sources/)})
test('contester la facture fait repousser la pompe, et sa déduction tombe avec elle',()=>{
 const a=j(),b=j(0);assert.equal(b.etat[0],'possible');assert.ok(b.c[0]>a.c[0]+.5);for(const i of[1,2,3])assert.equal(b.c[i],a.c[i])
 const l=v=>Math.log(v/(1-v));assert.ok(Math.abs(l(b.c[0])-l(a.c[0])-3.2)<1e-9)
})
test('elle hésite, change d’avis ou avoue ne plus savoir',()=>{assert.match(dit(0,2),/^J’hésite entre le filtre et la pompe/);assert.match(dit(0,2,3,4),/^La pompe est usée\. Une source le dit/);assert.match(dit(0,1,2,3,4,5,6),/^Je ne sais plus/)})
test('une source contestée puis rétablie ne laisse aucune trace, dans tous les cas',()=>{
 for(let m=0;m<128;m++){const s=new Set([...Array(7).keys()].filter(i=>m>>i&1)),r=P.juge(s);for(const v of r.c)assert.ok(v>0&&v<1);assert.ok(r.etat.filter(e=>e==='retenue').length<=1);if(r.net)assert.equal(r.etat[r.un],'retenue');assert.ok(!/undefined|NaN/.test(P.conclut(s)))}
})
