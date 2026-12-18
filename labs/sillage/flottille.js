// Pivots and travel limits correspond to models/sillage/flottille.py.
// Local X points forward and the sign of Y selects the side.
export const fittings={
 flagship:{name:'citadelle',label:'Ouvrir les baies',span:.63,radius:.235},
 destroyer:{name:'foudre',label:'Essai de recul',span:.43,radius:.204},
 corvette:{name:'epervier',label:'Déployer les ailes',span:.48,radius:.16,pivot:[-.293,.604],sweep:-.79},
 hauler:{name:'cabestan',label:'Manœuvrer les pinces',span:.64,radius:.253,pivot:[1.25,.64],sweep:.72},
 frigate:{name:'vigie',label:'Balayage optique',span:.38,radius:.185,pivot:[-.44,.39],sweep:1.04},
 tanker:{name:'atlas',label:'Sortir les raccords',span:.54,radius:.23}
}

export function operate({points,rig},amount){
 if(!rig?.fitting)return false
 const t=Math.round(120*Math.max(-1,Math.min(1,amount)))/120
 if(t===(rig.travel||0))return false
 const {fitting,sections,offset}=rig
 const base=rig.rest??=points.slice(offset)
 for(const {start,end,side,id} of sections){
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
  if(!fitting.pivot){
   // The end fitting, seal and collar remain locked to the final sleeve.
   const slide=side*Math.max(0,t)*[.09,.16,.205,.205,.205,.205][Math.abs(id)-1]
   for(let i=start*10+1;i<end*10;i+=10)points[i]=base[i-offset]+slide
   continue
  }
  const [x,y]=fitting.pivot
  const angle=side*t*fitting.sweep,c=Math.cos(angle),s=Math.sin(angle)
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
export function flightPose(kind,p,route,time,drones=[]){
 if(kind==='flagship')return drones.some(d=>d.age<1.1||d.age>3.9)?1:0
 if(kind==='destroyer')return recoil(time-(p.firedAt??-1))
 if(kind==='corvette')return Math.min(1,Math.abs(p.thrust??p.main??0))
 if(kind==='frigate'){
  const relative=(p.fireBearing??p.a)-p.a
  return Math.min(1,Math.abs(Math.atan2(Math.sin(relative),Math.cos(relative))))*.7+
   .3*(.5+.5*Math.sin(time*1.6))
 }
 const target=route?.next
 if(!target||kind==='tanker'&&!target.port||kind==='hauler'&&!target.port&&!target.freight)return 0
 const d=Math.hypot(p.x-target.x,p.y-target.y)
 const near=Math.max(0,Math.min(1,(6-d)/4))
 return kind==='hauler'?near*Math.max(0,1-(route.hold||0)*2):near*Math.max(0,Math.min(1,(4-(route.relative??4))/3))
}
