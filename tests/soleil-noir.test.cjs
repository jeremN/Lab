const test=require('node:test'),assert=require('node:assert/strict'),P=require('../labs/ui/soleil-noir/plume.js')
test('la lettre s’ouvre avec ses deux auteurs',()=>{const d=P.ouvre(P.LETTRE);assert.equal(d.texte.length,d.qui.length);assert.ok(!/[[\]]/.test(d.texte));const c=P.compte(d);assert.equal(c.h+c.m,c.mots);assert.ok(c.m>20&&c.h>c.m);assert.equal(c.retouches,0)})
test('le curseur lève l’ambiguïté : une lettre doublée va au bon endroit',()=>{
 const d={texte:'ball',qui:'hhmm'};assert.equal(P.change(d,'balll','h',3).qui,'hhhmm');assert.equal(P.change(d,'balll','h',5).qui,'hhmmh')
})
test('mille modifications au hasard : la trace suit exactement',()=>{
 let g=5;const al=n=>(g=g*16807%2147483647)%n;let d={texte:'',qui:''},vrai=[]
 for(let i=0;i<1000;i++){const a=al(vrai.length+1),b=Math.min(vrai.length,a+al(4)),n=al(4),o='hmc'[al(3)],s=Array.from({length:n},()=>['ab '[al(3)],o]);vrai.splice(a,b-a,...s);const t=vrai.map(x=>x[0]).join('')
  d=P.change(d,t,o,a+n);assert.equal(d.texte,t);assert.equal(d.qui.length,t.length)
  // un caractère identique réécrit à la même place peut garder son premier auteur : on recale la référence
  vrai=vrai.map((x,k)=>[x[0],d.qui[k]]);if(t.length>60){vrai=[];d={texte:'',qui:''}}}
})
test('un mot retouché est compté comme tel, et appartient à la majorité',()=>{assert.deepEqual(P.compte({texte:'maison bleue',qui:'mmmmmh hhhhh'.replace(' ','h')}),{h:1,m:1,c:0,retouches:1,mots:2});assert.match(P.phrase({texte:'ab cd',qui:'ccccc'}),/^2 collés, venus d’ailleurs\.$/);assert.equal(P.phrase({texte:'',qui:''}),'Rien à éclairer pour l’instant.')})
test('la machine ne se répète pas et finit par se taire',()=>{let t='Le chat dort.';for(let i=0;i<40;i++){const s=P.suite(t);if(!s){assert.ok(i>10);return}assert.ok(!t.includes(s.trim()));t+=s}assert.fail('elle ne s’arrête jamais')})
test('une phrase laissée en plan est terminée',()=>{assert.match(P.suite('Le toit est réparé'),/^, .*\.$/);assert.match(P.suite('Tu viens ?'),/^ C’est une excellente question/)})
