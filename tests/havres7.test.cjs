const {test}=require('node:test')
const assert=require('node:assert/strict')
const vm=require('node:vm')
const fs=require('node:fs')
const code=fs.readFileSync(__dirname+'/../labs/havres/horizon.js','utf8')
function setup(){
 const log={banner:0,owners:[0,1,2,0],goods:[6,6,6,6],renown:[0,0,0],captured:[],docks:[],raids:true,deck:0}
 const s={trip:{log,ports:[[0,0],[0,0],[0,0],[200,200]],names:['','','','Ouest']},p:{x:700,y:800,a:0,v:24,load:2,rollRate:0},
  lineBattle:false,ocean:true,ashore:null,full:true,wind:0,t:0,coin:0,save(){},report(){},fleet:{battle:{}},depth:()=>1,clearShot:()=>true,$:()=>({checked:true})}
 vm.runInNewContext('const {sin,cos,hypot,min,max,floor,round}=Math;'+code,s)
 log.seed=0;s.restoreFront(log,{},s.trip.ports,0)
 return s
}
test('Blocus · capture, renfort et délai entre offensives',()=>{
 const s=setup(),l=s.trip.log
 s.t=66;s.frontTick(.05)
 assert.ok(s.embargo(3))
 s.frontTick(90)
 assert.equal(l.owners[3],1)
 assert.equal(l.goods[3],3)
 assert.equal(l.front.port,-1)
 s.t+=81;l.owners[3]=0;s.frontTick(20)
 s.p.x=s.p.y=200
 s.frontTick(10)
 assert.equal(s.coin,8)
 assert.equal(l.front.port,-1)
 s.frontTick(1)
 assert.equal(s.coin,8)
})
test('Adversaires désactivés et bataille en cours suspendent les blocus',()=>{
 const s=setup(),l=s.trip.log
 s.t=82;l.raids=false;s.frontTick(1)
 assert.equal(l.front.port,-1)
 l.raids=true;s.lineBattle=true;s.frontTick(1)
 assert.equal(l.front.port,-1)
})
test('Déferlante · un seul impact de travers, protection en réduisant la toile',()=>{
 for(const full of [true,false]){
  const s=setup()
  s.p.a=Math.PI/2;s.full=full
  s.hazards(.1,1);s.hazards(6,1)
  assert.equal(s.surge(s.p.x,s.p.y),9)
  s.hazards(.01,1)
  assert.equal(s.p.load,full?1:2)
  assert.equal(s.p.v<24,true)
 }
})
test('Les courants tournent autour des récifs et restent finis au centre',()=>{
 const s=setup()
 Object.assign(s.p,{x:2710,y:269})
 assert.ok(s.hazards(.1,0).every(Number.isFinite))
 s.p.x+=20
 assert.ok(s.hazards(.1,0)[1]<0)
})
test('Bordées · aide prédictive, dégâts par zone et affûts rapides',()=>{
 const s=setup(),q={x:22,y:7,a:0}
 s.observe(q,.1);q.y++;s.observe(q,.1)
 assert.deepEqual([...s.intercept(q,.5)],[22,13])
 s.clearShot=()=>false
 assert.deepEqual([...s.intercept(q,.5)],[22,8])
 for(const [x,y,zone] of [[0,8,'stern'],[32,8,'bow'],[22,4,'port'],[22,20,'starboard']])assert.equal(s.scar(q,{x,y}),zone)
 s.trip.log.deck=1
 assert.equal(s.gunDelay(2),1.58)
})
test('Amirauté · orientations et contreparties du blindage',()=>{
 const s=setup(),l=s.trip.log
 assert.ok(s.outfit(1,0).mass>s.outfit(0,0).mass)
 assert.ok(s.outfit(0,1).heel>s.outfit(0,2).heel)
 for(const [i,x,y] of [[1,1,0],[2,-1,0],[0,0,1]]){
  l.mount=i
  assert.ok(s.firingArc({x:s.p.x+x,y:s.p.y+y}))
 }
})
test('Pacte · un signataire ne mène aucun blocus pendant 180 secondes',()=>{
 const s=setup(),l=s.trip.log
 s.restoreFront(l,{partner:1,expiry:999,armor:2,mount:9,yards:[0,0,0,true]},s.trip.ports,0)
 assert.equal(l.armor+l.mount,0)
 assert.ok(l.yards[3])
 s.t=70;s.frontTick(.1)
 assert.equal(l.front.side,2)
 s.t=181
 assert.equal(s.protectedFlag(1),false)
})
test('Escadre · file et chevron pivotent avec le navire',()=>{
 const s=setup()
 assert.equal(s.stationPoint(s.p,1,false).x,s.p.x-30)
 s.p.a=Math.PI/2
 assert.equal(s.stationPoint(s.p,1,true).x-s.p.x,-23)
 assert.equal(s.stationPoint(s.p,2,true).x-s.p.x,23)
})
test('Sabords · perte de puissance sur un bord seulement',()=>{
 const s=setup()
 s.trip.log.guns=7
 assert.equal(s.broadsidePower({x:s.p.x,y:s.p.y+5}),0)
 assert.equal(s.broadsidePower({x:s.p.x,y:s.p.y-5}),1)
})
