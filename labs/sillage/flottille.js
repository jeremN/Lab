// Pivots and travel limits correspond to models/sillage/flottille.py.
// Local X points forward and the sign of Y selects the side.
export const fittings={
 dard:{name:'dard',label:'Ouvrir les écailles',span:.39,radius:.182,anchor:[-1.024,.39,.21]},
 lab:{name:'spectre',label:'Faire tourner l’anneau',span:.36,radius:.2},
 survey:{name:'prisme',label:'Déployer le télescope',span:.31,radius:.17,anchor:[-1.04,.31,.234]},
 courier:{name:'fleche',label:'Déployer les éventails',span:.31,radius:.152,anchor:[-1.04,.31,.221],pivot:[-.17,.355],sweep:-.075,step:-.137},
 carrier:{name:'essaim',label:'Lancer les drones',span:.68,radius:.232},
 cistern:{name:'soute',label:'Déployer les conduites',span:.265,radius:.183,anchor:[-1.11,.265,.279],pivot:[-.814,.531],sweep:.74},
 tender:{name:'nourrice',label:'Sortir les bras',span:.274,radius:.176,anchor:[-1.052,.274,.249]},
 supply:{name:'noria',label:'Présenter le fret',span:.24,radius:.16,anchor:[-1.128,.24,.218]},
 miner:{name:'basalte',label:'Lancer les trépans',span:.59,radius:.22},
 salvager:{name:'etau',label:'Ouvrir les mors',span:.454,radius:.192,travel:.46},
 fork:{name:'elingue',label:'Sortir les fourches',span:.613,radius:.198,anchor:[-1.11,.613,.306]},
 flagship:{name:'citadelle',label:'Ouvrir les baies',span:.63,radius:.235},
 destroyer:{name:'foudre',label:'Essai de recul',span:.43,radius:.204},
 corvette:{name:'epervier',label:'Déployer les ailes',span:.376,radius:.16,pivot:[-.18,.54],sweep:-.66,anchor:[-.842,.376,.187]},
 hauler:{name:'cabestan',label:'Manœuvrer les pinces',span:.64,radius:.253,pivot:[.02,.32],sweep:.32},
 frigate:{name:'vigie',label:'Replier les radars',span:.267,radius:.149,anchor:[-1.14,.267,.18],pivot:[.55,.177],sweep:.86},
 'vigie-a':{name:'vigie-a',label:'Ouvrir les évents',span:.337,radius:.1,anchor:[-1.04,.077,.138]},
 'vigie-c':{name:'vigie-c',label:'Fermer le viseur',span:0,radius:.202,anchor:[-.894,.108,.18]},
 tanker:{name:'atlas',label:'Sortir les raccords',span:.54,radius:.23}
}

