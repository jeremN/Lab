import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const script=name=>readFileSync(new URL('../labs/filon/'+name+'.js',import.meta.url),'utf8')
function sandbox(){
 const g={parts:{},bag:[3,1,0,0],x:0,y:0,vx:0,vy:0}
 const rocks={'3,0':0}
 const {floor,abs,hypot,sin,cos,atan2}=Math
 const context={g,rocks,ores:['Cuivre','Glace','Prisme','Alliage'],mode:'mine',floor,abs,hypot,sin,cos,atan2,angle:0,auto:false,beam:null,
  drag:{dx:48,dy:0},work:0,closest:()=>false,rock:(x,y)=>rocks[[x,y]]??-1,near:()=>10,
  say(){},save(){},select(){}}
 return Object.assign(context,runInNewContext(script('flight')+'\n'+script('hull')+
  '\nflightInit();({advanceShip,pull,disturb,lifeSupport,supply,flightInit})',context))
}
test('ancien format, survie optionnelle et réserves',()=>{
 const s=sandbox(),g=s.g
 assert.ok(!g.survival&&!g.gravity)
 s.lifeSupport(10)
 assert.equal(g.air,100)
 g.survival=true
 s.lifeSupport(60)
 assert.equal(g.air,52)
 assert.ok(s.supply('air'))
 assert.equal(g.air,92)
 assert.ok(!s.supply('air'))
 assert.equal(g.bag[1],0)
 g.air=0;s.lifeSupport(.1)
 assert.equal(g.berthed,'0,2')
 assert.equal(g.bag[0],2)
 assert.equal(g.air,100)
})
test('un bloc attire le vaisseau, puis perd son influence après forage',()=>{
 const s=sandbox()
 s.g.gravity=true
 s.advanceShip(.05,false)
 assert.ok(s.g.vx>0)
 assert.equal(s.g.vy,0)
 delete s.rocks['3,0'];s.disturb(3,0)
 const vx=s.g.vx
 s.advanceShip(.05,false)
 assert.equal(s.g.vx,vx)
 s.mode='cut'
 s.advanceShip(.05,false)
 assert.equal(s.g.vx,0)
})
test('une pression continue contre la paroi produit un seul choc',()=>{
 const s=sandbox()
 s.closest=()=>true;s.g.survival=true
 s.advanceShip(.05,true)
 const after=s.g.integrity
 assert.ok(after<100)
 for(let i=0;i<30;i++)s.advanceShip(.05,true)
 assert.equal(s.g.integrity,after)
 s.advanceShip(.05,false)
 s.g.parts={7:'plate'}
 s.advanceShip(.05,true)
 assert.ok(after-s.g.integrity<100-after)
})
