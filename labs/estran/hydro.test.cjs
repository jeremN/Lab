const test=require('node:test')
const assert=require('node:assert/strict')
const Shore=require('./hydro.js')
const n=65,center=32*n+32
function fixture(){
 const bed=new Float32Array(n*n)
 for(let i=0;i<bed.length;i++)bed[i]=Math.min(.5,(21-Math.hypot(i%n-32,Math.floor(i/n)-32))*.08)
 const water=new Shore(n,bed)
 water.reset()
 water.erosion=false
 return water
}
function run(w,t){
 for(let i=1;i<=t*60;i++){
  w.step()
  if(i%6===0)w.shore()
 }
 assert.ok(w.depth.every(v=>Number.isFinite(v)&&v>=0))
}
function pond(w){
 for(let x=-4;x<=4;x++)for(let y=-4;y<=4;y++)w.bed[center+x+n*y]=-.53
}
function canal(w,h){
 for(let x=5;x<27;x++)for(let y=-1;y<=1;y++)w.sculpt(center+x+n*y,h)
}
test('Bassin isolé et migration de la version 1.0',()=>{
 const w=fixture()
 pond(w)
 w.mode='high'
 run(w,12)
 assert.equal(w.depth[center],0)
 assert.equal(w.moisture[center],0)
 w.reset()
 assert.equal(w.depth[center],0)
})
test('Propagation depuis la mer, fermeture et recharge',()=>{
 const w=fixture()
 pond(w);canal(w,-.37)
 w.step()
 assert.equal(w.depth[center],0)
 run(w,12)
 assert.ok(w.depth[center]>.35)
 for(let z=-2;z<=2;z++){
  const i=center+9+n*z
  w.sculpt(i,.6)
 }
 const saved=w.snapshot()
 w.reset(saved)
 w.mode='low'
 run(w,15)
 assert.ok(w.depth[center]>.35)
})
test('Un seuil laisse passer la marée haute et retient une flaque au reflux',()=>{
 const w=fixture()
 pond(w);canal(w,.08)
 w.mode='low';run(w,9)
 assert.equal(w.depth[center],0)
 w.mode='high';run(w,30)
 assert.ok(w.depth[center]>.6)
 w.mode='low';run(w,20)
 assert.ok(w.depth[center]>.49&&w.depth[center]<.67)
})
test('Érosion facultative, transfert de sable et plateau sec préservé',()=>{
 const w=fixture(),before=w.bed.slice()
 run(w,15)
 assert.deepEqual(w.bed,before)
 w.erosion=true
 run(w,35)
 const sum=a=>a.reduce((x,y)=>x+y,0)
 assert.ok(Math.abs(sum(before)-sum(w.bed))<.002)
 assert.ok(w.bed.some((v,i)=>Math.abs(v-before[i])>.001))
 assert.equal(w.bed[center],.5)
})
function wall(angle=Math.PI/2,len=1.2){
 return {kind:'wall',x:1.2,z:0,angle,len,size:1}
}
test('Mur droit ou oblique, même après sauvegarde et retrait',()=>{
 for(const a of [Math.PI/2,Math.PI/4,-Math.PI/4]){
  const w=fixture()
  pond(w);canal(w,-.37)
  w.setWalls([wall(a)],.1)
  w.reset()
  w.mode='high'
  run(w,12)
  assert.equal(w.depth[center],0)
  assert.ok(w.depth[center+17]>.35)
  w.reset(w.snapshot())
  run(w,2)
  assert.equal(w.depth[center],0)
  w.setWalls([],.1)
  run(w,10)
  assert.ok(w.depth[center]>.35)
 }
})
test('Pose en eau vive, murs superposés et eau retenue au reflux',()=>{
 const w=fixture()
 pond(w);canal(w,-.37)
 w.mode='high';run(w,15)
 const amount=w.depth[center]
 w.setWalls([wall(),wall(Math.PI/3)],.1)
 w.setWalls([wall()],.1)
 w.mode='low';run(w,15)
 assert.ok(w.depth[center]>amount-.05)
 assert.equal(w.depth[center+12],0)
})
test('L’eau contourne un mur trop court et traverse une arche',()=>{
 for(const item of [wall(Math.PI/2,.12),{...wall(),kind:'gate'}]){
  const w=fixture()
  pond(w);canal(w,-.37)
  w.setWalls([item],.1)
  run(w,12)
  assert.ok(w.depth[center]>.32)
 }
})
test('Pluie progressive dans un bassin isolé, sable humide et rétention après éclaircie',()=>{
 const w=fixture()
 pond(w)
 w.mode='hold'
 for(let i=0;i<100;i++)w.shore(.5)
 assert.ok(Math.abs(w.depth[center]-.09)<.001)
 assert.equal(w.depth[center+8],0)
 assert.ok(w.moisture[center+8]>0)
 run(w,3)
 assert.ok(Math.abs(w.depth[center]-.09)<.001)
 for(let i=0;i<700;i++)w.shore(1)
 assert.ok(Math.abs(w.depth[center]-1.03)<.001)
})
test('Le mur retient la pluie, une brèche rétablit le drainage',()=>{
 const w=fixture()
 pond(w);canal(w,-.53)
 w.setWalls([{kind:'wall',angle:Math.PI/2,x:1,z:0,size:1,len:1.6}],.1)
 for(let i=0;i<60;i++){w.step();if(i%6===0)w.shore(1)}
 assert.ok(w.depth[center]>.01)
 assert.equal(w.depth[center+10],0)
 w.setWalls([],.1)
 w.shore(1)
 assert.ok(w.spill[center]<0)
 w.sculpt(center+1,-.8)
 assert.equal(w.spill,null)
})
test('Sable meuble facultatif, volume conservé et meilleure tenue humide',()=>{
 const w=fixture()
 w.bed[center]=.64
 const volume=()=>w.bed.reduce((a,b)=>a+b,0)
 const before=volume()
 w.shore()
 assert.ok(w.bed[center]>.639)
 w.loose=true
 w.moisture[center]=1
 w.shore()
 assert.ok(w.bed[center]>.639)
 w.moisture[center]=0
 w.shore()
 assert.ok(w.bed[center]<.639)
 assert.ok(Math.abs(before-volume())<1e-6)
 const state=w.snapshot()
 w.reset(state)
 assert.ok(w.loose)
 w.reset()
 assert.equal(w.loose,false)
})
test('Plateau plein rectangulaire sec, entrée par un bord creusé et retour au carré',()=>{
 const bed=new Float32Array(n*n).fill(.5)
 const w=new Shore(n,bed)
 w.setBounds(16)
 w.reset();run(w,1)
 assert.ok(w.depth.every(v=>v===0))
 for(let i=0;i<=16;i++)w.sculpt(center-i*n,-.4)
 run(w,3)
 assert.ok(w.depth[center]>.1)
 assert.ok(w.depth.slice(0,16*n).every(x=>x===0))
 w.setBounds(0)
 w.reset()
 assert.equal(w.depth[center],0)
 assert.ok(w.blocked.every(x=>!x))
})
test('Le seau déplace un volume fini, conserve son contenu et respecte les murs',()=>{
 const w=fixture()
 const v=()=>w.depth.reduce((a,b)=>a+b,w.bucket)
 w.depth[center]=.8
 w.depth[center+1]=1
 w.blocked[center+1]=1
 w.depth[center+2]=.7
 const before=v()
 assert.equal(w.transfer(center),true)
 assert.ok(Math.abs(w.bucket-.8)<1e-6)
 assert.equal(w.transfer(center+1),false)
 assert.ok(Math.abs(w.depth[center+2]-.7)<1e-6)
 assert.equal(w.transfer(center+10),true)
 assert.equal(w.bucket,0)
 assert.ok(Math.abs(v()-before)<1e-5)
 assert.equal(w.transfer(center),false)
})
test('Le compactage humide stabilise la pente et résiste à la sauvegarde',()=>{
 const w=fixture()
 w.loose=true
 assert.equal(w.tamp(center,1),false)
 w.moisture[center]=.8
 w.bed[center]=.83
 assert.equal(w.tamp(center,1),true)
 w.reset(w.snapshot())
 assert.equal(w.compaction[center],1)
 w.shore()
 assert.ok(w.bed[center]>.829)
 w.sculpt(center,.82)
 assert.equal(w.compaction[center],0)
 w.shore()
 assert.ok(w.bed[center]<.82)
})
test('Le soleil accélère le séchage sans vider les bassins',()=>{
 const a=fixture(),b=fixture()
 a.moisture[center]=b.moisture[center]=1
 for(let i=0;i<50;i++){a.shore(0,1.5);b.shore(0,.35)}
 assert.ok(a.moisture[center]<b.moisture[center]-.3)
})
test('La houle se propage depuis le bord sans mouiller une cuvette fermée',()=>{
 const w=fixture()
 pond(w)
 w.waves=.16;w.mode='hold'
 const i=center+27,d=w.depth[i]
 let max=0
 for(let k=0;k<480;k++){
  w.step()
  max=Math.max(max,Math.abs(w.depth[i]-d))
 }
 assert.ok(max>.04)
 assert.equal(w.depth[center],0)
 const snapshot=w.snapshot()
 w.reset(snapshot)
 assert.equal(w.waveTime,snapshot.waveTime)
 assert.equal(w.waves,.16)
})
test('Une écluse s’ouvre et se ferme sans modifier le fond',()=>{
 const w=fixture(),gate={kind:'lock',size:1,x:0,z:0,angle:0}
 w.setWalls([gate],.1)
 assert.equal(w.blocked[center],1)
 w.setWalls([{...gate,open:true}],.1)
 assert.equal(w.blocked[center],0)
 assert.equal(w.bed[center],.5)
})
test('Aqueduc entre deux fosses isolées, transfert vers la plus basse',()=>{
 const w=fixture(),a=center-10,b=center+10
 w.sculpt(a,-.2);w.sculpt(b,-.2);w.depth[a]=.4
 w.setWalls([{kind:'canal',size:1,len:2,x:0,z:0,angle:0}],.1)
 run(w,1)
 assert.ok(Math.abs(w.depth[b]-.2)<1e-5)
 assert.ok(Math.abs(w.depth[a]+w.depth[b]-.4)<1e-5)
})
test('La houle directionnelle et son amortissement survivent au rechargement',()=>{
 const w=fixture()
 w.mode='hold';w.direction='north';w.drag=.975;w.waves=.16
 w.reset(w.snapshot())
 assert.equal(w.direction,'north')
 assert.equal(w.drag,.975)
 for(let i=0;i<45;i++)w.step()
 assert.ok(w.depth[32]+w.bed[32]>.08)
 assert.ok(Math.abs(w.depth[n*n-33]+w.bed[n*n-33])<.001)
 pond(w);run(w,8)
 assert.equal(w.depth[center],0)
})
test('La boue retient l’humidité et se mélange au sable sec',()=>{
 const w=fixture()
 w.mix(center,'mud',1)
 w.mix(center+1,'wet',1)
 w.moisture[center+1]=1
 for(let k=0;k<50;k++)w.shore()
 assert.ok(w.moisture[center]>w.moisture[center+1]+.15)
 w.reset(w.snapshot())
 assert.equal(w.mud[center],1)
 w.mix(center,'dry',.5)
 assert.equal(w.mud[center],.5)
 w.reset({})
 assert.equal(w.mud[center],0)
})
test('Une source active alimente la plage et peut être fermée',()=>{
 const w=fixture(),spring={kind:'spring',x:0,z:0,rate:.05}
 w.setWalls([spring],.1)
 run(w,1)
 const volume=()=>w.depth.slice(center-4,center+5).reduce((a,b)=>a+b,0)
 assert.ok(volume()>0)
 w.setWalls([{...spring,off:true}],.1)
 assert.equal(w.sources.length,0)
})
test('Pompe en montée, volume conservé et prise à sec',()=>{
 const w=fixture(),a=center-10,b=center+10
 w.sculpt(a,-.4);w.sculpt(b,.1);w.depth[a]=.2
 w.setWalls([{kind:'pump',size:1,len:2,x:0,z:0,angle:0,rate:.03}],.1)
 run(w,1)
 assert.equal(w.depth[a],0)
 assert.ok(Math.abs(w.depth[b]-.2)<1e-5)
})
test('Déversoir à seuil, retour au repos et conservation du volume',()=>{
 const w=fixture(),a=center-3,b=center+3
 w.sculpt(a,-.2);w.sculpt(b,-.2);w.depth[a]=.25
 w.setWalls([{kind:'weir',x:0,z:0,len:1.9,size:1,angle:Math.PI/2,sill:.1}],.1)
 run(w,1)
 assert.equal(w.depth[b],0)
 w.depth[a]=.48
 run(w,2)
 assert.ok(Math.abs(w.depth[a]-.30)<.001)
 assert.ok(Math.abs(w.depth[b]-.18)<.001)
})
test('Une tempête anime les bords même par mer calme, sans traverser une digue',()=>{
 const w=fixture()
 pond(w);w.mode='hold';w.storm=1
 run(w,1)
 assert.ok(w.depth[32]+w.bed[32]>.3)
 assert.equal(w.depth[center],0)
})
test('Le pont-levis laisse passer le courant dans les deux positions',()=>{
 const water=fixture(),control=fixture()
 for(const w of [water,control]){
  w.bed.fill(-.3)
  w.reset({mode:'hold',erosion:false})
  w.depth[center-3]+=.4
 }
 for(const open of [false,true]){
  water.setWalls([{kind:'drawbridge',x:0,z:0,len:2,size:1,angle:0,open}],.1)
  run(water,.5);run(control,.5)
  assert.deepEqual(water.depth,control.depth)
  assert.ok(water.depth[center+2]>.3)
 }
})
test('Le worker et le calcul local conservent les mêmes grilles après une édition',()=>{
 const vm=require('node:vm'),fs=require('node:fs')
 let reply
 const scope={onmessage:null,Shore,importScripts(){},postMessage(data,transfer){
  reply=structuredClone(data,{transfer})
 }}
 vm.runInNewContext(fs.readFileSync(require.resolve('./physics-worker.js'),'utf8'),scope)
 const w=fixture()
 w.setBounds(4)
 w.setWalls([{kind:'spring',x:1,z:0,rate:.035},
  {kind:'pump',size:1,len:2,x:0,z:0,angle:0,rate:.012}],.1)
 w.loose=true;w.waves=.07;w.mud[center]=.8
 w.launchWave(4)
 let buffer=new ArrayBuffer(4*n*n*Shore.fields.length)
 for(let k=0;k<16;k++){
  if(k===8){w.sculpt(center,-.33);w.mode='high'}
  const precise=k>=8,steps=precise?3:k%2?12:6,offset=precise?k%2*3:0
  const data={precise,offset,revision:k,seed:k%8?null:w.seed(),steps,storm:.5,rain:1,drying:.4,buffer}
  scope.onmessage({data:structuredClone(data,{transfer:[buffer]})})
  assert.equal(buffer.byteLength,0)
  buffer=reply.buffer
  w.storm=.5
  let changed=false
  for(let i=1;i<=steps;i++){
   w.step(precise)
   if((offset+i)%6===0&&w.shore(1,.4))changed=true
  }
  assert.equal(reply.changed,changed)
  assert.equal(reply.revision,k)
  assert.equal(reply.phase,w.phase)
  assert.equal(reply.waveTime,w.waveTime)
  assert.deepEqual(reply.pulse,w.pulse)
  assert.equal(reply.flows[0],w.pipes[0].flow)
  Shore.fields.forEach((field,index)=>assert.deepEqual(new Float32Array(buffer,4*index*n*n,n*n),w[field]))
 }
})
test('Océan vivant reste facultatif et la grande vague ne traverse pas une enceinte',()=>{
 const w=fixture()
 assert.equal(w.live,false)
 w.phase=Math.PI/2
 assert.equal(w.level,.28)
 w.live=true
 assert.equal(w.level,.46)
 assert.equal(w.seed().live,true)
 assert.equal(w.snapshot().live,undefined)
 w.mode='hold'
 w.bed.fill(1);w.bed[center]=-.4
 w.bed[1]=0
 w.waveTime=2-1/60
 w.step()
 assert.ok(w.depth[1]>.8)
 assert.equal(w.depth[center],0)
})
test('Le courant dépose du sable en aval sans franchir un mur ni perdre de masse',()=>{
 const w=fixture()
 w.bed.fill(0);w.depth.fill(.1)
 w.east.fill(0);w.south.fill(0)
 w.east[center]=w.east[center+1]=.02
 w.blocked[center+2]=1
 w.transport()
 assert.ok(w.bed[center]<0&&w.bed[center+1]>0)
 assert.equal(w.bed[center+2],0)
 assert.ok(Math.abs(w.bed.reduce((a,b)=>a+b,0))<1e-8)
})

