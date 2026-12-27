import {relayNetwork} from './relais.js?v=240'
import {chronicleEvent as report} from './commonwealth.js'
// Field trials use the same weather, population and production function as the harvest.
export const techniques=['Citernes','Semis précoces','Compost','Ombrières','Drainage','Capteurs solaires']
export const phenomena=['Sécheresse','Saison froide','Pluies abondantes','Canicule']
export function observatory(g){
 return g.orbit??={phase:0,passes:0,news:[],history:[]}
}
export function orbit(w){
 const g=w.globe,o=observatory(g)
 const relays=relayNetwork(g)
 o.phase=(o.phase+37)%96
 const x=(w.turn+11)%16
 o.event=x<3?Math.floor((w.turn-5)/16+w.origin)%4:null
 if(x===0)report(w,phenomena[o.event]+' · trois saisons')
 for(const craft of o.fleet||[])craft.phase=(craft.phase+(craft.station?11:19+craft.id*2))%96
 for(const c of g.cities){
  const dx=Math.abs(c.k%96-o.phase)
  c.scanned=!!c.pop&&(relays.get(c.k)?.scan||Math.min(dx,96-dx)<7||o.fleet?.some(s=>{
   const d=Math.abs(c.k%96-s.phase)
   return Math.min(d,96-d)<(s.station?6:3)
  })===true)
  if(c.scanned)o.passes++
 }
}
export function harvest(c,heat,extra=-1){
 const has=i=>extra===i||c.known?.includes(i)
 const water=c.water+(has(0)?Math.min(14,(c.store||0)):0)
 const cold=Math.max(0,18-heat-(has(1)?4:0))
 const hot=Math.max(0,heat-18-(has(3)?5:0))
 const soil=Math.min(100,c.soil+(has(2)?14:0))
 const drainage=c.flood?(has(4) ? .94 : .62):1
 const power=c.power?Math.max(.7,1+Math.min(0,c.power.balance+(has(5)?3:0))*.045):1
 return drainage*power*(c.storm ? .91 : 1)*Math.min(58,c.pop+3)*Math.max(.08,1-(hot+cold)/34)*Math.min(1,water/34)*(.85+soil/115+c.skill*.09)
}
export function study(w,c,heat){
 c.known??=[]
 if(!c.trial&&c.pop>=16&&c.grain>=4){
  const order=[...(c.lab===0?[c.flood?4:0]:c.lab===2&&c.power.balance<0?[5]:[]),c.water<34?0:heat<14?1:heat>22?3:2,2,1,3,0,4,5]
  const k=order.find(i=>!c.known.includes(i)&&(c.retry?.[i]||0)<=w.turn)
  if(k===undefined)return
  c.grain-=4
  c.trial={k,control:[],test:[],lab:c.lab??1}
 }
 const t=c.trial
 if(!t)return
 const base=Math.round(harvest(c,heat)),test=Math.round(harvest(c,heat,t.k))
 t.control.push(base);t.test.push(test)
 if(t.test.length<4)return
 const delta=t.test.map((n,i)=>n-t.control[i])
 t.gain=delta.reduce((a,b)=>a+b,0)
 t.success=t.gain>=4&&delta.filter(n=>n>0).length>=2
 if(t.success){
  c.known.push(t.k)
  report(w,c.name+' valide '+techniques[t.k]+' (+'+t.gain+' sacs)')
 }else{
  c.retry??={}
  c.retry[t.k]=w.turn+12
 }
 c.last=t
 c.trial=null
}
export function transmit(w,a,b){
 const k=a.known?.find(i=>!b.known?.includes(i)&&b.trial?.k!==i)
 if(k===undefined)return
 ;(b.known??=[]).push(k)
 b.source=a.name+' · '+techniques[k]
 report(w,a.name+' → '+b.name+' · '+techniques[k])
}
export function census(g){
 const o=g.orbit
 o.history.push(g.cities.reduce((n,c)=>n+c.pop,0))
 if(o.history.length>32)o.history.shift()
}
