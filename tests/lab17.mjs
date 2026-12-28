import {test} from 'node:test'
import assert from 'node:assert/strict'
import {care} from '../labs/miso/dix/foyer.mjs'
import {local,wreck,lanes,blockade,tank,colony} from '../labs/sillage/rts/confins.mjs'
import {equip} from '../labs/sillage/rts/industrie.mjs'
import {init,bodies,gravity} from '../labs/sillage/rts/orbites.mjs'
import {create,valid} from '../labs/flottaison/drift.js'
import {explore} from '../labs/flottaison/archipel15.js'
import {dispatchDiver,returnDiver} from '../labs/flottaison/banquise.js'

test('Soins indépendants, bonus unique, absence sans perte de cœurs',()=>{
 const mem=new Map(),storage={getItem:k=>mem.get(k),setItem:(k,v)=>mem.set(k,v)}
 const read=(k='',t=0,coat=false)=>care(coat,k,1751382000000+t,storage)
 for(const k of ['pet','meal','meal','play','sleep','sleep'])read(k)
 assert.equal(read().stars,6);assert.equal(read('',0,true).stars,0)
 const later=read('',86400000*90)
 assert.equal(later.stars,6);assert.equal(later.done,0);assert.equal(later.meal,20)
})
test('Plongée, air limité et retour après rechargement',()=>{
 const g=create()
 assert.ok(dispatchDiver(g))
 assert.equal(explore(g,8),false)
 assert.ok(explore(g,3));assert.ok(explore(g,0))
 assert.ok(valid(JSON.parse(JSON.stringify(g))))
 const old=g.knowledge
 for(let i=0;i<3;i++)returnDiver(g,{},[],()=>0)
 assert.equal(g.knowledge,old+3);assert.equal(g.recon,undefined)
})
test('Lune, navette, siège, récupération et masse à vide',()=>{
 const g=init(true),w=bodies(0,g.front)
 assert.ok(colony(g,0));assert.ok(colony(g,0));assert.equal(colony(g,0),false)
 const q=g.ships[0],mass=q.dry
 equip(q,{tank:1,cooler:1});assert.equal(tank(q),mass*.52);assert.ok(q.dry>mass)
 const metal=g.yard.metal
 g.ships=[q]
 local(g,w,240,gravity);assert.ok(g.yard.metal>metal)
 g.ships.push({...w[1],team:1,hp:1})
 local(g,w,240,gravity);assert.equal(g.front.moons[0],null)
 wreck(g,{...q,id:99,dry:100});q.order={mode:'salvage',prize:99}
 local(g,w,1,gravity);assert.equal(q.ore,22);assert.equal(g.wrecks.length,0)
})
test('Trafic civil, piraterie et blocus levé par traité',()=>{
 const a={clock:900,worlds:{0:init(true),1:init(true,1)},news:[],peace:[]}
 lanes(a);assert.equal(a.civils.length,1)
 const f=a.civils[0],dest=a.worlds[f.j],reserve=dest.front.reserve[2]
 a.clock++;f.left=1;lanes(a);assert.equal(dest.front.reserve[2],reserve+1800)
 for(const p of dest.front.posts.slice(3))p.owner=1
 assert.equal(blockade(a,dest),1);a.peace[1]=1000;assert.equal(blockade(a,dest),0)
})
