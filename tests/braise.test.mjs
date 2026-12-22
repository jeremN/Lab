import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import {create,valid} from '../labs/flottaison/drift.js'
import {relief} from '../labs/flottaison/society.js'
const read=path=>readFileSync(new URL('../labs/'+path,import.meta.url),'utf8')
const {start,train,build,advance,order,stats,route,site,steer,inBox,control,locks}=runInNewContext(read('braise/war.js')+';({start,train,build,advance,order,stats,route,site,steer,inBox,control,locks})')
for(const attack of [false,true])test(attack?'Braise · assaut groupé':'Braise · base abandonnée',()=>{
 const s=start()
 if(attack){
  assert.equal(build(s,'mine',165,345),undefined)
  assert.ok(build(s,'mine',165,345))
  assert.equal(s.money[0],65)
 }
 while(!s.end&&s.time<180){
  if(attack){
   if(s.money[0]>=45){
    train(s,'tank',0)
    if(s.time>34)for(const u of s.units)if(!u.team&&stats[u.type].speed)order(u,550,185)
   }
   if(s.steam>=50&&s.time>16){s.steam-=50;s.boost=7}
  }
  advance(s,.05,()=>{})
  for(const u of s.units)if(u.type==='tank'&&Math.abs(u.x-320)<44)
   assert.ok([125,315].includes(u.y))
 }
 assert.equal(s.end,attack?'Victoire':'Défaite')
})
test('Flottaison · une seule visite par relève, même après reprise',()=>{
 const g=create()
 const r=g.sea.crew[0]
 r.thirst=6;g.sea.water=2
 assert.ok(relief(g,r.family))
 assert.equal(r.thirst,3)
 assert.equal(g.sea.water,1)
 assert.ok(valid(g))
 assert.equal(relief(JSON.parse(JSON.stringify(g)),r.family),false)
})
test('Budget de pixels · réduction et reprise progressive',()=>{
 const context={devicePixelRatio:2}
 const budget=runInNewContext(read('shared/canvas-budget.js')+';canvasBudget()',context)
 for(let i=0;i<50;i++)budget.sample(.04,()=>{})
 assert.equal(budget.ratio(),1.75)
 for(let i=0;i<500;i++)budget.sample(1/60,()=>{})
 assert.equal(budget.ratio(),2)
})

test('Braise · ralliement sauvegardé et itinéraire passant par le pont',()=>{
 const game=start()
 game.rally={x:452,y:338}
 const s=JSON.parse(JSON.stringify(game))
 const tank=train(s,'tank',0)
 assert.deepEqual({...tank.to},s.rally)
 const path=route(tank)
 assert.deepEqual(Array.from(path,p=>Array.from(p)),[[110,220],[276,315],[364,315],[452,338]])
 order(tank,320,277)
 assert.deepEqual(Array.from(route(tank).at(-1)),[320,315])
 for(let i=0;i<350;i++)steer(tank,.05)
 assert.equal(tank.to,undefined)
 assert.equal(tank.x,320)
 assert.equal(tank.y,315)
 assert.notEqual(train(s,'tank',1)?.to.x,452)
})
test('Braise · le repérage est sans coût et correspond au verdict de construction',()=>{
 const s=start(),initial=structuredClone(s)
 assert.deepEqual({...site(s,'mine',166,344)},{x:165,y:345})
 assert.deepEqual(structuredClone(s),initial)
 assert.equal(build(s,'mine',166,344),undefined)
 assert.equal(typeof site(s,'mine',166,344),'string')
})

test('Braise · le cadre dans les deux sens ne sélectionne que les troupes alliées mobiles',()=>{
 const s=start(),a={x:0,y:0},b={x:640,y:440}
 const ids=s.units.filter(u=>!u.team&&u.type==='tank').map(u=>u.id)
 for(const box of [{a,b},{a:b,b:a}])assert.deepEqual([...inBox(s,box)],[...ids])
 assert.deepEqual([...inBox(s,{a,b:{x:160,y:180}})],[ids[0]])
})

test('Écluses · seuls les blindés prennent le pont, un duel gèle la prise et le revenu',()=>{
 const s=start(),[ally,foe]=[0,1].map(team=>s.units.find(u=>u.type==='tank'&&u.team===team))
 const station={x:320,y:125}
 s.units.push({...station,team:0,type:'air',hp:5})
 control(s,6)
 assert.equal(s.locks[0].owner,null)
 Object.assign(ally,station)
 control(s,2)
 s.locks=locks(JSON.parse(JSON.stringify(s.locks)))
 Object.assign(foe,station)
 control(s,8)
 assert.equal(s.locks[0].progress,2)
 foe.x=420
 control(s,2)
 assert.equal(s.locks[0].owner,0)
 const balance=s.money[0]
 ally.x=220
 control(s,3)
 assert.equal(s.money[0],balance+3)
 foe.x=320
 control(s,2)
 assert.equal(s.money[0],balance+3)
 control(s,2)
 assert.equal(s.locks[0].owner,1)
 assert.equal(locks(undefined)[0].owner,null)
})

test('Veille · cadence à 30 Hz, baisse réelle et profils fixes sur écran dense',()=>{
 const q=runInNewContext(read('shared/canvas-budget.js')+';canvasBudget(30)',{devicePixelRatio:2.75})
 const frames=(n,fps)=>{for(let i=0;i<n;i++)q.sample(1/fps,()=>{})}
 frames(330,30)
 assert.equal(q.ratio(),2)
 frames(70,15)
 assert.ok(q.ratio()<2)
 for(const [mode,ratio] of [['max',2.75],['eco',1],['high',2.5]]){
  q.choose(mode)
  frames(300,12)
  assert.equal(q.ratio(390,844),ratio)
  assert.ok(q.ratio(4096,4096)**2*4096**2<=8388609)
 }
})

test('Braise · blocus interrompu et reprise de campagne',()=>{
 const s=start(1)
 for(const q of s.locks)q.owner=0
 s.held=19.9
 const foe=s.units.find(u=>u.team&&u.type==='tank')
 foe.x=320;foe.y=125
 advance(s,.05,()=>{})
 assert.equal(s.held,0)
 foe.x=480
 const resumed=JSON.parse(JSON.stringify(s))
 resumed.next=40
 for(let i=0;i<400;i++)advance(resumed,.05,()=>{})
 assert.equal(resumed.end,'Victoire')
})
test('Braise · défense de la base et priorité de la défaite à la dernière seconde',()=>{
 for(const lost of [false,true]){
  const game=start(2)
  game.time=119.95
  if(lost)game.units[0].hp=0
  advance(game,.05,()=>{})
  assert.equal(game.end,lost?'Défaite':'Victoire')
  if(lost)assert.equal(game.scars.length,1)
 }
})
test('Braise · châssis et tourelle indépendants',()=>{
 const s=start()
 const u=s.units.find(v=>!v.team&&v.type==='tank')
 const enemy=s.units.find(v=>v.team&&v.type==='tank')
 enemy.x=u.x;enemy.y=u.y-55
 order(u,220,u.y)
 advance(s,.05,()=>{})
 assert.equal(u.hull,0)
 assert.equal(u.aim,Math.atan2(enemy.y-u.y,enemy.x-u.x))
})