export function operate({points,rig},amount,time=0){
 if(!rig?.fitting)return false
 const t=Math.round(120*Math.max(-1,Math.min(1,amount)))/120
 const spin=(rig.fitting===fittings.miner||rig.fitting===fittings.lab)&&t?Math.round(time*60)/60:0
 if(t===(rig.travel||0)&&spin===(rig.spin||0))return false
 rig.spin=spin
 const {fitting,sections,offset}=rig
 const base=rig.rest??=points.slice(offset)
 for(const {start,end,side,id} of sections){
  if(fitting===fittings.dard){
   // The aft shells lift first, revealing the fixed guides beneath them.
   const k=Math.abs(id)-1,u=Math.min(1,Math.max(0,1.5*t-.1*k))
   const stroke=(.094-.014*k)*u*u*(3-2*u)
   for(let i=start*10;i<end*10;i+=10){
    points[i+1]=base[i+1-offset]+side*stroke
    points[i+2]=base[i+2-offset]+.46*stroke
   }
   continue
  }
  if(fitting===fittings.frigate){
   if(!t){points.set(base.subarray(start*10-offset,end*10-offset),start*10);continue}
   const [y,z]=fitting.pivot,a=side*t*fitting.sweep,c=Math.cos(a),s=Math.sin(a)
   for(let i=start*10;i<end*10;i+=10){
    const j=i-offset,u=base[j+1]-side*y,v=base[j+2]-z
    points[i+1]=side*y+c*u-s*v
    points[i+2]=z+s*u+c*v
    points[i+4]=c*base[j+4]-s*base[j+5]
    points[i+5]=s*base[j+4]+c*base[j+5]
   }
   continue
  }
  if(fitting===fittings['vigie-a']||fitting===fittings['vigie-c']){
   const dz=fitting===fittings['vigie-a']?.046*t:-side*.077*t
   for(let i=start*10+2;i<end*10;i+=10)points[i]=base[i-offset]+dz
   continue
  }
  if(fitting===fittings.hauler||fitting===fittings.salvager){
   const part=Math.abs(id)
   if(!t){
    points.set(base.subarray(start*10-offset,end*10-offset),start*10)
   }else if(fitting===fittings.salvager){
    const dy=side*fitting.travel*t*(part===6?.5:1)
    for(let i=start*10+1;i<end*10;i+=10)points[i]=base[i-offset]+dy
   }else{
    // Cabestan: solve the moving elbow first, then aim both ram halves along it.
    const [px,py]=fitting.pivot,angle=fitting.sweep*t
    const ex=.77,ey=.70,bx=-.06,by=.61
    const dx=px+(ex-px)*Math.cos(angle)-(ey-py)*Math.sin(angle)
    const dy=py+(ex-px)*Math.sin(angle)+(ey-py)*Math.cos(angle)
    const ram=Math.atan2(dy-by,dx-bx)-Math.atan2(ey-by,ex-bx)
    const drum=part===6,axis=drum?2:1
    const a=drum?4.6*t:side*(part===1?angle:part<=3?angle+.46*t*t:ram)
    const c=Math.cos(a),s=Math.sin(a)
    const x=drum?-.35:part===1?px:part===4?bx:ex
    const y=drum?.376:side*(part===1?py:part===4?by:ey)
    const linked=part===2||part===3||part===5
    const u=linked?dx:x,v=linked?side*dy:y
    for(let i=start*10;i<end*10;i+=10){
     const j=i-offset,l=base[j]-x,h=base[j+axis]-y
     points[i]=u+l*c-h*s
     points[i+axis]=v+l*s+h*c
     points[i+3]=base[j+3]*c-base[j+3+axis]*s
     points[i+3+axis]=base[j+3]*s+base[j+3+axis]*c
    }
   }
   continue
  }
  if(fitting===fittings.carrier){
   const dz=(Math.abs(id)%2?1:-1)*.142*t
   for(let i=start*10+2;i<end*10;i+=10)points[i]=base[i-offset]+dz
   continue
  }
  if(fitting===fittings.lab){
   const axis=0
   const angle=(spin||t)*Math.PI*2/3.4
   const c=Math.cos(angle),s=Math.sin(angle)
   for(let i=start*10;i<end*10;i+=10){
    const j=i-offset,y=base[j+1]-axis,z=base[j+2]
    points[i+1]=t?axis+c*y-s*z:base[j+1]
    points[i+2]=s*y+c*z
    points[i+4]=c*base[j+4]-s*base[j+5]
    points[i+5]=s*base[j+4]+c*base[j+5]
   }
   continue
  }
  if(fitting===fittings.survey){
   // First open the six baffles about their tangents. Then extend the
   // secondary mirror tripod, keeping its three feet on the axial guides.
   if(!t){
    points.set(base.subarray(start*10-offset,end*10-offset),start*10)
   }else if(id<0){
    const stroke=Math.max(0,(t-.32)/.68)
    const dx=(id<=-5?.16:.32)*stroke*stroke*(3-2*stroke)
    for(let i=start*10;i<end*10;i+=10)points[i]=base[i-offset]+dx
   }else{
    const az=(id-1)*Math.PI/3,u=Math.cos(az),v=Math.sin(az)
    const f=Math.min(1,t/.65),angle=.41*f*f*(3-2*f)
    const c=Math.cos(angle),s=Math.sin(angle)
    for(let i=start*10;i<end*10;i+=10){
     const j=i-offset
     // Rotate the axial/radial components, preserving the tangent.
     const x=base[j]-.626,r=u*base[j+1]+v*base[j+2]-.539
     const dr=s*x+(c-1)*r
     points[i]=.626+c*x-s*r
     points[i+1]=base[j+1]+u*dr
     points[i+2]=base[j+2]+v*dr
     const nx=base[j+3],nr=u*base[j+4]+v*base[j+5]
     const dn=s*nx+(c-1)*nr
     points[i+3]=c*nx-s*nr
     points[i+4]=base[j+4]+u*dn
     points[i+5]=base[j+5]+v*dn
    }
   }
   continue
  }
  if(fitting===fittings.miner){
   const axis=side*fitting.span,c=Math.cos(spin*5),s=side*Math.sin(spin*5)
   for(let i=start*10;i<end*10;i+=10){
    const j=i-offset,y=base[j+1]-axis,z=base[j+2]
    points[i]=base[j]+.193*t
    points[i+1]=spin?axis+c*y-s*z:base[j+1]
    points[i+2]=spin?s*y+c*z:z
    points[i+4]=c*base[j+4]-s*base[j+5]
    points[i+5]=s*base[j+4]+c*base[j+5]
   }
   continue
  }
  if(fitting===fittings.fork){
   // The outer carriage leads. The inner shoe then advances relative to it.
   const carriage=.165*Math.min(1,t/.68)
   const travel=carriage+(Math.abs(id)<=2?0:.161*Math.max(0,(t-.32)/.68))
   for(let i=start*10;i<end*10;i+=10)points[i]=base[i-offset]+travel
   continue
  }
  if(fitting===fittings.flagship){
   // Paired upper and lower doors retract into the armour, aft pair first.
   const n=Math.abs(id)-1,sign=n%2?-1:1
   const q=Math.max(0,Math.min(1,t*1.4-Math.floor(n/2)*.2))
   for(let i=start*10;i<end*10;i+=10){
    points[i+1]=base[i-offset+1]-.041*side*Math.min(1,q*5)
    points[i+2]=base[i-offset+2]+.143*sign*Math.max(0,(q-.2)/.8)
   }
   continue
  }
  if(fitting===fittings.destroyer){
   for(let i=start*10;i<end*10;i+=10)points[i]=base[i-offset]-.163*t
   continue
  }
  if(fitting===fittings.tender){
   if(!t){
    points.set(base.subarray(start*10-offset,end*10-offset),start*10)
    continue
   }
   // The aft and forward arms are mirror images. The second link starts
   // at the moving elbow, so the coupler stays attached when reversing.
   const n=Math.abs(id)-1,fore=n<3?-1:1,distal=n%3!==0
   const ax=.53*fore,ay=.52*side,bx=.088*fore,by=.78*side
   const shoulder=-fore*side*t*Math.PI/2
   const a=distal?-fore*side*t*Math.atan2(.29,.502):shoulder
   const c=Math.cos(a),s=Math.sin(a)
   const x=distal?bx:ax,y=distal?by:ay
   const dx=ax+(x-ax)*Math.cos(shoulder)-(y-ay)*Math.sin(shoulder)
   const dy=ay+(x-ax)*Math.sin(shoulder)+(y-ay)*Math.cos(shoulder)
   for(let i=start*10;i<end*10;i+=10){
    const j=i-offset,u=base[j]-x,v=base[j+1]-y
    points[i]=dx+c*u-s*v
    points[i+1]=dy+s*u+c*v
    points[i+3]=c*base[j+3]-s*base[j+4]
    points[i+4]=s*base[j+3]+c*base[j+4]
   }
   continue
  }
  if(fitting===fittings.supply){
   const n=Math.abs(id)-1
   const travel=.2*Math.max(0,Math.min(1,1.6*t-.3*Math.floor(n/2)))
   for(let i=start*10+1;i<end*10;i+=10)points[i]=base[i-offset]+side*travel
   continue
  }
  if(!fitting.pivot){
   // The end fitting, seal and collar remain locked to the final sleeve.
   const slide=side*Math.max(0,t)*[.09,.16,.205,.205,.205,.205][Math.abs(id)-1]
   for(let i=start*10+1;i<end*10;i+=10)points[i]=base[i-offset]+slide
   continue
  }
  const [x,y]=fitting.pivot
  // The six leaves share a spindle but have different angular stops.
  const limit=fitting.sweep+(fitting.step??0)*(Math.abs(id)-1)
  const angle=side*t*limit,c=Math.cos(angle),s=Math.sin(angle)
  for(let i=start*10;i<end*10;i+=10){
   const j=i-offset,u=base[j]-x,v=base[j+1]-side*y
   points[i]=t?x+u*c-v*s:base[j]
   points[i+1]=t?side*y+u*s+v*c:base[j+1]
   points[i+3]=base[j+3]*c-base[j+4]*s
   points[i+4]=base[j+3]*s+base[j+4]*c
  }
 }
 rig.travel=t;rig.version++
 return true
}

