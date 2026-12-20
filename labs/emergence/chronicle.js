import {snapshot,parties} from './millennia.js'
import {peoples,regimes} from './commonwealth.js'
const $=id=>document.getElementById(id)
const date=turn=>'An '+Math.floor(turn/4)+(turn%4?' · saison '+(turn%4+1):'')
const names=mask=>peoples.filter((_,i)=>mask&(1<<i)).join(', ')||'—'
function profile(records,rows,index){
 const ctx=$('cityCurve').getContext('2d')
 const r=rows[index],frame=records[index]
 const sky=ctx.createLinearGradient(0,0,0,154)
 sky.addColorStop(0,'#11233c')
 sky.addColorStop(1,frame.cool>3?'#a0d4e4':'#e49c74')
 ctx.fillStyle=sky;ctx.fillRect(0,0,640,154)
 ctx.fillStyle='#ffdc9d';ctx.beginPath();ctx.arc(513,75,27,0,2*Math.PI);ctx.fill()
 for(let j=0;j<2;j++){
  ctx.fillStyle=['#486180','#283e5b'][j]
  for(let i=0;i<640;i++){
   const y=95+20*j+10*Math.sin(i*.022+j)+4*Math.cos(i*.05)+6*Math.sin(i*.01)
   ctx.fillRect(i,y,1,154-y)
  }
 }
 if(r){
  const [key,pop,,blocks,damage]=r
  const n=blocks+(pop?1:0),width=Math.min(48,530/Math.max(1,n))
  for(let i=0;i<n;i++){
   const x=320+(i-n/2)*width,ruin=i<damage||!pop
   const h=ruin?6+i%4*3:15+Math.min(96,pop*.8)*(1+Math.sin(i*4+key)*.41)
   ctx.fillStyle=ruin?'#3e424b':'#152b44'
   ctx.fillRect(x,148-h,width-4,h)
   ctx.fillStyle='#0c2036'
   ctx.fillRect(x+width*.62,148-h,width*.38-4,h)
   ctx.fillRect(x+width*.2,144-h,width*.35,4)
   if(ruin)continue
   ctx.fillStyle='#ffe2ab'
   for(let floor=0;floor<(h-6)/6;floor++)for(let j=0;j<3;j++)
    if((floor+j+i+key)%5<3)ctx.fillRect(x+4+j*6,151-h+floor*6,3,2)
  }
 }
 ctx.fillStyle=r?.[11]?'#4690b8':frame.cool>3?'#c5e1ef':'#3d625f'
 ctx.fillRect(0,r?.[11]?134:147,640,r?.[11]?20:7)
 ctx.fillStyle='#0e1e32';ctx.fillRect(0,154,640,72)
 const start=records[0].turn,span=records.at(-1).turn-start
 const x=i=>span?10+(records[i].turn-start)*620/span:320
 const y=i=>215-(rows[i]?.[1]||0)*.55
 ctx.beginPath()
 rows.forEach((v,i)=>{if(v)ctx.lineTo(x(i),y(i))})
 ctx.strokeStyle='#7ed6d3';ctx.lineWidth=3;ctx.stroke()
 ctx.fillStyle='#f9d79a';ctx.fillRect(x(index)-1,154,2,72)
 if(r){ctx.beginPath();ctx.arc(x(index),y(index),5,0,2*Math.PI);ctx.fill()}
}
export function bindHistory(w,chosen,stop){
 const dialog=$('cityHistory'),city=$('historicalCity'),slider=$('historicalDate'),play=$('playHistory')
 let timer
 function pause(){clearInterval(timer);timer=null;play.textContent='Lire'}
 function open(){
  stop()
  const g=w.globe,records=[...(g.epoch?.history||[])]
  if(records.at(-1)?.turn===w.turn)records.pop()
  records.push(snapshot(w))
  city.replaceChildren(...g.cities.map(c=>new Option(c.name,c.k)))
  city.value=String(g.cities.find(c=>c.k===chosen())?.k??g.cities.reduce((a,b)=>a.pop>=b.pop?a:b).k)
  slider.max=records.length-1;slider.value=slider.max
  play.disabled=slider.disabled=records.length===1
  $('firstYear').textContent=date(records[0].turn)
  $('lastYear').textContent=date(w.turn)
  function draw(){
   const i=+slider.value,record=records[i],rows=records.map(f=>f.towns.find(r=>r[0]===+city.value))
   const r=rows[i],p=record.prices
   profile(records,rows,i)
   $('epochDate').textContent=date(record.turn)
   $('epochTown').textContent=!r?'Cité non fondée':[
    (r[1]?r[1]+' hab.':'Ruines')+' · '+r[3]+' quartier'+(r[3]>1?'s':'')+' · Dégâts '+r[4]+(r[11]?' · Submersion':''),
    r[2]+' sacs de grain · Sol '+r[5]+' % · '+r[10]+' réfugiés accueillis',
    'Sous-sol · '+r[7]+' minerais · '+r[8]+' pétrole',
    'Compagnie '+city.selectedOptions[0].text+' · '+r[13]+' emplois · '+r[9]+' crédits',
    r[12]?'Recolonisation · '+date(r[12]):''
   ].filter(Boolean).join('\n')
   const id=r?.[6],s=record.states[id]
   $('epochState').textContent=!s?'':[
    peoples[id]+' · '+regimes[s[0]]+' · '+parties[s[1]],
    'Stabilité '+s[2]+' % · '+s[3]+' scrutins · '+s[4]+' révolutions',
    'Alliés · '+names(s[5]),'Rivaux · '+names(s[6]),
    s[7]||s[8]?'Base lunaire · '+s[7]+' équipes · '+s[9]+' vivres reçus · '+s[8]+' minerais renvoyés':''
   ].filter(Boolean).join('\n')
   $('epochPlanet').textContent=[
    'Marché mondial · prix en crédits',
    'Grain '+p.grain+'  /  Minerai '+p.ore+'  /  Pétrole '+p.oil+'  /  Acier '+p.steel,
    'Océan +'+record.sea.toFixed(1)+' m · Refroidissement '+record.cool.toFixed(1)+' °C',
    record.refugees+' réfugiés au total'
   ].join('\n')
   const news=(g.epoch?.news||[]).filter(([t])=>t<=record.turn&&t>record.turn-20)
   $('epochNews').textContent=news.slice(-3).reverse().map(([t,msg])=>date(t)+' · '+msg).join('\n')
  }
  play.onclick=()=>{
   if(timer)return pause()
   if(slider.value===slider.max)slider.value=0
   draw();play.textContent='Pause'
   timer=setInterval(()=>{
    slider.stepUp();draw()
    if(slider.value===slider.max)pause()
   },420)
  }
  slider.oninput=city.onchange=()=>{pause();draw()}
  dialog.onclose=pause
  draw();dialog.showModal()
 }
 $('historyCity').onclick=open
 $('readYears').onclick=()=>{$('archiveDialog').close();open()}
}
