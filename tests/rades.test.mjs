import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
const script=name=>readFileSync(new URL('../labs/havres/'+name+'.js',import.meta.url),'utf8')
const world=new Function('window','document','localStorage','addEventListener','LabSession',
 script('horizon')+script('voyages')+script('rades')+script('escadre')+script('sea').split('const cruising=fleetAtSea')[0]+
 ';return {trip,campaign:pending,p,squadron,depth,clearShot,harbourSpace,deploy,time:n=>t=n}')
for(const seed of [8267,0,2955346071])test('Sièges · 10 rades navigables sur la carte '+seed,()=>{
 const s={coin:15,level:2,seed,t:25,p:{x:2400,y:232},rig:'galleon',captured:[],owners:Array(13).fill(1),banner:0,renown:[0,0,0],sortie:3}
 const ui={},doc={getElementById:id=>ui[id]??={style:{getPropertyValue(){return ""},setProperty(){}},classList:{toggle(){}},append(){},showModal(){this.open=true}},createElement:()=>({}),querySelector(){},addEventListener(){}}
 const w=world({location:{hash:'#large'}},doc,{getItem:()=>JSON.stringify(s)},()=>{},{write:()=>true})
 assert.equal(w.trip.log.seed,seed)
 assert.equal(w.campaign.t,s.t)
 for(let port=3;port<=12;port++){
  const name=w.trip.names[port]
  w.time(25)
  const fleet=w.squadron({...w.campaign,sortie:port})
  const leads=[]
  for(const flank of [-1,0,1]){
   const lead={x:0,y:0},others=fleet.ships.map(({ally})=>({ally}))
   w.deploy(port,others,lead,flank)
   assert.ok(w.harbourSpace(lead.x,lead.y,14),name)
   assert.ok(others.every(o=>Math.hypot(o.x-lead.x,o.y-lead.y)>=35),name)
   leads.push(lead)
  }
  assert.ok(Math.hypot(leads[0].x-leads[2].x,leads[0].y-leads[2].y)>30,name)
  const boats=[w.p,...fleet.ships]
  assert.deepEqual([fleet.objective.x,fleet.objective.y],w.trip.ports[port])
  for(const a of boats){
   assert.ok(w.harbourSpace(a.x,a.y,10),name)
   for(const b of boats)if(a!==b)assert.ok(Math.hypot(a.x-b.x,a.y-b.y)>=25,name)
  }
  for(const gun of fleet.guns){
   const firingPoint=[0,-20,20,-40,40].map(dx=>({x:gun.x+dx,y:gun.y+60})).find(pt=>
    w.depth(pt.x,pt.y)>.36&&w.clearShot(gun,pt)&&w.clearShot(pt,gun))
   assert.ok(firingPoint,name+' '+gun.name)
   if(gun===fleet.guns[0])Object.assign(w.p,firingPoint)
   assert.ok(!w.clearShot(gun,{x:fleet.objective.x,y:fleet.objective.y-135}),name)
  }
  const gun=fleet.guns[0]
  for(let i=0;i<10&&fleet.battle.target!==gun;i++)ui.harpoon.onclick()
  assert.equal(fleet.battle.target,gun)
  ui.ammo={value:'ball'}
  w.p.a=Math.atan2(gun.y-w.p.y,gun.x-w.p.x)+Math.PI/2
  w.time(32);ui.salvo.onclick();fleet.step(.01)
  assert.ok(fleet.battle.fx.some(f=>f.coastal),name)
  w.time(33.2);fleet.step(.01)
  assert.equal(gun.hp,gun.maxHp-4,name)
  const depot=fleet.buildings[0]
  Object.assign(w.p,{x:depot.x,y:depot.y+80})
  for(let i=0;i<12&&fleet.battle.target!==depot;i++)ui.harpoon.onclick()
  assert.equal(fleet.battle.target,depot)
  ui.ammo.value='flame'
  const nextShot=Math.max(34,w.p.reload);w.time(nextShot);ui.salvo.onclick()
  w.time(nextShot+1.2);fleet.step(.01)
  assert.ok(depot.burning>nextShot+1.2&&depot.smoke>depot.burning,name)
  assert.ok(depot.hp<depot.maxHp,name)
 }
})

const functions=new Function('const {min,max,floor}=Math;'+script('rades')+
 ';return {repairRecord,restoration,landingParty,advanceLanding,troopPosition}')()
test('Reconstruction · les chantiers reprennent après sauvegarde et terminent dans l’ordre',()=>{
 const {repairRecord,restoration}=functions
 const record=JSON.parse(JSON.stringify(repairRecord([{hp:-1,maxHp:5},{hp:0,maxHp:6},{hp:6,maxHp:6}],100)))
 assert.equal(restoration(record,0,105),0)
 assert.equal(restoration(record,0,140),.5)
 assert.ok(restoration(record,1,140)<.5)
 assert.equal(restoration(record,2,100),1)
 assert.equal(restoration(record,1,180),1)
 assert.equal(restoration(null,0,100),1)
})
test('Débarquement · la chaloupe accoste avant la progression à pied',()=>{
 const {landingParty,advanceLanding,troopPosition}=functions
 const party=landingParty({x:60,y:70},{x:20,y:10})
 assert.equal(advanceLanding(party,3),false)
 assert.equal(troopPosition(party,0)[2],0)
 assert.equal(advanceLanding(party,2),false)
 assert.ok(troopPosition(party,0)[1]<10)
 assert.equal(advanceLanding(party,2.1),true)
 assert.deepEqual(troopPosition(party,0),[18,-28,1])
})
test('Débarquement · la première batterie réarmée ferme la fenêtre',()=>{
 const windowLeft=new Function(script('rades')+';return landingWindow')()
 const guns=[{hp:0,disabled:0},{hp:4,disabled:18},{hp:2,disabled:14}]
 assert.equal(windowLeft(guns,7),7)
 assert.ok(windowLeft(guns,7.1)<7)
 assert.equal(windowLeft(guns,16),0)
 assert.equal(windowLeft([],50),Infinity)
})
