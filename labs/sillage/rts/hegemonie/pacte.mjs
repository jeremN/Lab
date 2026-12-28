// A separate player doctrine, using the existing three-sided campaign rules.
export const types=['Obélisque','Oracle','Cathédrale','Couronne']
export const imperial=new URLSearchParams(globalThis.location?.search).get('empire')==='1'
export function commission(q,i){
 const [length,hp,inertia,accel]=[[1.4,222,1.3,.81],[.38,67,1.08,.97],[8,325,1.9,.61],[8,135,1.4,.74]][i]
 q.temple=i;q.name=types[i];q.length=length;q.hp=q.maxHp=hp
 q.dry*=inertia;q.fuel*=inertia;q.turn*=accel;q.force*=inertia*accel
 if(i===1)q.radar=true
 return q
}
export function armada(g,make){
 if(g.empire)return g
 g.empire=true
 commission(g.ships[0],1);commission(g.ships[1],0)
 const dock=commission(g.ships[2],3)
 const flag=commission(make('cruiser',g.ships.length,dock,0),2)
 Object.assign(flag,{x:dock.x+85,y:dock.y+53,z:dock.z+12,order:{mode:'escort',target:2,dx:85,dy:53}})
 g.ships.push(flag)
 g.yard.news='Hégémonie · Obélisque veille sur la flotte'
 return g
}
const dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y,a.z-b.z)
export function field(g){
 for(const q of g.ships){
  if(q.temple!==0||!q.hp||q.silent||q.reactor<25||q.jam>0||q.fieldUntil>g.time)continue
  const shot=g.shots.find(m=>!m.dead&&m.team!==q.team&&!m.deflected&&dist(m,q)<195)
  if(!shot)continue
  const angle=Math.atan2(shot.vy-q.vy,shot.vx-q.vx)
  shot.vx-=Math.sin(angle)*24;shot.vy+=Math.cos(angle)*24;shot.fuel=0;shot.deflected=true
  q.fieldUntil=g.time+37;q.heat+=.12
  g.events.push({time:g.time,id:q.id,x:q.x,y:q.y,z:q.z,type:'Déviation',end:{x:shot.x,y:shot.y,z:shot.z}})
 }
}
export function tend(g,dt,make,limit){
 if(!g.empire)return
 for(const q of g.ships){
  if(!q.hp||q.team||q.silent)continue
  if(q.temple===3){
   // Shipyard draws ore from the same pool as the orbital station.
   for(const b of g.ships){
    if(b.team||b===q||!b.hp||b.hp>=b.maxHp||dist(q,b)>240)continue
    const repair=Math.min(.35*dt,b.maxHp-b.hp,g.yard.metal/12)
    if(repair>0){g.yard.metal-=repair*12;b.hp+=repair;q.door=g.time+5}
   }
   if(q.print>0&&(q.print=Math.max(0,q.print-dt))===0){
    if(g.ships.filter(b=>!b.team&&b.hp).length>=limit){q.print=1;continue}
    const b=commission(make('corvette',g.ships.length,q,0),1)
    Object.assign(b,{name:'Oracle '+b.id,x:q.x,y:q.y+6,z:q.z-3,order:{mode:'escort',target:q.id,dy:50,dx:25}})
    g.ships.push(b);q.door=g.time+20;g.yard.news=b.name+' lancé depuis Couronne'
   }
  }
  if(q.temple===2&&!q.launched&&g.ships.some(b=>b.hp&&b.team&&dist(q,b)<1400)){
   q.launched=true;q.door=g.time+18
   for(const s of [-1,1]){
    const f=make('corvette',g.ships.length,q,0)
    Object.assign(f,{wing:q.id,doctrine:'escort',name:'Garde '+f.id,x:q.x+4,y:q.y+s*1.6,z:q.z,length:.067,maxHp:24,hp:24,ammo:2})
    g.ships.push(f)
   }
  }
 }
}
export function printOracle(g,q,limit){
 if(q?.temple!==3||!q.hp||q.team||q.print||g.yard.metal<18000||g.front?.result||g.ships.filter(b=>!b.team&&b.hp).length>=limit)return false
 q.print=150;g.yard.metal-=18000;return true
}
