'use strict'
const almanac=(()=>{
 const events=['Semis en fête','Marché du soleil','Fête des moissons','Veillée des braises']
 const effects=['+12 points de fertilité aux champs','+2 écus','+3 vivres','+2 bois']
 const patrons={'Hôtel de ville':'+2 de moral','Château':'+1 bois','Monastère':'+8 de soins aux enfants'}
 const colors=[0x50854b,0x297695,0xc45c27,0x784579]
 const eligible=o=>o.stage===3&&o.annex===2&&Object.hasOwn(patrons,o.kind)
 function active(v,o){
  return eligible(o)&&v?.fair&&v.day-v.fair.start>=0&&v.day-v.fair.start<3&&
   v.fair.x===o.x&&v.fair.z===o.z&&v.fair.kind===o.kind
 }
 function restore(v,src){
  const f=src.fair
  if(!f||!Object.hasOwn(patrons,f.kind)||![f.x,f.z].every(n=>Number.isFinite(n)&&Math.abs(n)<=40)||
     !Number.isInteger(f.start)||f.start<1||f.start>v.day||v.day-f.start>=7||![0,1,2,3].includes(f.season))return
  v.fair={kind:f.kind,x:f.x,z:f.z,start:f.start,season:f.season}
 }
 function open(v,o,season){
  if(!eligible(o)||v.coins<2||v.fair&&v.day-v.fair.start<7)return false
  v.coins-=2
  v.fair={kind:o.kind,x:o.x,z:o.z,season,start:v.day}
  return true
 }
 // A festival begins on the evening of the vote. The next three daily
 // settlements use the season at opening even across a calendar boundary.
 function settle(v,items){
  const f=v.fair
  if(!f)return ''
  const age=v.day-f.start
  if(age>=7)delete v.fair
  if(age<1||age>3)return ''
  const host=items.find(o=>eligible(o)&&o.kind===f.kind&&o.x===f.x&&o.z===f.z)
  if(!host)return 'Fête interrompue · monument absent.'
  if(f.season===0){
   for(const o of items)if(['Cultures','Blé'].includes(o.kind))o.soil=Math.min(100,(o.soil??100)+12)
  }else if(f.season===1)v.coins+=2
  else if(f.season===2)v.food+=3
  else v.wood+=2
  if(host.kind==='Château')v.wood++
  else if(host.kind==='Monastère'){
   for(const o of items)if(o.kind==='Maison'&&o.family?.length===3)o.family[2]=Math.min(100,o.family[2]+8)
  }else v.joy=Math.min(100,v.joy+2)
  return events[f.season]+' · '+age+'/3 · '+effects[f.season]+' · '+patrons[host.kind]+'.'
 }
 function panel(v,items,season,button,line){
  const root=$('#festivals')
  root.replaceChildren()
  const wait=v.fair?7-(v.day-v.fair.start):0
  const host=items.find(o=>active(v,o))
  const s=host?v.fair.season:season
  const title=line(root,events[s]+' · '+effects[s]+' par jour')
  title.className='fairTitle'
  if(host)line(root,host.kind+' · Jours restants · '+(3-v.day+v.fair.start))
  if(wait>0)line(root,'Prochaine fête possible au jour '+(v.day+wait)+'.')
  const ready=items.filter(eligible)
  if(!ready.length)line(root,'Construis une aile puis un beffroi sur un monument dans Chantiers et annexes.')
  for(const o of ready){
   const row=line(root,o.kind+' · '+patrons[o.kind]+' par jour')
   if(wait<=0)button(row,'Organiser · 2 écus',v.coins<2,()=>open(v,o,season))
   button(row,host===o?'Voir la fête':'Voir le beffroi',false,()=>{
    cx=o.x;cz=o.z;zoom=innerWidth<600?9:12;yaw=(o.a||0)+.29;pitch=.78
    view();$('#council').close()
   })
  }
 }
 function draw(o,b,v,season){
  if(!eligible(o))return
  const festive=active(v,o),s=season
  const wood=0x5f3627,gold=0xf5bd54,paint=colors[festive?v.fair.season:s],w=o.w
  const disc=(color,x,y,z,r,d)=>part('post',color,x*w,y*w,z*w,r*w,d*w,r*w,0,0,Math.PI/2)
  // Clock face with one quadrant per season and seven day marks.
  b(wood,1.25,2.96,1.32,1.02,1.02,.16)
  disc(gold,1.25,2.96,1.42,.49,.08)
  disc(0x243b46,1.25,2.96,1.47,.43,.04)
  for(let i=0;i<4;i++){
   const a=i*Math.PI/2
   disc(colors[i],1.25+.3*sin(a),2.96+.3*cos(a),1.502,.092,.03)
  }
  const angle=s*Math.PI/2
  b(0xffdf8b,1.25+.145*sin(angle),2.96+.145*cos(angle),1.54,.052,.36,.042,-angle)
  disc(gold,1.25,2.96,1.58,.075,.04)
  for(let i=0;i<7;i++)b(i===(v.day-1)%7?gold:wood,.86+i*.13,2.35,1.34,.087,.12,.1)
  b(wood,1.25,4.83,.85,.063,1.12,.063)
  for(let i=0;i<7;i++)b(i%3===0?gold:paint,1.33+i*.123,5.13-i*.012,.85+.08*sin(i),.15,.42-i*.044,.09)
  if(!festive)return
  for(const x of [-1.52,1.52]){
   b(wood,x,1.33,1.87,.08,2.7,.08)
   b(gold,x,2.72,1.87,.17,.16,.17)
   b('lit',x,2.25,1.87,.27,.39,.27)
   for(const side of [-1,1])b(wood,x,2.25+side*.21,1.87,.31,.06,.31)
  }
  for(let i=-6;i<=6;i++){
   const y=2.21+i*i*.012
   b(wood,i*.234,y,1.87,.248,.037,.04,i*.1)
   for(let j=0;j<3;j++)b(i%2?paint:gold,i*.234,y-.063-j*.071,1.87,.195-j*.058,.075,.044)
  }
 }
 return {open,active,restore,settle,panel,draw}
})()
