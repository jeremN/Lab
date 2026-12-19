import {test} from 'node:test'
import assert from 'node:assert/strict'
import {battle,maps,readMap,obstruction} from '../labs/sillage/tactics.js'
function run(g,seconds,input={}){
 for(let i=0;i<60*seconds&&!g.result;i++)g.step(1/60,input)
}
test('Éditeur · géométrie bornée et positions distinctes',()=>{
 const map=readMap(maps.rempart)
 assert.deepEqual(map,maps.rempart)
 for(const point of [[0,0,3],[71,32,3],[11,35,3],[NaN,30,3],[50,15,18],[10,10]]){
  assert.equal(readMap({...map,rocks:[...map.rocks,point]}),null)
 }
 map.ships[0][0]=200
 assert.equal(readMap(map),null)
 assert.ok(readMap(maps.rempart))
})
test('Tourelles · occultation puis tir après destruction du couvert',()=>{
 const g=battle('rempart',{ships:[[75,30],[25,30],[10,30]],rocks:[[45,30,4]]})
 const q=g.ships[1],r=g.rocks[0]
 assert.equal(obstruction(g.p,q,g.rocks),r)
 g.step(1/60)
 assert.equal(g.shots.length,0)
 g.hit(r,20,g.p)
 assert.equal(obstruction(g.p,q,g.rocks),undefined)
 run(g,1)
 assert.ok(g.shots.some(m=>m.owner===g.p))
})
test('Blindage · puissance absorbée selon la face et réparation limitée',()=>{
 const g=battle(),p=g.p
 g.hit(p,26,{x:10,y:p.y})
 assert.equal(p.shield,0)
 assert.deepEqual(p.armor,[11,14,9,14])
 g.hit(p,20,{x:90,y:p.y})
 assert.equal(p.armor[2],0)
 const hp=p.hp
 g.patch();g.patch()
 assert.equal(g.crew,2)
 assert.equal(p.hp,hp+21)
 assert.ok(p.armor[2]>0)
})
test('Pilotage · inertie, frein, renfort et délai des torpilles',()=>{
 const g=battle()
 run(g,.5,{x:1,reserve:true,salvo:true})
 assert.equal(g.reserve,true)
 const v=g.p.vx
 run(g,.5)
 assert.equal(g.p.vx,v)
 run(g,.5,{brake:true})
 assert.ok(g.p.vx<v*.2)
 assert.ok(g.charge>6)
 g.time=12
 run(g,.2,{reserve:true})
 assert.equal(g.ships.length,4)
})
test('Arche · le bouclier de proximité dévie le flux et les équipes réparent les modules',()=>{
 const g=battle('exode'),a=g.ark
 a.shield=0
 g.hit(a,12,{x:a.x+10,y:2})
 assert.deepEqual(a.parts,[40,40,28])
 g.p.y=29;g.patch()
 assert.equal(a.parts[2],40)
 g.power=2;run(g,.25)
 assert.ok(a.shield>0)
 g.hit(a,99,{x:a.x,y:5})
 g.step(.01)
 assert.equal(g.result,'Arche perdue')
})
test('Les deux scénarios sont gagnables et la sortie est définitive',()=>{
 for(const mode of ['rempart','exode']){
  const g=battle(mode)
  g.power=2
  run(g,60,{reserve:true,salvo:true})
  assert.equal(g.result,g.ark?'Population évacuée':'Secteur sécurisé')
  const t=g.time
  g.step(.05)
  assert.equal(g.time,t)
 }
})
test('Équipage · le dernier groupe doit quitter son poste pour réparer',()=>{
 const g=battle()
 g.crew=1;g.duty=1
 g.patch()
 assert.equal(g.crew,1)
 g.charge=8
 run(g,1)
 assert.ok(g.charge<6.6)
 g.duty=0;g.patch()
 assert.equal(g.crew,0)
})
test('Lance · arrêt sur le premier obstacle et recharge',()=>{
 const g=battle('rempart',{ships:[[75,30],[25,30],[10,30]],rocks:[[45,30,4]]})
 g.power=1;g.step(1/60,{salvo:true})
 assert.equal(g.rocks[0].hp,0)
 assert.equal(g.ships[1].hp,55)
 assert.equal(g.charge,10)
 assert.equal(g.events.filter(e=>e.type==='lance').length,1)
 g.step(1/60,{salvo:true})
 assert.equal(g.events.filter(e=>e.type==='lance').length,1)
})
test('Émetteurs · deux impacts rapprochés sur une face saturent seulement cette face',()=>{
 const g=battle(),p=g.p,front={x:0,y:p.y}
 g.hit(p,5,front);g.hit(p,5,{x:90,y:p.y})
 assert.equal(p.hp,72)
 g.hit(p,5,front)
 assert.ok(p.hp<72 && p.shield>0)
})
test('Orbite · inertie au départ, écho, livraison et interception',()=>{
 const g=battle('orbite'),f=g.wing
 g.p.vy=9;g.step(1/60,{salvo:true})
 const salvo=g.shots.filter(m=>m.missile)
 assert.equal(salvo.length,3)
 assert.ok(salvo.every(m=>m.trail.length&&Number.isFinite(m.vy)))
 assert.equal(f.ammo,2)
 f.scan();const until=f.scanUntil;g.time+=1;f.scan()
 assert.equal(f.scanUntil,until)
 f.supply();f.supply()
 assert.equal(f.scrap,4)
 for(let i=0;i<100;i++)f.update()
 assert.equal(f.ammo,3);assert.equal(f.shipment,null)
 f.ammo=0;f.supply()
 Object.assign(g.p,{x:4,y:4})
 for(let i=0;i<200;i++){
  Object.assign(g.ships[1],{x:f.shipment?.x,y:f.shipment?.y})
  f.update()
 }
 assert.equal(f.shipment,null);assert.equal(f.ammo,0)
})
test('Lance · acquisition, interruption et impact différé',()=>{
 const g=battle()
 g.power=1;g.step(1/60,{prime:true})
 run(g,.5);assert.ok(g.lock&&!g.charge)
 g.power=0;run(g,.1);assert.equal(g.lock,null)
 g.power=1;g.step(1/60,{prime:true});run(g,1.3)
 assert.ok(!g.lock&&g.charge>9&&g.heat>.2)
 assert.equal(g.events.filter(e=>e.type==='lance').length,1)
})
test('Brèche · la fuite cesse après réparation',()=>{
 const g=battle(),p=g.p
 p.shield=0
 g.hit(p,22,{x:p.x+9,y:p.y})
 assert.equal(p.breach,2)
 run(g,.25)
 assert.ok(p.vx<0&&p.leak>0)
 g.patch()
 assert.equal(p.leak,0)
})
test('Nuée · six départs décalés, répartition et guidage sur cible verrouillée',()=>{
 for(const focus of [false,true]){
  const g=battle('rempart',{ships:[[75,30],[20,12],[20,48]],rocks:[]})
  if(focus)g.focus=g.ships[2]
  g.step(1/60,{salvo:true,swarm:true})
  assert.equal(g.shots.filter(m=>m.swarm).length,6)
  run(g,.8)
  const missiles=g.shots.filter(m=>m.swarm)
  assert.equal(missiles.length,36)
  assert.equal(new Set(missiles.map(m=>m.target)).size,focus?1:2)
  assert.ok(missiles.every(m=>m.trail.length<=35))
  run(g,6);assert.ok(!g.shots.some(m=>m.swarm))
 }
})
import {refit} from '../labs/sillage/pont.js'
test('Pont de service · stocks, plafond et paiement',()=>{
 const h={stock:[1,1,2],cash:0,development:{yard:5}},plan={sector:'yard',horizons:h}
 const player={hp:1,maxHp:3,heat:1,shield:0}
 for(let i=0;i<3;i++)assert.equal(refit(plan,player,i),true)
 assert.equal(player.hp,3)
 assert.equal(player.shield,1)
 assert.equal(refit(plan,player,2),false)
 assert.deepEqual(h.stock,[0,0,1]);assert.equal(h.cash,32)
})
import {walk,accessible} from '../labs/sillage/marche.js'
test('Pont · les cloisons bloquent la marche, les sas restent franchissables',()=>{
 const p={x:4,z:5}
 const go=(x,z,n)=>{let room;while(n--)room=walk(p,0,x,z,1/60);return room}
 assert.equal(go(0,1,150),3)
 assert.ok(p.z>2)
 go(0,-1,42)
 assert.equal(go(-1,0,66),-1)
 assert.equal(go(0,1,164),-1)
 assert.equal(go(-1,0,66),0)
 assert.ok(accessible(p.x,p.z))
 assert.equal(go(1,0,130),1)
})

