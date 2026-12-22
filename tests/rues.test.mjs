import {test} from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const choose=runInNewContext(readFileSync(new URL('../labs/faubourgs/streets.js',import.meta.url),'utf8')+'\nroadside')
const home={kind:'Maison',x:0,z:0,w:3,d:2}
const road=z=>({kind:'Chemin',points:Array.from({length:25},(_,i)=>[-6+i*.5,z]),w:.8})
const dry=()=>.6,ok=()=>true
test('La rue fréquentée prime et le seuil débouche sur la chaussée',()=>{
 const items=[home,road(-5),road(5)]
 const [o,link]=choose(items,[home],{'-6,5,6,5':9},dry,ok)
 assert.equal(link.points[0][1],5)
 assert.ok(Math.abs(o.z+Math.cos(o.a)*2.55-5)<1e-8)
 assert.equal(items.length,3)
 assert.ok(choose(items,[home],{},dry,ok)[0].z<0)
})
test('Eau, falaises, cours fermées et absence d’ouvriers bloquent le chantier',()=>{
 const items=[home,road(-5)]
 for(const ground of [()=>-.1,(x,z)=>Math.abs(z+5)<.2?.6:-.1,(x,z)=>10+z]){
  assert.equal(choose(items,[home],{},ground,ok),undefined)
 }
 assert.equal(choose(items,[home],{},dry,()=>false),undefined)
 assert.equal(choose(items,[],{},dry,ok),undefined)
 const court={kind:'Cour libre',points:[[-9,-9],[9,-9],[9,-1],[-9,-1],[-9,-9]]}
 assert.equal(choose([...items,court],[home],{},dry,ok),undefined)
})
test('Rues parallèles et maisons existantes laissent une façade libre',()=>{
 const items=[home,road(-5),road(-2.5)]
 const [o]=choose(items,[home],{},dry,ok)
 assert.ok(o.z<-5||o.z>0)
 const [q]=choose([...items,o],[home],{},dry,ok)
 assert.ok(Math.hypot(o.x-q.x,o.z-q.z)>3)
})
