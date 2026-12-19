const {hypot,min,max,cos,sin}=Math
const dist=(a,b)=>hypot(a.x-b.x,a.y-b.y)
export const orbitalMap={ships:[[72,30],[11,25],[28,49],[22,10],[14,45]],rocks:[[32,16,3],[56,47,3],[42,36,3],[74,9,3],[91,53,4]]}
export function armada(g,vessel){
 g.p.hp=g.p.max;g.p.shield=g.p.capacity
 let serial=-10
 const add=(kind,x,y,r,hp)=>{
  const q=Object.assign(vessel(x,y,serial--),{kind,r,hp,max:hp,selected:false,order:'escort',a:Math.PI})
  g.ships.push(q);return q
 }
 const carrier=add('hangarship',82,42,3.8,85),base=add('station',88,21,4,125)
 const halo=add('halo',88,34,4.35,76)
 halo.guns=[];halo.order='move';halo.dest={x:88,y:34}
 halo.radius=14
 base.guns=[];base.modules=[];carrier.stock=4
 const wing=g.wing={base,carrier,halo,scrap:6,formation:0,recall:false,notice:'Sélectionne les coques bleues',next:14,waves:2,queue:null}
 Object.assign(wing,{ammo:3,scanUntil:0,scanReady:0})
 function scan(){
  if(!halo.hp||g.time<wing.scanReady)return
  wing.scanReady=g.time+18;wing.scanUntil=g.time+9
  wing.notice='Échos de Halo · analyse des coques et des renforts'
 }
 function supply(){
  if(!base.hp||wing.shipment||wing.ammo>=3)return
  if(wing.scrap<2){wing.notice='Ravitaillement · 2 alliages requis';return}
  wing.scrap-=2
  wing.shipment={x:base.x,y:base.y,hp:3}
  wing.notice='Navette en route · couvre son approche'
 }
 const escorts=()=>g.ships.filter(q=>q.id<0&&q!==base&&q.hp&&!q.fighter)
 const chosen=()=>escorts().filter(q=>q.selected)
 for(const y of [20,39])add('corvette',68,y,2,43).selected=true
 function group(q){
  if(q!==base&&q.hp&&q.id<0&&!q.fighter){
   q.selected=!q.selected
   if(q===halo)wing.notice=q.selected?'Halo · déplace le relais de boucliers':'Halo reste en position'
  }
 }
 function command(point){
  const enemy=g.ships.find(q=>q.id>0&&q.hp&&dist(q,point)<5)
  const wreck=g.ships.find(q=>q.id>0&&!q.hp&&!q.stripped&&dist(q,point)<4)
  chosen().forEach((q,i)=>{
   if(q===halo){
    q.order='move';q.dest={x:max(5,min(95,point.x)),y:max(5,min(55,point.y))}
    return
   }
   q.order=enemy?'attack':wreck?'salvage':'move'
   q.dest=enemy||wreck||{x:point.x,y:min(55,point.y+5*i)}
  })
  wing.notice=enemy?'Attaque ciblée':wreck?'Récupération en route':'Cap fixé'
 }
 function build(kind){
  if(wing.queue||!base.hp)return
  if(kind!=='corvette'&&base.modules.includes(kind)){wing.notice='Module déjà installé';return}
  if(wing.scrap<3){wing.notice='Récupère une épave · 3 alliages requis';return}
  wing.scrap-=3;wing.queue={kind,end:g.time+4}
 }
 function launch(){
  if(!carrier.hp||wing.recall)return
  if(!carrier.stock){wing.recall=!wing.recall;return}
  wing.recall=false;carrier.departure=g.time
  while(carrier.stock){
   const f=add('corvette',carrier.x,carrier.y+carrier.stock,.76,9)
   f.fighter=true;f.guns[0].wait=.24*carrier.stock;carrier.stock--
  }
 }
 function update(dt=1/60){
  for(let i=g.ships.length-1;i>=0;i--)if(g.ships[i].docked)g.ships.splice(i,1)
  if(wing.recall&&!g.ships.some(q=>q.fighter&&q.hp))wing.recall=false
  const shuttle=wing.shipment
  if(shuttle){
   const d=dist(shuttle,g.p)
   const f=min(1,dt*12/(d||1))
   shuttle.x+=(g.p.x-shuttle.x)*f;shuttle.y+=(g.p.y-shuttle.y)*f
   if(g.ships.some(q=>q.id>0&&q.hp&&dist(q,shuttle)<8))shuttle.hp-=dt
   if(shuttle.hp<=0){wing.shipment=null;wing.notice='Navette interceptée'}
   else if(d<5){
    wing.ammo=3;wing.shipment=null;wing.notice='Soutes pleines · 3 salves'
   }
  }
  if(wing.waves&&g.time>=wing.next){
   wing.next+=15
   for(const y of [12,47]){
    const enemy=vessel(6,y,100+wing.waves*2+(y===12?1:0))
    if(wing.waves===1&&y===12){
     wing.hive=enemy
     Object.assign(enemy,{kind:'hive',r:4.1,hp:68,max:68,brood:g.time+2,lastWound:g.time})
    }
    enemy.cool=3;enemy.guns[0].wait=1.5;g.ships.push(enemy)
   }
   wing.waves--;wing.notice=wing.hive?'Chrysalide approche · feu concentré pour bloquer sa régénération':'Escadre ennemie en approche'
  }
  const hive=wing.hive
  if(hive?.hp){
   if(g.time-hive.lastWound>4)hive.hp=min(hive.max,hive.hp+dt*1.6)
   if(g.time>=hive.brood){
    hive.release=g.time
    hive.brood=Infinity
    wing.notice='Essaim lâché · cible la ruche'
    for(let i=0;i<3;i++){
     // Clear the collision radius in the hive's moving reference frame.
     const a=hive.a+.84*(i-1),dx=cos(a),dy=sin(a)
     const larva=vessel(hive.x+5*dx,hive.y+5*dy,110+i)
     larva.a=a;larva.vx=hive.vx+6*dx;larva.vy=hive.vy+6*dy
     Object.assign(larva,{kind:'larva',larva:true,r:.87,hp:7,max:7,shield:0,capacity:0,armor:[0,0,0,0],cool:Infinity})
     larva.guns[0].wait=.36*i
     g.ships.push(larva)
    }
   }
  }
  if(wing.queue&&g.time>=wing.queue.end){
   const {kind}=wing.queue;wing.queue=null
   if(kind==='corvette')add(kind,82,26,2,43)
   else{
    base.modules.push(kind)
    if(kind==='battery')base.guns.push({side:0,a:3,wait:0,burst:0})
   }
   wing.notice='Chantier terminé'
  }
  if(halo.hp)for(const q of g.ships){
   if(q!==halo&&q.id<=0&&q.hp&&dist(q,halo)<=halo.radius)
    q.shield=min(q.capacity,q.shield+dt*1.25)
  }
  if(base.modules.includes('shipWorks'))for(const q of g.ships)
   if(q.hp&&q.id<=0&&dist(q,base)<17)q.hp=min(q.max,q.hp+2*dt)
 }
 function target(q,fallback){
  if(q.id>=100&&q.id%2&&base.hp)return base
  if(q.id>0)return g.ships.filter(o=>o.hp&&o.id<=0).sort((a,b)=>dist(a,q)-dist(b,q))[0]
  if(q.order==='attack'&&q.dest?.hp&&q.dest.id>0)return q.dest
  if(q.order==='attack')q.order='escort'
  return fallback
 }
 function steer(q,b,dt){
  if(q===base){q.vx=q.vy=0;return}
  let to=q.dest
  if(q.fighter){
   to=wing.recall&&carrier.hp?carrier:b
   if(to===carrier&&dist(q,to)<6){carrier.stock++;q.hp=0;q.docked=true;return}
  }else if(q.order==='escort'){
   const i=escorts().indexOf(q),s=i%2?1:-1,n=1+Math.floor(i/2)
   const [x,y]=[[n*8,s*8*n],[0,s*7*n],[cos(i*2)*11,sin(i*2)*11]][wing.formation]
   to={x:g.p.x+x,y:g.p.y+y}
  }
  if(!to)return
  const d=dist(q,to)
  if(q.order==='salvage'&&d<7){
   if(!to.stripped){wing.scrap+=4;to.stripped=true;wing.notice='Épave récupérée · +4 alliages'}
   q.order='escort'
  }
  if(q.order==='attack'&&d<10&&!to.kind&&to.id>0&&to.hp&&to.hp<to.max*.35){
   if(g.focus===to)g.focus=null
   to.id=serial--;to.hp=to.max*.55;to.order='escort';to.shield=0
   q.order='escort';wing.notice='Abordage réussi · frégate ralliée'
  }
  const f=min(1,(q===halo?3.5:q.fighter?13:7)/(d||1))
  q.vx+=((to.x-q.x)*f-q.vx)*dt*3
  q.vy+=((to.y-q.y)*f-q.vy)*dt*3
 }
 return Object.assign(wing,{scan,supply,group,command,chosen,build,launch,update,target,steer,
  all(){const all=escorts();const yes=all.some(q=>!q.selected);all.forEach(q=>q.selected=yes)},
  form(){wing.formation=(wing.formation+1)%3;chosen().forEach(q=>q.order='escort')}})
}
