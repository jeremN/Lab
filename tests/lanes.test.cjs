const {test}=require('node:test'),assert=require('node:assert/strict')
const fs=require('fs'),vm=require('vm')
const read=name=>fs.readFileSync(__dirname+'/../labs/havres/'+name+'.js','utf8')
const source=[read('horizon'),read('voyages'),read('battle'),read('courrier'),read('comptoir'),read('armement'),read('fleet'),read('sea').split('const params=')[0]].join('\n')
const document={getElementById:()=>({append(){}}),createElement:()=>({}),querySelector(){},addEventListener(){}}
test('Les sept lignes de Havres assurent un aller-retour sur huit cartes',()=>{
for(const seed of [0,917,5261,45111,4117,43,628567,1818]){
 const arrivals=vm.runInNewContext(source+`
 let arrivals=Array(9).fill(0)
 const merchants=fleet.ships.filter(q=>q.path)
 for(let tick=0;tick<6000;tick++){
 t+=.05
 const before=merchants.map(q=>q.dir)
 fleet.step(.05)
 merchants.forEach((q,i)=>arrivals[i]+=Number(q.dir!==before[i]))
 }
 ;arrivals`,{document,window:{},localStorage:{getItem(){return JSON.stringify({seed,coin:1,level:1})}},addEventListener(){}})
 assert.ok(arrivals.every(n=>n>=2),'carte '+seed+' · '+arrivals)
}
})

test('Un front humide produit davantage de condensation',()=>{
 const scope={}
 scope.window=scope
 vm.runInNewContext(fs.readFileSync(__dirname+'/../labs/atmosphere-grid.js','utf8'),scope)
 const grid=scope.LabWeather.grid(new Float32Array(64),8,8)
 grid.init(.18)
 const dry=grid.update(2,7,.2,.3,.18,.1,false)
 grid.init(.94)
 const wet=grid.update(2,7,.2,.3,.94,.96,false)
 assert.ok(wet[1]>dry[1])
})

test('La passe des Brumes filtre le tirant et la charge selon la marée',()=>{
 const values=vm.runInNewContext(source+`
 p.a=-Math.PI/2
 function transit(k,phase,load=0){
  rig=k;t=phase/.19;p.load=load
  return clearance(gate(335),335)>0
 }
 ;[transit('sloop',-Math.PI/2),transit('sloop',0),transit('brig',.11),
 transit('brig',.11,2),transit('brig',Math.PI/2),transit('galleon',Math.PI/2)]`,
 {document,window:{},localStorage:{getItem(){return null}},addEventListener(){}})
 assert.deepEqual([...values],[false,true,true,false,true,false])
})

test('Grand Large · les deux lignes orientales font un aller-retour et les 13 ports sont accessibles',()=>{
 for(const seed of [0,247,8192]){
  const state={seed,coin:26,level:1,p:{x:2400,y:232},found:8191,pin:12}
  const ok=vm.runInNewContext(source+`
   const ships=fleet.ships.filter(o=>o.name==='Indiennes')
   let n=[0,0]
   for(let i=0;i<4000;i++){
    t+=.05
    const a=ships[0].dir,b=ships[1].dir
    fleet.step(.05)
    n[0]+=Number(a!==ships[0].dir);n[1]+=Number(b!==ships[1].dir)
   }
   ;ships.length===2&&n.every(count=>count>=2)&&trip.log.pin===12&&trip.log.found===8191&&trip.ports.length===13&&trip.ports.every(([x,y])=>depth(x,y)>0)
  `,{document,window:{location:{hash:'#large'}},localStorage:{getItem(){return JSON.stringify(state)}},addEventListener(){}})
  assert.ok(ok,'carte '+seed)
 }
})
