'use strict'
const $=id=>document.getElementById(id),key='veille-1'
const names=['Raffinerie','Belvédère','Les Docks','Le Marché','Les Halles','Chapelle']
const attacks=[[2],[4,5],[0,2],[1,3,4],[0,5,2],[1,2,4,5],[0,1,3,5],[0,1,2,3,4,5]]
const fresh=()=>({turn:0,oil:7,focus:2,wards:names.map(()=>({lit:true,n:6,shelter:false})),news:'Choisis les quartiers à éclairer pour sauver au moins 24 habitants en huit nuits.'})
let state=fresh()
try{
 const s=JSON.parse(localStorage.getItem(key))
 if(s&&Number.isInteger(s.turn)&&s.turn>=0&&s.turn<=8&&Number.isInteger(s.oil)&&s.oil>=0&&names[s.focus]&&s.wards.length===6&&s.wards.every(w=>Number.isInteger(w.n)&&w.n>=0&&w.n<=12&&typeof w.lit==='boolean'))state=s
}catch{}
const capacity=w=>w.shelter?12:8
const total=()=>state.wards.reduce((n,w)=>n+w.n,0)
const eclipse=()=>[3,5,6,7].includes(state.turn)
const balance=()=>2-2*Number(eclipse())+2*Number(state.wards[0].lit)-state.wards.filter(w=>w.lit).length
const ended=()=>state.turn===8||total()<24
const buttons=names.map((name,i)=>{
 const b=document.createElement('button')
 b.onclick=()=>{state.focus=i;render()}
 $('world').append(b);return b
})
function render(){
 const {turn,oil,wards,focus}=state,w=wards[focus],danger=attacks[turn]||[],left=oil+balance(),done=ended()
 buttons.forEach((b,i)=>{
  b.className=[wards[i].lit?'lit':'',i===focus?'chosen':'',danger.includes(i)&&!done?'risk':''].join(' ')
  b.textContent=names[i]+' · '+wards[i].n
  b.setAttribute('aria-label',b.textContent+(wards[i].lit?' · éclairé':' · éteint'))
  b.setAttribute('aria-pressed',i===focus)
 })
 $('night').textContent=done?'Fin de veille':'Nuit '+(turn+1)+' / 8'
 $('oil').textContent='Huile '+oil+(done?'':' → '+left)
 $('people').textContent=total()+' / 36 âmes'
 $('forecast').textContent=done?(total()>=24?'L’aube se lève · cité sauvée':'La cité a succombé'):(eclipse()?'Éclipse · ':'◆ ')+(turn===7?'Toute la cité':danger.map(i=>names[i]).join(' · '))
 $('name').textContent=names[focus]
 $('status').textContent=w.n+' / '+capacity(w)+' places · '+(w.lit?'éclairé':'éteint')
 $('lamp').textContent=w.lit?'Éteindre':'Allumer'
 $('lamp').disabled=done
 $('build').disabled=done||w.shelter||oil<2
 $('build').textContent=w.shelter?'Abri construit':'Abri · 2 huiles'
 $('news').textContent=!done&&left<0?'Il manque '+(-left)+' huile(s). Éteins des lanternes ou rallume la Raffinerie.':state.news
 $('next').disabled=!done&&left<0
 $('next').textContent=done?'Rejouer':'Passer la nuit  ·  '+(balance()>0?'+':'')+balance()+' huile(s)'
 try{localStorage.setItem(key,JSON.stringify(state))}catch{}
 paintCity(state,buttons)
}
$('lamp').onclick=()=>{
 const w=state.wards[state.focus];w.lit=!w.lit
 state.news=state.focus===0?'La Raffinerie produit deux huiles par nuit quand elle est éclairée.':w.lit?'Les places libres accueilleront les réfugiés.':'Les habitants fuiront vers les quartiers éclairés les plus proches.'
 render()
}
$('build').onclick=()=>{
 state.wards[state.focus].shelter=true;state.oil-=2;state.news='Quatre places supplémentaires à '+names[state.focus]+'.';render()
}
$('next').onclick=()=>{
 if(ended()){state=fresh();render();return}
 if(state.oil+balance()<0)return
 state.oil+=balance()
 const before=total(),wards=state.wards
 let moved=0
 wards.forEach((w,i)=>{
  if(w.lit)return
  let fleeing=attacks[state.turn].includes(i)?w.n:Math.min(2,w.n)
  w.n-=fleeing
  for(const d of [1,-1,2,-2,3]){
   const dst=wards[(i+d+6)%6]
   if(!dst.lit)continue
   const take=Math.min(fleeing,capacity(dst)-dst.n)
   dst.n+=take;fleeing-=take;moved+=take
  }
 })
 state.turn++
 state.news=moved+' personnes accueillies, '+(before-total())+' disparues cette nuit. '+(ended()?total()+' survivants.':'Objectif · 24 survivants.')
 render()
}
$('help').onclick=()=>$('rules').showModal()
$('close').onclick=()=>$('rules').close()
$('reset').onclick=()=>{if(confirm('Recommencer la veille ?')){state=fresh();$('rules').close();render()}}
window.addEventListener('resize',()=>paintCity(state,buttons))
render()
