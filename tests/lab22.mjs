import {test} from 'node:test'
import assert from 'node:assert/strict'
import {cats,record} from '../labs/miso/dix/compagnon.mjs'
import {sheet} from '../labs/estampe/papier.mjs'
import {story,consistent,watch,book,echo} from '../labs/flottaison/veillees.mjs'
import {create,valid,rescue} from '../labs/flottaison/drift.js'
import {cities} from '../labs/flottaison/society.js'
import {sectorMap,envoy,aid} from '../labs/sillage/rts/ligues.mjs'
import {stars} from '../labs/sillage/rts/galaxie.mjs'
import {init,bodies,dispatch} from '../labs/sillage/rts/orbites.mjs'
import {industry} from '../labs/sillage/rts/industrie.mjs'

test('Carnets indépendants et hygiène bornée',()=>{
 const data=new Map(),storage={getItem:k=>data.get(k),setItem:(k,v)=>data.set(k,v)}
 const start=Date.now()
 for(let n=0;n<40;n++)record(cats[0],'wash',start+n*86400000,storage)
 const read=i=>record(cats[i],'',start+86400000*100,storage)
 assert.equal(read(0).events.length,20)
 assert.equal(read(0).clean,20)
 assert.equal(read(1).events.length,0)
})
test('Papier sec stable, dispersion sans perte sous la pluie, migration du relief',()=>{
 const a=sheet(9),f=new Float32Array(81)
 f[40]=1;a.step(f,.1,false);assert.equal(f[40],1)
 for(let i=0;i<30;i++)a.step(f,.1,true)
 assert.ok(f[40]<1&&f[39]>0)
 assert.ok(Math.abs(f.reduce((x,y)=>x+y)-1)<1e-5)
 a.dab(8,40,1);a.dab(7,40,.8)
 const b=sheet(9);b.unpack(a.pack());assert.ok(b.blue[40]>.2&&b.relief[40]>0)
 b.unpack();assert.equal(b.relief[40],0)
})
test('Sauvegarde antérieure, plongée et récit jusqu’à l’épilogue',()=>{
 const g=create('sandbox')
 assert.ok(valid(g))
 const v=story(g)
 assert.equal(echo(g,3),false)
 for(const [x,z,k] of [[-4.3,1.6,3],[3,-1.6,4]]){
  Object.assign(g.world.dive,{x,z,y:-2.52});assert.ok(echo(g,k));assert.equal(echo(g,k),false)
 }
 const acts=new Map()
 const button=str=>{
  acts.clear()
  book(g,{act:(label,fn,disabled)=>{if(!disabled)acts.set(label,fn);return ''},finish(){},open(){},fallback:true,rescue,cities})
  const name=[...acts.keys()].find(n=>n.includes(str))
  assert.ok(name,str);acts.get(name)()
 }
 button('pers.');button('Continuer');button('Continuer')
 v.keel.push(1);button('Continuer')
 button('Livrer');g.turn+=3;button('Livrer');button('Continuer');button('Chantiers'.toLowerCase())
 assert.equal(v.chapter,5);assert.ok(valid(JSON.parse(JSON.stringify(g))))
 const old=g.society.parts;g.turn=5;watch(g,[]);assert.equal(g.society.parts,old+2)
 assert.equal(consistent({...v,chapter:9}),false)
})
test('Secteurs stables, décalage vertical et arsenal de station',()=>{
 const a=structuredClone(stars),b=structuredClone(stars)
 sectorMap(a,147);sectorMap(b,147);assert.deepEqual(a,b);assert.notDeepEqual(a,stars)
 const g=init(true),world=bodies(0,g.front)
 dispatch(g,[0,1],{mode:'go',x:2000,y:3000,z:100},'tier')
 assert.equal(g.ships[1].order.z-g.ships[0].order.z,145)
 Object.assign(g.front.posts[0],{station:true,owner:0,contested:false,magazine:true,screen:true})
 const q=g.ships[0],p=world[6];Object.assign(q,{x:p.x,y:p.y,z:p.z,ammo:0,pdc:15})
 industry(g,world,12);assert.equal(q.ammo,1);assert.ok(q.pdc<15)
})
test('Espionnage, sabotage et soutien sous traité',()=>{
 const g=init(true),a={worlds:{0:g},news:[],clock:1,civils:[{}]}
 assert.ok(envoy(a,g,1,'scan'));assert.equal(envoy(a,g,1,'cut'),false)
 a.clock+=90;const next=g.front.next[1];assert.ok(envoy(a,g,1,'cut'));assert.equal(g.front.next[1],next+240)
 a.peace={2:501};assert.ok(envoy(a,g,2,'aid'));a.clock=180;aid(a);assert.ok(a.civils[0].guard)
})
