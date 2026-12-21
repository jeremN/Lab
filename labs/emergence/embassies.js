import {policies,agendas,goods,modes,legations,seaLane,dominant} from './diplomacy.js'
import {nation,pact,peoples} from './commonwealth.js'
import {colors} from './systems.js'
import {delta} from './freight.js'
const $=id=>document.getElementById(id)
const {PI,floor,sin}=Math
const paint=['#f5c27c','#ffe8aa','#63e9f9','#f9f8ff']
export function commercialMap(g,h){
 return (g.legations?.lines||[]).map(line=>{
  const {a,b,mode}=line,path=[]
  if(mode===2){
   for(const k of seaLane(h,a,b))path.push([k%96*PI/48,(floor(k/96)-23.5)*PI/48,.001])
  }else{
   const dx=delta(b%96,a%96),dy=floor(b/96)-floor(a/96)
   for(let i=0;i<=32;i++){
    const t=i/32
    path.push([(a%96+dx*t)*PI/48,(floor(a/96)+dy*t-23.5)*PI/48,mode===3?.089*sin(t*PI):.002])
   }
  }
  return {...line,path}
 })
}
export function commerce(ctx,lines,project,time){
 ctx.save()
 for(const {a,b,mode,path,n} of lines){
  if(path.length<2)continue
  const p=(time*.074+(a+b)%15/15)%1*(path.length-1)
  let prev=null,marker
  ctx.beginPath()
  for(const [i,q] of path.entries()){
   const xy=project(...q)
   if(xy){
    if(prev){
     ctx.lineTo(...xy)
     if(i===floor(p)+1){
      const t=p-floor(p)
      marker=[prev[0]*(1-t)+xy[0]*t,prev[1]*(1-t)+xy[1]*t]
     }
    }else ctx.moveTo(...xy)
   }
   prev=xy
  }
  ctx.setLineDash(mode===3?[4,4]:mode===1?[2,1]:[])
  ctx.strokeStyle='#071629bc';ctx.lineWidth=3.8;ctx.stroke()
  ctx.strokeStyle=paint[mode];ctx.lineWidth=1.6;ctx.stroke()
  if(marker){
   ctx.setLineDash([]);ctx.beginPath();ctx.arc(...marker,3+n*.32,0,PI*2)
   ctx.strokeStyle='#09162b';ctx.stroke()
   ctx.fillStyle=paint[mode];ctx.fill()
  }
 }
 ctx.restore()
}
export function embassies(g,id,chosen,save,show){
 const d=legations(g),s=d.states[id],city=g.cities.find(c=>c.k===chosen)
 const partner=$('neighbour'),order=$('mandate'),town=g.cities.find(c=>c.k===s.capital)
 const previous=+partner.value
 if(partner.dataset.id!==String(id)){
  partner.replaceChildren(...peoples.flatMap((name,i)=>i===id?[]:[new Option(name,i)]))
  if(previous!==id)partner.value=String(previous)
  partner.dataset.id=id
 }
 if(!order.options.length)order.replaceChildren(...policies.map((text,i)=>new Option(text,i)))
 const lines=d.lines.filter(l=>id===l.source||id===l.dest)
 $('nationalTrade').textContent=[
  town?town.name+' · '+agendas[s.agenda]:'Aucune capitale active',
  goods[id]+' · '+s.stock+' lots · '+s.treasury+' crédits',
  'Exports '+s.exports+' · Imports '+s.imports.reduce((sum,n)=>sum+n,0),
  city?.pop?'Culture dominante à '+city.name+' · '+peoples[dominant(city)]:'',
  ...lines.map(l=>modes[l.mode]+' · '+(l.source===id?'→ '+peoples[l.dest]:'← '+peoples[l.source])+' · '+l.n+' lots')
 ].filter(Boolean).join('\n')
 $('nationalTrade').style.borderColor=colors[id]
 function report(){
  const key=pact(id,+partner.value)
  order.value=String(d.orders[key]||0)
  const hint=['Les deux conseils choisissent leurs priorités.','Capacité accrue et relations renforcées si le commerce est ouvert.','1 crédit par conseil et par saison pour diffuser la culture et rétablir la confiance.','Interrompt les échanges entre les deux peuples.'][order.selectedIndex]
  $('foreignOrder').textContent='Confiance '+(g.relations?.[key]||0)+' / 30 · '+hint+' Effet à la prochaine saison.'
 }
 partner.onchange=report
 order.onchange=()=>{d.orders[pact(id,+partner.value)]=+order.value;save();report()}
 $('showCapital').disabled=!town
 $('showCapital').onclick=()=>show(13,town.k)
 $('showCommerce').onclick=()=>show(14,town?.k)
 report()
}