test('Ultra conserve le volume et ne traverse pas une digue, même en changeant de profil',()=>{
 const w=new Shore(n,new Float32Array(n*n))
 w.erosion=false
 w.mode='fixed'
 for(const i of w.rim)w.blocked[i]=1
 for(let y=0;y<n;y++)w.blocked[y*n+32]=1
 w.depth[center-1]=1
 w.depth[center-2]=.75
 for(let i=0;i<180;i++)w.step(i%30<21)
 assert.ok(Math.abs(w.depth.reduce((a,b)=>a+b,0)-1.75)<1e-5)
 assert.ok(w.depth.every((d,i)=>d>=0&&(i%n<32||d===0)))
 assert.ok(w.depth[center-7]>0)
})

test('Ultra synchronise pluie, marée et érosion par lots de trois ou douze',()=>{
 const a=fixture(),b=fixture()
 a.erosion=b.erosion=true
 a.waves=b.waves=.19
 a.advance(60,.001,.0002,true)
 for(let i=0;i<60;i+=3)b.advance(3,.001,.0002,true,i)
 for(const name of Shore.fields)assert.deepEqual(a[name],b[name])
 assert.equal(a.phase,b.phase)
 assert.equal(a.waveTime,b.waveTime)
 const c=fixture()
 let shores=0
 c.shore=()=>{shores++}
 c.advance(3,0,0,true)
 c.advance(6,0,0,false,3)
 c.advance(3,0,0,true,9)
 assert.equal(shores,2)
})
test('Les cinq vagues ponctuelles donnent des crêtes croissantes sans houle continue',()=>{
 let last=0
 for(let size=1;size<=5;size++){
  const w=new Shore(n,new Float32Array(n*n).fill(-1))
  w.reset({mode:'hold',erosion:false,direction:'north'})
  assert.ok(w.launchWave(size))
  assert.equal(w.live,false)
  assert.equal(w.waves,0)
  let peak=0
  for(let i=0;i<120;i++){
   w.step()
   peak=Math.max(peak,w.depth[12*n+32]-1)
  }
  assert.ok(peak>last+.05)
  last=peak
 }
})
test('La vague conserve son cap sur une carte réduite et respecte la digue',()=>{
 const w=new Shore(n,new Float32Array(n*n))
 w.setBounds(5)
 w.reset({mode:'hold',erosion:false,direction:'north'})
 w.setWalls([{kind:'wall',x:0,z:0,len:6.4,size:1,angle:0}],.1)
 w.launchWave(5)
 w.direction='south'
 for(let i=0;i<180;i++){
  w.step(true)
  if(i===60)assert.ok(w.depth[5*n+32]>.5)
  if(i===90)assert.ok(w.depth[28*n+32]>.1)
  assert.ok(w.depth.subarray(35*n).every(d=>d===0))
 }
 run(w,5)
 assert.equal(w.pulse,null)
 w.direction='all'
 w.launchWave(5)
 run(w,8)
 assert.equal(w.pulse,null)
})
test('La crête arrive plus tôt en eau profonde dans les deux modes de calcul',()=>{
 function arrival(depth,precise){
  const w=new Shore(n,new Float32Array(n*n).fill(-depth))
  w.reset({mode:'hold',erosion:false,direction:'north'})
  w.launchWave(2)
  for(let i=0;i<140;i++){
   w.step(precise)
   if(w.depth[20*n+32]-depth>.02)return i
  }
  assert.fail('Le front de la vague n’a pas atteint la sonde')
 }
 for(const precise of [true,false])assert.ok(arrival(1,precise)<arrival(.15,precise))
})
test('Une brèche laisse passer la vague géante, une petite vague épargne la digue',()=>{
 const wall={kind:'wall',angle:0,x:0,z:0,len:6.4,size:1}
 const tower={kind:'tower',angle:0,x:0,z:1,size:.8}
 for(const [size,enabled] of [[1,true],[5,false],[5,true]]){
  const w=new Shore(n,new Float32Array(n*n))
  w.reset({mode:'hold',erosion:false,direction:'north'})
  w.setWalls([wall],.1)
  w.launchWave(size,enabled)
  let damage=0,behind=0
  for(let i=0;i<60;i++){
   w.advance(6,0,0,false)
   if(damage<1){
    assert.equal(w.waveHit(tower,.1),0)
    damage+=.1*w.waveHit(wall,.1)
    if(damage>=1)w.setWalls([],.1)
   }
   behind=Math.max(behind,w.depth[42*n+32])
  }
  if(size===5&&enabled){
   assert.ok(damage>=1)
   assert.ok(behind>.1)
  }else{
   assert.equal(damage,0)
   assert.equal(behind,0)
  }
 }
})
test('Le choc dépend de la montée locale et du compactage des appuis',()=>{
 const w=new Shore(n,new Float32Array(n*n).fill(-1))
 const wall={kind:'wall',angle:Math.PI/2,x:0,z:0,len:4,size:1}
 w.reset({mode:'hold'});w.setWalls([wall],.1)
 w.launchWave(5)
 assert.equal(w.waveHit(wall,.1),0)
 w.depth[center+18*n+3]+=.4
 const loose=w.waveHit(wall,.1)
 assert.ok(loose>0)
 w.compaction.fill(1)
 assert.ok(w.waveHit(wall,.1)<loose)
 w.reset()
 assert.equal(w.waveHit(wall,.1),0)
})
test('Le ressac suit un chenal ouvert et épargne un bassin isolé même rempli',()=>{
 const w=new Shore(n,new Float32Array(n*n))
 w.setBounds(4)
 w.reset({mode:'hold'})
 const mask=new Uint8Array(n*n)
 for(let row=4;row<=32;row++)w.depth[row*n+32]=.09
 w.depth[center+2]=.18
 w.oceanMask(mask)
 assert.equal(mask[center],1)
 assert.equal(mask[center+2],0)
 w.setWalls([{kind:'wall',x:0,z:-1,len:2,size:1,angle:0}],.1)
 w.oceanMask(mask)
 assert.equal(mask[center],0)
 assert.equal(w.depth[center],Math.fround(.09))
 assert.equal(mask[4*n+32],1)
})
test('Le ressac efface les sillons mouillés sans aplanir le terrain',()=>{
 const s=fixture()
 for(const i of [center,center+1,center+2]){
  s.ridges[i]=i===center?-.04:.04
  s.bed[i]+=s.ridges[i]
 }
 s.depth[center]=s.depth[center+1]=.09
 assert.ok(s.shore())
 assert.ok(s.bed[center]>.46&&s.bed[center]<.5)
 s.reset(s.snapshot())
 for(let i=0;i<100;i++)s.shore()
 assert.ok(Math.abs(s.bed[center]-.5)<1e-5&&Math.abs(s.bed[center+1]-.5)<1e-5)
 assert.ok(s.bed[center+2]>.539)
})