// A short impulse followed by a slower, damped return to the firing stop.
export function recoil(age){
 if(age<0||age>=.46)return 0
 return age<.06?Math.sin(age*Math.PI/.12):(1-(age-.06)/.4)**2
}
export function flightPose(kind,p,route,time,drones=[],rocks=[],moon){
 if(kind==='miner'){
  if(route?.ore)return route.drilling?1:0
  const x=Math.cos(p.a),y=Math.sin(p.a)
  return rocks.some(o=>o!==moon&&!o.fragment&&(o.x-p.x)*x+(o.y-p.y)*y>0&&
   Math.hypot(o.x-p.x,o.y-p.y)<o.r+2.6)?1:0
 }
 if(kind==='lab')return 1
 if(kind==='survey')return route?.scan||route?.hold?1:Math.max(0,1-Math.abs(p.thrust??p.main??0)*2)
 if(kind==='dard'||kind==='courier')return Math.min(1,Math.max(p.radiator||0,Math.abs(p.thrust??p.main??0)))
 if(kind==='flagship'||kind==='carrier')return drones.some(d=>d.age<1.1||d.age>3.9)?1:0
 if(kind==='destroyer')return recoil(time-(p.firedAt??-1))
 if(kind==='corvette')return Math.min(1,Math.abs(p.thrust??p.main??0))
 if(kind==='vigie-a')return Math.max(p.radiator||0,Math.abs(p.thrust||0))
 if(kind==='vigie-c')return p.guard?1:0
 if(kind==='frigate'){
  const relative=(p.fireBearing??p.a)-p.a
  return Math.min(1,Math.abs(Math.atan2(Math.sin(relative),Math.cos(relative))))*.7+
   .3*(.5+.5*Math.sin(time*1.6))
 }
 const target=route?.next
 if(!target||kind==='tanker'&&!target.port||kind==='hauler'&&!target.port&&!target.freight)return 0
 const d=Math.hypot(p.x-target.x,p.y-target.y)
 const near=Math.max(0,Math.min(1,(6-d)/4))
 if(kind==='salvager'||kind==='fork'||kind==='cistern'||kind==='tender'||kind==='supply'){
  if(!target.port&&!target.freight)return 0
  return near*Math.max(0,Math.min(1,(4-(route.relative??4))/3))*
   (kind==='salvager'?Math.max(0,1-(route.hold||0)*2):1)
 }
 return kind==='hauler'?near*Math.max(0,1-(route.hold||0)*2):near*Math.max(0,Math.min(1,(4-(route.relative??4))/3))
}

// Local hangar coordinates. Remain on the guide until clear of the sill.
// With no active cycle the inspection slider exposes six parked drones.
export function bayFlight(pair,cycle){
 const phase=Math.min(1,Math.max(0,(cycle-.82-.13*pair)/1.45))
 const lift=Math.sin(Math.PI*phase)
 const free=Math.max(0,(lift-.39)/.61)
 return {x:-.488+.57*pair+.24*free*free,y:.775+.853*lift,
         z:-.051+free*(.36+.133*pair),bank:free*.39,turn:free*1.14,
         flying:phase>0&&phase<1}
}
