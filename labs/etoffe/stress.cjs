new Function(require('fs').readFileSync('tissue.js','utf8')+`
let tests=0
for(let cut=0;cut<7;cut++)for(let m of fabrics){
 const [length,flare]=patterns[cut]
 const state={cut,length,flare,panels:8,joined:tests%2===0}
 const pair=cut===4?[-1,1].map(s=>new Cloth(state,24,16,s)):[true,false].map(u=>new Cloth(state,48,16,0,u))
 for(let i=0;i<80;i++){
  for(const c of pair){
   c.prepare(i*.042,.234*Math.sin(i/12));c.predict(i/60,i<50?18:0,m)
   c.solve(m,35,null,c.under||c.leg?null:pair[0])
  }
  contacts(pair)
 }
 for(const c of pair)if(!c.p.every(v=>Number.isFinite(v)&&Math.abs(v)<7))throw Error(m.name)
 tests++
}
console.log(tests,'OK')`)()
