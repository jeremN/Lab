'use strict'
const el=id=>document.getElementById(id)
const ideas=[
 ['Irrigation','Les canaux évitent-ils les pertes pendant les saisons sèches ?'],
 ['Compost','Un sol enrichi donne-t-il plus de grain ?'],
 ['Semis dense','Doubler le nombre de plants augmente-t-il la récolte ?'],
 ['Paillage','Couvrir la terre protège-t-il les réserves d’eau ?']
]
const seasons=['Printemps','Été','Automne','Hiver']
const key='emergence-field-1'
let data={turn:0,seed:Math.floor(Math.random()*1e8),food:32,soil:.66,practice:[],study:0,history:[]}
try{
 const s=JSON.parse(localStorage.getItem(key))
 if(s&&Array.isArray(s.history)&&Array.isArray(s.practice)&&ideas[s.study])data=s
}catch{}
function random(){
 data.seed=(Math.imul(data.seed,1664525)+1013904223)>>>0
 return data.seed/4294967296
}
// A pair shares climate and soil. Plot-level variation is sampled independently.
function yieldOf(rain,soil,quarter,treatments,noise){
 const has=i=>treatments.includes(i)
 const density=has(2)?2:1
 const moisture=rain+(has(0)?.32:0)+(has(3)?.21:0)
 const nutrition=Math.min(1,soil+(has(1)?.29:0))
 const water=Math.min(1,moisture/(.8*density))
 const sun=[1,1.08,.88,.52][quarter]
 return Math.max(0,Math.round(30*sun*nutrition*water*Math.sqrt(density)+noise))
}
function run(){
 const q=data.turn%4,rain=[.68,.22,.59,.78][q]+random()*.32
 const harvest=actions=>yieldOf(rain,data.soil,q,actions,random()*2-1)
 const control=harvest([]),trial=harvest([data.study]),grain=harvest(data.practice)
 data.history.push({q,rain,control,trial,grain,id:data.study})
 data.food=Math.max(0,data.food+grain-11)
 data.soil=Math.max(.4,Math.min(.92,data.soil+(q===3?.18:-.06)+(data.practice.includes(1)?.03:0)))
 data.turn++;show()
}
function show(){
 const rows=data.history.filter(o=>o.id===data.study)
 const last=rows.at(-1),n=rows.length
 const mean=n?rows.reduce((s,o)=>s+o.trial-o.control,0)/n:0
 const confirmed=n>=3&&new Set(rows.map(o=>o.q)).size>=3&&mean>=1.5&&rows.filter(o=>o.trial>o.control).length>=Math.ceil(n*.6)
 const known=data.practice.includes(data.study)
 el('date').textContent=seasons[data.turn%4]+' · An '+(1+Math.floor(data.turn/4))
 el('food').textContent=data.food+' sacs · −11 / saison'
 el('idea').textContent=ideas[data.study][1]
 el('baseline').textContent=last?.control??'—';el('trial').textContent=last?.trial??'—'
 el('gain').textContent=n?(mean>0?'+':'')+mean.toFixed(1):'—'
 el('note').textContent=(n?n+' essais. ':'')+(known?'Pratique adoptée.':confirmed?'Gain reproductible. Les fermes peuvent adopter cette méthode.':n<3?'Observe au moins trois saisons différentes.':'Gain incertain. Poursuis les essais ou change de méthode.')+(data.food===0?' Disette au village.':'')
 el('apply').hidden=!confirmed||known
 el('apply').textContent='Adopter · '+ideas[data.study][0]
 el('practices').textContent=(data.practice.map(i=>ideas[i][0]).join(' · ')||'Culture traditionnelle')+' · Fertilité '+Math.round(data.soil*100)+' %'+(data.turn?' · Dernière récolte '+data.history.at(-1).grain+' sacs':'')
 el('book').replaceChildren()
 for(const o of data.history.slice(-24).reverse()){
  const li=document.createElement('li')
  li.textContent=seasons[o.q]+' · '+ideas[o.id][0]+' · Pluie '+Math.round(o.rain*100)+' mm · '+o.control+' contre '+o.trial+' sacs'
  el('book').append(li)
 }
 try{localStorage.setItem(key,JSON.stringify(data))}catch{el('note').textContent+=' Sauvegarde indisponible.'}
 valley(last)
}
ideas.forEach(([name],i)=>el('factor').add(new Option(name,i)))
el('factor').value=data.study
el('factor').onchange=e=>{data.study=Number(e.target.value);show()}
el('next').onclick=run
el('apply').onclick=()=>{if(!el('apply').hidden){data.practice.push(data.study);show()}}
