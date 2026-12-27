// Strategic ephemeris. One campaign second advances the shipping calendar
// by one day. Tactical manoeuvres keep their original seconds and km.
const {PI,sin,cos,sqrt,ceil,round}=Math
const tau=2*PI,AU=149597870.7,day=86400
export const ports=['Serres','Chantiers','Glaces']
export const radii=[.58,1.52,2.38]
const phase=[.65,.9,2.5]
const mu=i=>132712440018*(.78+.055*i)
const omega=(i,r)=>sqrt(mu(i)/(r*AU)**3)*day
const mod=x=>(x%tau+tau)%tau
export function orbit(i,j,t){
 const r=j<0?1:radii[j],a=(phase[j]||0)+omega(i,r)*t
 return [r*cos(a),r*sin(a)]
}
export function plan(g,j,t,black=false){
 const i=g.front.system||0,r=radii[j],a=(1+r)/2
 const duration=PI/omega(i,a),outer=omega(i,r),relative=omega(i,1)-outer
 const error=phase[j]+outer*duration-PI-relative*t
 const wait=mod(error*Math.sign(relative))/Math.abs(relative)
 const velocity=sqrt(mu(i)/AU)
 const dv=velocity*(Math.abs(sqrt(2*r/(1+r))-1)+Math.abs(1-sqrt(2/(1+r)))/sqrt(r))
 const demand=1+.22*sin(t*.014+j*2+i)-.09*(g.front.sales?.[j]||0)
 const cost=3000+round(dv*100)
 const payment=round((4600+j*1450)*Math.max(.4,demand)*(black?1.72:1))+cost
 return {j,black,start:t+wait,end:t+wait+duration,angle:omega(i,1)*(t+wait),dv,cost,payment}
}
// Signed eccentricity allows the same eccentric anomaly for inward flights.
export function position(f,t){
 const a=(1+radii[f.j])/2,e=1-1/a
 const m=PI*Math.max(0,Math.min(1,(t-f.start)/(f.end-f.start)))
 let E=m
 for(let k=0;k<6;k++)E-=(E-e*sin(E)-m)/(1-e*cos(E))
 const x=a*(cos(E)-e),y=a*sqrt(1-e*e)*sin(E)
 return [x*cos(f.angle)-y*sin(f.angle),x*sin(f.angle)+y*cos(f.angle)]
}
export function book(g,j,t,black,guard){
 if(!g.front||g.front.result||g.front.shipment||!Number.isInteger(j)||!ports[j])return false
 const f=plan(g,j,t,black)
 f.guard=guard
 if(guard)f.cost+=1800
 if(g.yard.metal<f.cost)return false
 g.yard.metal-=f.cost;g.front.shipment=f
 return true
}
export function settle(g,atlas){
 const c=g.front,f=c.shipment,t=atlas.clock
 if(t%400===0&&c.sales)c.sales=c.sales.map(v=>Math.max(0,v-1))
 if(!f||t<f.end)return
 const controls=team=>c.posts.some(p=>p.owner===team&&!p.contested)&&!(atlas.peace?.[team]>t)
 const seized=f.black&&controls(1),raid=!f.guard&&controls(2)
 const payment=seized?0:raid?round(f.payment*.42):f.payment
 g.yard.metal+=payment
 if(seized||raid)c.reserve[seized?1:2]+=f.payment-payment
 c.sales??=[0,0,0];c.sales[f.j]++
 delete c.shipment
 return ports[f.j]+' · '+(seized?'Saisie du Directoire':raid?'Pillage nomade':'Livraison')+' · +'+(payment/1000).toFixed(1)+' kt'
}
export function market(g,atlas,save){
 const $=id=>document.getElementById(id),c=g.front,t=atlas.clock
 const draw=()=>{
  const black=$('black').checked,guard=$('escort').checked
  const f=c.shipment||plan(g,+$('port').value,t,black)
  const price=f.cost+(!c.shipment&&guard?1800:0)
  for(const id of ['port','black','escort'])$(id).disabled=!!c.shipment
  $('contract').disabled=!!c.shipment||!!c.result||g.yard.metal<price
  $('contract').textContent=c.shipment?'En cours':'Affréter · '+(price/1000).toFixed(1)+' kt'
  const risk=team=>c.posts.some(p=>p.owner===team&&!p.contested)&&!(atlas.peace?.[team]>f.end)
  $('terms').textContent=ports[f.j]+' · '+radii[f.j]+' UA · Δv '+f.dv.toFixed(1)+' km/s · '+(t<f.start?'Départ dans '+ceil(f.start-t)+' j · ':'')+'Arrivée dans '+ceil(f.end-t)+' j · Vente '+(f.payment/1000).toFixed(1)+' kt. '+(f.black&&risk(1)?'Risque de saisie totale. ': '')+(!(c.shipment?f.guard:guard)&&risk(2)?'Pirates actifs (−58 %).':'')
  const ctx=$('orbit').getContext('2d'),point=([x,y])=>[310+x*71,180-y*71]
  ctx.clearRect(0,0,620,360)
  const disk=(p,r,color)=>{ctx.beginPath();ctx.arc(...point(p),r,0,tau);ctx.fillStyle=color;ctx.fill()}
  disk([0,0],9,'#ffb147')
  for(let j=-1;j<3;j++){
   ctx.beginPath();ctx.arc(310,180,(radii[j]||1)*71,0,tau);ctx.strokeStyle='#365566';ctx.stroke()
   const p=orbit(c.system||0,j,t)
   disk(p,6,j===f.j?'#ffcd83':'#7ccecb')
   ctx.font='20px system-ui';ctx.fillText(ports[j]||'Quai',point(p)[0]+9,point(p)[1]+6)
  }
  ctx.beginPath()
  for(let k=0;k<=80;k++)ctx.lineTo(...point(position(f,f.start+k*(f.end-f.start)/80)))
  ctx.strokeStyle='#ffd385';ctx.lineWidth=2;ctx.stroke()
  disk(position(f,f.end),4,'#ffbe60')
  if(c.shipment&&t>=f.start)disk(position(f,t),7,'#fff')
 }
 if(c.shipment){$('port').value=c.shipment.j;$('black').checked=c.shipment.black;$('escort').checked=c.shipment.guard}
 for(const id of ['port','black','escort'])$(id).onchange=draw
 $('contract').onclick=()=>{
  if(book(g,+$('port').value,t,$('black').checked,$('escort').checked)){
   if(!save()){g.yard.metal+=c.shipment.cost;delete c.shipment;$('terms').textContent=$('saved').textContent;return}
   draw()
  }
 }
 draw()
}
