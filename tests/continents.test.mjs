import test from 'node:test'
import assert from 'node:assert/strict'
import {create,advance} from '../labs/emergence/basin.js?continent'
import {initialize} from '../labs/emergence/recovery.js'
import {planet} from '../labs/emergence/planet.js'
import {archive,readArchive} from '../labs/emergence/archives.js'
import {council,govern,pact} from '../labs/emergence/commonwealth.js'
import {extract,build,capacity,crossing} from '../labs/emergence/industry.js'
import {tectonics} from '../labs/emergence/biosphere.js'
import {drainage} from '../labs/emergence/watershed.js'

test('Le commerce conserve les stocks. Un embargo coupe les transferts.',()=>{
 const a={k:95,pop:20,nation:0},b={k:1,pop:14,nation:1}
 const g={cities:[a,b],directives:{95:'reserve',1:'reserve'},relations:{},routes:[]}
 const links=[[b],[a]]
 council(g)
 extract(g,links)
 for(const key of ['steel','ore','oil']){a.depot[key]=14;b.depot[key]=0}
 g.relations[1]=-25
 extract(g,links)
 assert.equal(g.freight.length,0)
 g.relations[1]=0
 extract(g,links)
 assert.equal(g.freight.length,3)
 for(const key of ['steel','ore','oil'])assert.equal(a.depot[key]+b.depot[key],14)
 const h=Array(4608).fill(1)
 h[0]=-.4
 assert.equal(crossing(95,1,h),'mer')
 assert.equal(crossing(93,2,h),'pont')
 const initial=capacity(g,a,b)
 a.power=b.power={balance:2}
 g.routes=[[95,1,8]]
 build({globe:g,turn:5},h)
 assert.ok(capacity(g,a,b)>initial)
})
test('Les déformations invalident les pentes et laissent les ports accessibles',()=>{
 const h=new Float32Array(4608).fill(.25),w={globe:{cities:[],orbit:{news:[]}},origin:247,turn:18}
 const before=drainage(h)
 tectonics(w,h)
 assert.notEqual(drainage(h),before)
 assert.ok(h.some(z=>z>.25))
 assert.ok(h.every(z=>z>0))
 assert.equal(w.globe.tectonics.events[0].kind,'éruption')
})
test('Pénuries, révolution, conflit puis orientation pacifique',()=>{
 const town=(nation,pop)=>({pop,nation,grain:0,power:{balance:-4},depot:{blocks:3,damage:0}})
 const a=town(0,10),b=town(1,30),links=[[b],[a]]
 const g={cities:[a,b],relations:{1:-30},orbit:{news:[]}}
 const states=council(g)
 for(let turn=1;turn<=7;turn++)govern({turn,globe:g},links)
 assert.ok(states[0].revolts>0)
 assert.equal(g.treaties[pact(0,1)],'Conflit')
 assert.ok(a.depot.damage>0)
 states[0].priority='peace'
 govern({turn:8,globe:g},links)
 assert.equal(g.treaties[1],'Embargo')
 assert.ok(g.relations[1]>-30)
})
test('Migration, biosphère, transports, missions puis reprise identique après compression',async()=>{
 const w=initialize(create(247)),g=planet(w)
 assert.equal(g.societies,undefined)
 for(let i=0;i<100;i++)advance(w)
 assert.ok(g.space.bases.length>0&&g.space.returns>0)
 assert.ok(g.societies.some(c=>c.tech.length===4))
 assert.ok(g.life.herds.some(n=>n>0))
 assert.ok(g.life.wolves.some(n=>n>0))
 assert.ok(g.life.diversity.every(n=>n>=0&&n<=100))
 assert.ok(g.tectonics.revision>=9)
 assert.ok(Object.values(g.roads).some(l=>l.level===3&&l.grid))
 assert.ok(Object.values(g.roads).some(l=>l.metro))
 for(const c of g.cities){
  if(!c.depot)continue
  for(const qty of Object.values(c.depot))assert.ok(Number.isFinite(qty)&&qty>=0)
 }
 const file=await archive(w)
 assert.ok(file.size<JSON.stringify(w).length)
 const other=await readArchive(file,state=>state.recovery)
 for(let i=0;i<12;i++){advance(w);advance(other)}
 assert.deepEqual(other.globe,w.globe)
 await assert.rejects(readArchive(new Blob(['{}']),()=>true))
})
