const test=require('node:test'),assert=require('node:assert/strict'),T=require('../labs/ui/sous-le-sable/taches.js')
test('une tâche s’arrête à sa question et repart une fois la réponse donnée',()=>{
 const t=T.neuves()[0];let r='';for(let i=0;i<200&&!r;i++)r=T.avance(t,1,false);assert.equal(r,'demande');assert.equal(T.avance(t,50,false),'');assert.equal(t.p,.46)
 t.reponse=0;t.attend=false;r='';for(let i=0;i<200&&!r;i++)r=T.avance(t,1,false);assert.equal(r,'fini');assert.match(T.parole(t),/le plus récent/)
})
test('une tâche remontée n’avance pas, une tâche finie non plus',()=>{const t=T.neuves()[1],p=t.p;T.avance(t,5,true);assert.equal(t.p,p);T.avance(t,99,false);assert.ok(t.fini&&t.p===1);assert.equal(T.avance(t,9,false),'')})
test('l’ambiance compte juste, du travail au calme',()=>{
 const L=T.neuves();assert.match(T.ambiance(L),/^Trois tâches tournent/);L[0].fini=true;assert.match(T.ambiance(L),/^Deux tâches tournent.*Une a fini/);L[1].fini=true;L[1].vu=true;assert.match(T.ambiance(L),/^Une tâche tourne/);L[2].fini=true;assert.match(T.ambiance(L),/^Plus rien ne creuse\. Deux buttes/);L.forEach(t=>t.vu=true);assert.match(T.ambiance(L),/immobile/)
})
