import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const script=readFileSync(new URL('../labs/clairiere-next/venelles.js',import.meta.url),'utf8')
function scene(low=false){
 const plants=[],colors=[]
 const api=new Function('low','origin','ball',`
 const {hypot,min,max,sin,cos}=Math,clamp=(n,a,b)=>min(b,max(a,n)),state={season:1}
 const volumes=[],worldAt=(o,x,z)=>[x,z],height=(x,z)=>x>4?.1:.6
 let owner=0
 function block(){}
 function eachEdge(o,fn){for(const edge of o.edges)fn(...edge)}
 ${script}
 return {state,venelles}
 `)(low,(x,y,z)=>plants.push([x,z]),c=>colors.push(c))
 return {...api,plants,colors}
}
const road={kind:'Pavés',w:1,border:2,edges:[[-6,0,1,0,6],[0,0,1,0,6]]}
const cross={kind:'Chemin',w:1.4,edges:[[0,-3,0,1,6]]}
for(const low of [true,false])test('Accès, croisement et rive sur les deux profils · '+low,()=>{
 const {venelles:v,plants}=scene(low)
 v.prepare([road,cross]);v.door({},-2,-1.48,1);v.border(road,0)
 assert.ok(plants.length>12)
 for(const [x,z] of plants){
  assert.ok(Math.abs(x)>.84&&x<=4)
  assert.ok(Math.hypot(x+2,z+.79)>=.84)
 }
 v.prepare([road])
 assert.ok(v.free(-2,-.79)&&v.free(0,.79))
})
test('Les floraisons changent sans déplacer les massifs',()=>{
 const {venelles:v,state,plants,colors}=scene()
 const layouts=[],palettes=[]
 for(let i=0;i<4;i++){
  state.season=i;plants.length=colors.length=0
  v.prepare([road]);v.border(road,4)
  layouts.push(JSON.stringify(plants));palettes.push(JSON.stringify(colors))
 }
 assert.equal(new Set(layouts).size,1)
 assert.equal(new Set(palettes).size,4)
})
