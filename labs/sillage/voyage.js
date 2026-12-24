import {solarFront,nebulaFlow} from './plasma.js'
import {civilTraffic} from './transit.js'
import {prepareLeg,legStep} from './odyssey.js'
import {cometField,cometY,jetAngle} from './comets.js'
import {random} from './render.js'

export const sectors={binary:'Sœurs de Kalde',pulsar:'Phare de Nox',belt:'Anneau de cuivre',nebula:'Dentelles de Myr',giant:'Anneaux de Sève',orbit:'Orbite de Lys',flare:'Couronne solaire',well:'Puits de Janus',ice:'Anneau de glace',yard:'Chantier Atlas',moon:'Ombre de Nacre',wreck:'Cimetière de Vesta',comet:'Pluie de comètes',relay:'Relais du Voile'}
export const phenomena={
  binary:'Deux soleils dévient la trajectoire selon leur phase orbitale.',
  pulsar:'Le faisceau tournant chauffe la coque. Favorise le bouclier.',
  belt:'Des fragments de cuivre circulent autour du plan orbital.',
  nebula:'Traverse les filaments. Observe le gaz bleu derrière tes propulseurs.',
  giant:'Des fragments de glace traversent les anneaux.',
  orbit:'Au-dessus des villes de Lys, observe les aurores.',
  flare:'Mets une roche entre toi et le front solaire venu de droite.',
  well:'La gravité courbe la trajectoire. Garde tes distances avec Janus.',
  wreck:'Des cargos éventrés encadrent la passe. Les coques sont solides.',
  comet:'Les queues des comètes dévient le vaisseau. Traverse-les de biais.',
  relay:'Les relais repoussent les vaisseaux pendant deux secondes. Traverse au vert.'
}
function frontier(sector,seed,science){
  const rand=random(seed+781)
  const objects=[],contacts=[]
  if(sector==='wreck'){
    for(let i=0;i<10;i++){
      const side=i%2?1:-1
      const x=-15+Math.floor(i/2)*7.5,y=side>0?10+rand()*1.5:-5-rand()*1.6
      const a=(rand()-.5)*.81+(i%3?0:Math.PI),r=1.5+rand()*.65
      objects.push({x,y,a,r})
      for(const d of [-1,0,1])contacts.push({x:x+d*r*Math.cos(a),y:y+d*r*Math.sin(a),r:r*.73})
    }
  }else if(sector==='comet'){
    for(let i=0;i<6;i++){
      const target=science&&i===2,r=target?.98:.47+rand()*.32
      const speed=target?1.85:2.7+rand()*1.45
      const o={x:i*6-13,phase:target?23:(31+rand()*8-4+i*12)%64,
        speed,vy:-speed,vx:0,r,mu:.86*r**3,spin:.44+rand()*.75,index:i}
      objects.push(o);contacts.push(o)
    }
  }else if(sector==='relay'){
    for(const x of [-4,3]){
      objects.push({x,phase:x<0?0:2})
      for(const y of [-3.6,8.5])contacts.push({x,y,r:1})
    }
  }
  function advance(t,p,dt){
    for(const o of objects){
      if(sector==='comet'){
        o.y=cometY(o,t);o.a=jetAngle(o,t)
      }else if(sector==='relay'){
        o.active=(t+o.phase)%6<2
        if(o.active&&p.y>-3.6&&p.y<8.5&&Math.abs(p.x-o.x)<1.6)
          p.vx+=dt*(p.x<o.x?-1:1)*19
      }
    }
  }
  return {objects,contacts,advance}
}
export const role=kind=>({vesper:'frigate',palan:'tanker',bastide:'frigate',cathedrale:'flagship',mante:'corvette',dard:'corvette',orque:'frigate',kite:'frigate',dread:'frigate',hangarship:'flagship',hauler:'tanker',destroyer:'frigate',cruiser:'frigate',tender:'tanker',lab:'corvette',fork:'tanker',cistern:'tanker',carrier:'flagship',miner:'tanker',supply:'tanker',courier:'corvette',survey:'corvette',salvager:'tanker'})[kind]||kind
export const jobs={vesper:'Escorte furtive',palan:'Fret sous pression',bastide:'Escorte lourde',cathedrale:'Sauvetage par drones',mante:'Relevé de proximité',dard:'Reconnaissance',orque:'Protection du convoi',kite:'Patrouille',dread:'Blocus',hangarship:'Couverture',hauler:'Remorquage lourd',destroyer:'Interception',cruiser:'Protection',tender:'Transfert',lab:'Analyse',fork:'Remorquage',cistern:'Transport cryogénique',carrier:'Récupération par drones',miner:'Extraction',supply:'Ravitaillement',courier:'Relevé express',survey:'Observation',salvager:'Fret de récupération',tanker:'Livraison fragile',frigate:'Escorte du convoi',corvette:'Cartographie',flagship:'Sauvetage'}
export function chart(opts={}){
  const number=(x,min,max,fallback)=>Number.isInteger(x)&&x>=min&&x<=max?x:fallback
  return {seed:number(opts.seed,1,999999,721),sector:Object.hasOwn(sectors,opts.sector)?opts.sector:'yard',
    density:number(opts.density,0,22,14),traffic:number(opts.traffic,0,6,3),marks:number(opts.marks,0,5,3)}
}
export function fromLink(hash){
  if(!hash.startsWith('#carte=')||hash.length>90)return
  const [sector,...values]=hash.slice(7).split('.')
  if(values.length!==4||!Object.hasOwn(sectors,sector)||values.some(s=>!/^\d{1,6}$/.test(s)))return
  const [seed,density,traffic,marks]=values.map(Number)
  const opts=chart({sector,seed,density,traffic,marks})
  if(linkCode(opts)===hash)return opts
}
export const linkCode=o=>'#carte='+[o.sector,o.seed,o.density,o.traffic,o.marks].join('.')
const distance=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
export function voyage(world,options){
  const {player:p,rocks,moon,kind}=world
  const {seed,sector,traffic,density,marks}=chart(options)
  const rand=random(seed),job=options.contract?role(kind):null
  const science=sector==='comet'&&job==='corvette'
  const count=science?1:job==='tanker'?0:job?3:marks
  const port={port:true,x:sector==='moon'?5:10,y:1,vx:0,vy:0}
  const atlas=options.space&&sector==='yard'&&!options.chapter&&!options.contract
  const freighter=atlas?{freight:true,x:-5,y:3,vx:0,vy:0}:null
  const epoch=options.elapsed||0
  const targets=Array.from({length:count},(_,i)=>({
    x:-7+(port.x+5)*(i+1)/(count+1),y:(i%2?5:0)+rand()*1.4,vx:0,vy:0
  }))
  if(science)targets[0].sample=true
  targets.push(port)
  const ships=Array.from({length:traffic},(_,i)=>({phase:rand()*6.28,lane:i%2?8+i:-10-i}))
  const rescue=(sector==='wreck'||sector==='nebula')&&job==='frigate'
  const survivors=rescue?targets.slice(0,-1).map((q,i)=>{
    q.deadline=12+i*10
    return {x:q.x,y:q.y,a:rand()*6.28}
  }):[]
  const convoy=options.chapter==='convoy'||job==='frigate'&&!rescue?{x:-10,y:5,a:0,vx:0,vy:0}:null
  const {objects,contacts,advance}=frontier(sector,seed,science)
  const route={science,density:0,survivors,saved:0,objects,contacts,sector,targets,ships,convoy,port,job,index:0,hold:0,damage:options.damage||0,done:false,
    freighter,collect:atlas&&!options.docked&&!options.atlasSkip&&!options.atlasStage&&!options.cargo&&options.delivery!==sector,
    get next(){return this.scan?this.site:this.order?this.order:this.collect?freighter:targets[this.index]},update,steer,impact}
  if(sector==='nebula'){
    route.cloud=nebulaFlow(112)
    route.cloudTick=0
  }
  // Keep the approach corridor clear at launch.
  const background=rocks.filter(o=>o!==moon)
  rocks.length=0
  if(moon)rocks.push(moon)
  const rockCount=['giant','flare','belt'].includes(sector)?16:phenomena[sector]?0:density
  for(const [i,o] of background.slice(0,rockCount).entries()){
    const a=6.283*(i+rand()*.32)/rockCount,r=16+rand()*6
    o.x=Math.cos(a)*r;o.y=Math.sin(a)*r
    if(sector==='ice'||sector==='giant'||sector==='belt'){o.vx=-Math.sin(a)*.38;o.vy=Math.cos(a)*.38;o.rate=.13}
    if(options.space&&Math.abs(o.y)<5)o.y=o.y>0?7:-7
    // Keep Atlas and its approach lanes free of large foreground rocks.
    if(atlas&&Math.hypot(o.x-port.x,o.y-(port.y-14.25))<13+o.r)continue
    rocks.push(o)
  }
  // Three broken belts outside the original shipping lanes. Preserve mission RNG.
  if(options.space)for(let i=0;i<24;i++){
    const a=6.283*(i%8+.5)/8+Math.sin(seed+i*47)*.19
    const d=42+21*Math.floor(i/8)+4*Math.cos(seed+i)
    const r=(sector==='belt'?1:.53)*(1.6+3.1*Math.sin(i+seed)**2)
    rocks.push({x:d*Math.cos(a),y:d*Math.sin(a),r,vx:0,vy:0,spin:a,rate:.012,
      meshId:i%18,hp:Math.ceil(r*1.6),flash:0})
  }
  Object.assign(p,{vx:0,vy:0,a:0})
  if(options.chapter)prepareLeg(route,options,p)
  if(sector==='flare')for(const [i,x] of [-7,1,7].entries())Object.assign(rocks[i],{x,y:-4,r:1.55})
  function impact(speed){
    if(job==='tanker'&&speed>3&&!p.flash){
      route.damage=Math.min(3,route.damage+1);p.flash=.7
      if(route.damage===3)route.failed='Cargaison perdue'
    }
  }
  function steer(input){
    const t=route.next
    let x=input.x,y=input.y
    if(input.guide&&!route.done&&!input.brake){
      const dx=t.x-p.x,dy=t.y-p.y,d=Math.hypot(dx,dy)
      const gain=Math.min(1.7,4.6/Math.max(.01,d))
      const vx=t.vx+dx*gain,vy=t.vy+dy*gain
      if(world.inertial){
        x=(vx-p.vx)*3.2;y=(vy-p.vy)*3.2
        if(moon){
          const k=moon.mu/Math.max(moon.r,distance(moon,p))**3
          x-=(moon.x-p.x)*k;y-=(moon.y-p.y)*k
        }
        x/=11*p.drive;y/=11*p.drive
      }else{
        x=vx*.141/Math.sqrt(p.drive);y=vy*.141/Math.sqrt(p.drive)
      }
    }
    if(input.guide&&sector==='relay'&&!route.done){
      const o=objects.find(o=>o.active&&o.x>p.x&&o.x-p.x<3.2&&t.x>o.x)
      if(o)x=Math.min(x,-p.vx*.6)
    }
    const a=Math.hypot(x,y)>.01?Math.atan2(y,x):p.a
    return {x,y,a:input.angle??a}
  }
  function update(dt){
    const time=world.time
    advance(time,p,dt)
    flyby(p,sector,time,dt)
    if(sector==='pulsar'){
      const d=p.x*Math.sin(time*.65)-p.y*Math.cos(time*.65)
      route.ionLoad=Math.exp(-d*d*.46)
      p.shield=Math.max(0,p.shield-dt*route.ionLoad*(p.power===2?.37:.89))
    }
    if(route.cloud){
      // Independent of rendering rate and graphics preset.
      const target=Math.floor(time*20+1e-7)
      route.cloudTick=Math.max(route.cloudTick,target-4)
      while(route.cloudTick<target){
        route.cloud.step(.05,p,route)
        route.cloudTick++
      }
      route.cloud.expose(route,p,dt)
    }
    if(sector==='flare'){
      solarFront(route,p,rocks,time,dt)
    }
    if(sector==='comet'){
      route.density=cometField(objects,p,time,dt)
      if(science){
        const o=objects[2],q=targets[0]
        q.x=o.x-.85;q.y=o.y+2.35;q.vy=o.vy
      }
    }
    if(atlas){
      // Service collar travels with the carrier. Guide matches both velocity components.
      const t=epoch+time
      freighter.x=-5+2.6*Math.sin(t*.18);freighter.vx=.468*Math.cos(t*.18)
      freighter.y=3+.65*Math.sin(t*.31);freighter.vy=.2015*Math.cos(t*.31)
    }else{
      port.y=1+2*Math.sin(time*.39);port.vy=.78*Math.cos(time*.39)
    }
    civilTraffic(route,time)
    if(convoy){
      const a=Math.atan2(p.y-convoy.y,p.x-convoy.x)
      const v=Math.min(3.9,Math.max(0,distance(convoy,p)-2)*2)
      if(v>.01)convoy.a=a
      convoy.x+=dt*v*Math.cos(a);convoy.y+=dt*v*Math.sin(a)
    }
    if(job==='flagship')for(const [i,q] of targets.entries()){
      if(q.port)continue
      q.vy=.32*Math.cos(time*.4+i);q.y+=q.vy*dt
    }
    for(const [i,s] of survivors.entries()){
      if(!s.safe)continue
      const x=p.x-2.4-i*.62,y=p.y+(i%2?-1:1)*(1+i*.55)
      const gain=Math.min(2,6/Math.max(.01,Math.hypot(x-s.x,y-s.y)))
      s.a=Math.atan2(y-s.y,x-s.x)
      s.x+=(x-s.x)*gain*dt;s.y+=(y-s.y)*gain*dt
    }
    const t=route.next
    if(route.chapter){
      legStep(route,p,time,dt)
      if(!t.port||route.failed)return
    }
    if(t.deadline&&time>=t.deadline){
      survivors[route.index].lost=true
      route.hold=0;route.index++
      return
    }
    route.relative=Math.hypot(p.vx-t.vx,p.vy-t.vy)
    if(route.done)return
    if(t.contact||t.gate)return
    if(t.site){
      route.hold=distance(p,t)<1.9&&route.relative<1.6?route.hold+dt:0
      if(route.hold>=1.2){route.hold=0;route.surveyed=true;route.scan=false}
      return
    }
    if(t.freight){
      route.hold=distance(p,t)<1.45&&route.relative<.95?route.hold+dt:0
      if(route.hold>=1.5){
        route.hold=0;route.collect=false;route.loaded=true
      }
      return
    }
    if(t.sample){
      // Three seconds of cumulative exposure in the sampling zone.
      if(t.y< -20){route.failed='Comète hors de portée';return}
      if(distance(p,t)<1.07&&route.relative<1.15&&route.density>.17)route.hold+=dt
      if(route.hold>=3){route.index++;route.hold=0}
      return
    }
    if(job==='corvette'&&!t.port&&time>=40)route.failed='Balises dans l’ombre'
    if(route.failed)return
    const near=distance(p,t)<(t.port?1.55:2)
    const ready=t.port?route.relative<.95:
      job==='flagship'?world.drones.some(d=>d.age>.2):
      rescue?route.relative<2.8:
      job==='frigate'?distance(convoy,p)<4&&route.relative<2.8:true
    route.hold=near&&ready?route.hold+dt:0
    if(route.hold>=(t.port?.65:.06)){
      route.hold=0
      if(rescue&&!t.port){survivors[route.index].safe=true;route.saved++}
      if(t.port){
        route.done=true
        Object.assign(p,{x:t.x,y:t.y,vx:t.vx,vy:t.vy})
      }
      else route.index++
    }
  }
  update(0)
  return route
}

// Moving sources can exchange orbital energy with the ship during a flyby.
// Use the same positions and softened field for flight, charting and display.
export function orbitBody(sector,time,j){
 if(sector==='binary'){
  const s=j?-9:9
  return {x:s*Math.cos(.17*time),y:s*Math.sin(.17*time),mu:18,soft:7}
 }
 const a=time*(.08+j*.03)+j*2.1
 return {x:15*Math.cos(a),y:7*Math.sin(a)-3,mu:5+j*3,soft:3.6}
}
export function flyby(p,sector,time,dt){
 const n=sector==='binary'?2:sector==='giant'?3:0
 for(let j=0;j<n;j++){
  const m=orbitBody(sector,time,j),x=m.x-p.x,y=m.y-p.y
  const k=dt*m.mu/(x*x+y*y+m.soft)**1.5
  p.vx+=k*x;p.vy+=k*y
 }
}
