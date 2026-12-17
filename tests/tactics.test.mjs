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
