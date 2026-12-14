const assert=require('node:assert/strict')
const vm=require('node:vm'),fs=require('node:fs')
const context=vm.createContext({assert,Math,height:()=>0,clamp:(v,a,b)=>Math.max(a,Math.min(v,b)),
 low:false,document:{hidden:false},filming:false,$:()=>({value:'auto'}),resize:()=>{}})
vm.runInContext('const {sin,cos,hypot,PI,abs,min,max}=Math',context)
for(const name of ['architecture','courbes','rendement'])vm.runInContext(fs.readFileSync(__dirname+'/'+name+'.js','utf8'),context)
vm.runInContext(`
for(const k of [-.23,0,.23])for(const a of [-1.4,0,2.1]){
 const q={x:1,z:4,k,c:cos(a),s:sin(a)}
 for(const u of [-4,0,3])for(const v of [-1.9,1.9]){
  const [x,y]=relativeTo(q,...worldAt(q,u,v))
  assert(hypot(x-u,y-v)<1e-10)
 }
}
const path=[[0,0],[1,1],[1,2]],rounded=roundWall(path)
assert(rounded.length>3&&rounded[0]===path[0]&&rounded.at(-1)===path.at(-1))
const base={kind:'Maison',x:0,z:0,w:4,d:2,h:3,floor:.2,a:0}
collect(base,0);collect({...base,x:4,h:3.1},1)
const [l,r]=volumes
l.near=[r];r.near=[l];uniteRidges()
assert(l.h===r.h&&l.seams[0]===1&&r.seams[0]===-1)
assert.equal(bridgeSpan({points:[[0,0],[.5,0]]}),null)
const span=bridgeSpan({points:[[0,0],[-7,0]]})
assert(span[0].q===l&&!span[1].q&&abs(span[0].x+2)<.01)
for(let t=0;t<200;t++)tune(80)
assert.equal(budget,.65)
for(let t=0;t<1200;t++)tune(33)
assert.equal(budget,1)
`,context)
