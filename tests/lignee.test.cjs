const test=require('node:test'),assert=require('node:assert/strict'),G=require('../labs/ui/lignee/genes.js')
const alea=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}
const famille=r=>{const a=G.ancetre('A','f',{roux:[0,1],o:[1,1],lait:[1,0]}),b=G.ancetre('B','m',{}),c=G.ancetre('C','f',{roux:[1,0],o:[1,1]}),d=G.ancetre('D','m',{});return{a,b,c,d,m:G.enfant(a,b,'M','f',r),p:G.enfant(c,d,'P','m',r)}}
test('un enfant reçoit exactement la moitié de chaque parent',()=>{
 const r=alea(1);for(let i=0;i<200;i++){const{a,b,c,d,m,p}=famille(r),e=G.enfant(m,p,'E','f',r),q=G.parts(e),v=x=>q.get(x.f)||0
  assert.ok(Math.abs(v(a)+v(b)-.5)<1e-9&&Math.abs(v(c)+v(d)-.5)<1e-9);assert.ok(Math.abs((G.parts(m).get(a.f))-.5)<1e-9)
  for(const k of e.copies){assert.equal(k.length,22);for(const s of k){assert.equal(s[s.length-1][0],1);for(let j=1;j<s.length;j++)assert.ok(s[j][0]>s[j-1][0])}}}
})
test('un grand-parent transmet un quart en moyenne, mais jamais pareil',()=>{
 const r=alea(2),L=[];for(let i=0;i<1500;i++){const{a,m,p}=famille(r);L.push(G.parts(G.enfant(m,p,'E','f',r)).get(a.f)||0)}
 const M=L.reduce((x,y)=>x+y)/L.length,sd=Math.sqrt(L.reduce((x,y)=>x+(y-M)**2,0)/L.length);assert.ok(Math.abs(M-.25)<.005,M);assert.ok(sd>.02&&sd<.05,sd)
})
test('chaque fragment remonte à une copie que le parent avait vraiment',()=>{
 const r=alea(3),{m,p}=famille(r);for(let i=0;i<60;i++){const e=G.enfant(m,p,'E','m',r);for(let c=0;c<22;c++)for(const u of[.01,.33,.5,.77,.99])[m,p].forEach((q,h)=>{const o=G.origine(e,h,c,u);assert.ok([0,1].some(k=>{const x=G.origine(q,k,c,u);return x[1]===o[1]&&x[2]===o[2]}))})}
})
test('les chances annoncées sont celles qu’on observe',()=>{
 const r=alea(4);let vus=0;for(let f=0;f<12;f++){const{m,p}=famille(r);for(const t of G.TRAITS){const c=G.chance(m,p,t);assert.ok(G.enMots(c),String(c));let n=0;for(let i=0;i<900;i++)n+=G.etat(G.enfant(m,p,'E','f',r),t)==='visible';assert.ok(Math.abs(n/900-c)<.065,`${t.nom} ${n/900} ${c}`);if(c>0&&c<1)vus++}}assert.ok(vus>5)
})
test('récessif et dominant',()=>{
 const e=(k,al)=>G.etat(G.ancetre('X','f',{[k]:al}),G.TRAITS.find(t=>t.cle===k));assert.deepEqual([[0,0],[0,1],[1,1]].map(x=>e('roux',x)),['absent','cache','visible']);assert.deepEqual([[0,0],[0,1],[1,1]].map(x=>e('lait',x)),['absent','visible','visible']);assert.equal(G.de('Iris'),'d’Iris');assert.equal(G.de('Paul'),'de Paul')
})