test('Arsenal · deux flottes autonomes, cinq démonstrations et remplacement des pertes',()=>{
 const g=battle('arsenal'),seen=new Set(),effects=new Set(),start=[...g.ships]
 assert.equal(start.filter(q=>q.id>0).length,3)
 for(let i=0;i<60*150;i++){
  g.step(1/60)
  seen.add(g.demo.weapon)
  for(const event of g.events)effects.add(event.type)
  assert.ok(g.shots.length<150&&g.events.length<200)
 }
 assert.deepEqual([...seen],['swarm','torpedo','laser','defense','guns'])
 for(const name of ['spark','ember','beam','pulse','lance','shield','break','vent'])assert.ok(effects.has(name),name)
 assert.ok(start.some((q,i)=>q!==g.ships[i]))
 assert.equal(g.result,'')
 assert.equal(g.ships.length,6)
 assert.equal(g.p,g.ships[0])
})
test('Arsenal · sélection manuelle, recharge illimitée et retour du cuirassé',()=>{
 const g=battle('arsenal')
 g.demo.choose('laser')
 run(g,1.6)
 assert.ok(g.events.some(e=>e.type==='lance'))
 assert.equal(g.shots.length,0)
 const p=g.p
 g.hit(p,1000,g.ships[1])
 run(g,3.2)
 assert.notEqual(g.p,p)
 assert.ok(g.p.hp>0)
 g.demo.choose('swarm')
 for(let i=0;i<3;i++){
  run(g,1.2)
  assert.ok(g.shots.some(m=>m.swarm))
  run(g,3.8)
 }
 assert.equal(g.demo.weapon,'swarm')
 assert.ok(!battle().demo)
})

test('Propulsion · sillages distincts après impact puis dissipation en temps simulé',()=>{
 const g=battle('arsenal')
 g.demo.choose('swarm')
 run(g,1.3)
 assert.ok(g.wakes.length>100)
 assert.ok(g.wakes.every(w=>[w.x,w.y,w.z,w.angle].every(Number.isFinite)))
 assert.ok(g.wakes.some(w=>w.z>1))
 assert.ok(g.wakes.every(w=>w.hot))
 const count=g.wakes.length
 g.demo.choose('torpedo')
 assert.equal(g.shots.length,0)
 assert.equal(g.wakes.length,count)
 run(g,2)
 assert.ok(g.wakes.length>0&&g.wakes.every(w=>!w.hot&&g.time-w.time<=1.65))
 g.demo.choose('guns')
 run(g,2)
 assert.equal(g.wakes.length,0)
})
