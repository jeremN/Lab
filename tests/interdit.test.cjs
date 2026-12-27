const test=require('node:test'),assert=require('node:assert/strict')
const C=require('../labs/ui/interdit/corps.js'),N=6000,S=C.sculpte(N),pt=(v,i)=>[v[i*3],v[i*3+1],v[i*3+2]]
test('chaque grain a deux places finies et deux normales de longueur 1',()=>{
 for(const k of'ABCD')for(const v of S[k])assert.ok(Number.isFinite(v))
 for(let i=0;i<N;i++)for(const k of'BD'){const l=Math.hypot(...pt(S[k],i));assert.ok(Math.abs(l-1)<1e-3,k+i+' '+l)}
})
test('les grains de départ sont posés sur la tête',()=>{
 let loin=0;for(let i=0;i<N;i++){const p=pt(S.A,i);if(Math.min(Math.abs(C.visage(...p)),Math.abs(C.voile(...p)))>.03)loin++}
 assert.ok(loin/N<.03,loin/N)
})
test('le visage finit derrière la vitre, le voile fait le sarcophage',()=>{
 let f=0,dedans=0,corps=0;for(let i=0;i<N;i++){const[x,y,z]=pt(S.C,i);if(S.K[i]===1){f++;if(Math.hypot(x/C.VITRE.a,(y-C.VITRE.y)/C.VITRE.b)<1.15)dedans++}else{corps++;assert.ok(y<=C.HAUT&&y>=C.BAS);assert.ok(Math.abs(Math.hypot(x,z))<.6)}}
 assert.ok(f>N*.06&&f<N*.4,f);assert.ok(dedans/f>.85,dedans/f);assert.ok(corps>f)
})
test('le sarcophage est symétrique, large aux épaules, étroit au pied',()=>{
 for(const y of[.7,.2,-.4,-1])assert.ok(Math.abs(C.rayon(y,1,0)-C.rayon(y,-1,0))<1e-9)
 assert.ok(C.rayon(0,1,0)>C.rayon(.6,1,0)&&C.rayon(0,1,0)>C.rayon(-1.1,1,0))
})
test('le vent est nul aux deux bouts et plein entre l’humaine et le navigateur',()=>{
 const e=C.etape;assert.deepEqual(e(0),{visage:0,vent:0,navigateur:0});assert.equal(e(.5).visage,1);assert.equal(e(.5).vent,0);assert.ok(e(.73).vent>.95);assert.equal(e(1).navigateur,1);assert.equal(e(1).vent,0)
 let a=-1;for(let v=0;v<=1;v+=.01){const n=e(v).navigateur;assert.ok(n>=a);a=n}
})
