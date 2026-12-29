import {key,vessels,costs,jobs,readPort,order,progress,support,settle,duration} from './shipyard.mjs'
export function operations(){
 const $=id=>document.getElementById(id),dialog=$('naval30'),battery=$('battery')
 let state=readPort(),locked=false,timer,rows=[]
 function load(){
  try{state=readPort(localStorage.getItem(key))}
  catch{locked=true}
  $('arm30').value=battery.value=state.weapon
 }
 function save(){
  if(!locked)try{localStorage.setItem(key,JSON.stringify(state))}catch{locked=true}
  $('issue30').hidden=!locked
 }
 function repairCost(t){return Math.max(1,Math.ceil(state.damage/(5+support(state,1,t)*2)))}
 function refresh(){
  const t=Date.now()
  settle(state,t)
  $('ore30').textContent=state.metal+' / 200 t  ·  +'+(6+3*support(state,0,t))+' t dans '+Math.ceil((state.date+30000-t)/1000)+' s'
  $('bonus30').textContent='Construction RTS +'+6*support(state,2,t)+' % en campagne avec station alliée incontestée'
  for(const [i,row] of rows.entries()){
   const b=state.berths[i],f=b?progress(b,t):0
   const {label,gauge,choice,action}=row
   const mode=!b?'free':f<1?'building':'ready'
   if(row.mode!==mode){
    row.mode=mode
    choice.replaceChildren(...(b?jobs:vessels).map((v,j)=>new Option(v+(b?'': ' · '+costs[j]+' t'),j)))
    choice.selectedIndex=b?.job??i
    choice.hidden=action.hidden=mode==='building'
    action.textContent=b?'Libérer':'Construire'
    action.title=b?'Retirer cette unité de service et récupérer la moitié du métal':'Lancer le chantier'
   }
   gauge.value=f
   label.textContent='0'+(i+1)+'  /  '+(!b?'Quai libre':vessels[b.kind]+(f===1?' · en service':' · '+['Livraison','Quille','Modules','Essais'][Math.floor(f*4)]+' · '+Math.ceil((1-f)*duration(b)/1000)+' s'))
   action.disabled=!b&&state.metal<costs[choice.selectedIndex]
  }
  for(const k of ['drive','armor','shield']){
   const el=$(k+'30');el.disabled=!!state[k]||state.metal<20
   el.textContent=el.dataset.name+(state[k]?' ✓':' · 20 t')
  }
  $('fix30').textContent=state.damage?'Réparer '+state.damage+' % · '+repairCost(t)+' t':'Coque intacte'
  $('fix30').disabled=!state.damage||state.metal<repairCost(t)
  $('scar30').value=100-state.damage
  $('issue30').hidden=!locked
 }
 for(let i=0;i<3;i++){
  const row=document.createElement('div'),label=document.createElement('b'),gauge=document.createElement('progress')
  const choice=document.createElement('select'),action=document.createElement('button')
  choice.setAttribute('aria-label','Affectation du quai '+(i+1))
  rows.push({label,gauge,choice,action});row.append(label,gauge,choice,action);$('slips30').append(row)
  choice.onchange=()=>{
   const b=state.berths[i]
   if(b&&progress(b,Date.now())===1)b.job=choice.selectedIndex
   save();refresh()
  }
  action.onclick=()=>{
   const b=state.berths[i]
   if(!b)order(state,i,choice.selectedIndex,Date.now())
   else if(progress(b,Date.now())===1&&confirm('Retirer cette unité et recycler la moitié du métal ?')){
    state.metal=Math.min(200,state.metal+Math.floor(costs[b.kind]/2));state.berths[i]=null
   }
   save();refresh()
  }
 }
 for(const k of ['drive','armor','shield'])$(k+'30').onclick=()=>{
  if(state[k]||state.metal<20)return
  state[k]=1;state.metal-=20;save();refresh()
 }
 $('arm30').innerHTML=battery.innerHTML
 $('arm30').onchange=()=>{battery.value=$('arm30').value;battery.dispatchEvent(new Event('change'))}
 battery.addEventListener('change',()=>{state.weapon=$('arm30').value=battery.value;save()})
 $('fix30').onclick=()=>{
  const cost=repairCost(Date.now())
  if(!state.damage||state.metal<cost)return
  state.metal-=cost;state.damage=0;save();refresh()
  $('wear').value=0;$('wear').dispatchEvent(new Event('input'))
 }
 $('watch35').onclick=async()=>{
  const {visit}=await import('./visit35.js')
  visit({
   names:vessels,
   snapshot(i){
    const t=Date.now(),b=state.berths[i]
    settle(state,t)
    return {kind:b?.kind??i,f:b?progress(b,t):0,empty:!b,metal:state.metal,seconds:b?Math.max(0,Math.ceil((duration(b)+b.start-t)/1000)):0}
   },
   build(i){const ok=order(state,i,i,Date.now());save();refresh();return ok},
   labels:costs.map((v,i)=>v+' t · '+vessels[i])
  })
 }
 $('manage30').onclick=()=>{refresh();dialog.showModal();timer=setInterval(refresh,500)}
 $('exit30').onclick=()=>dialog.close()
 dialog.onclose=()=>{clearInterval(timer);save()}
 load()
 if(state.damage)$('wear').value=state.damage
 window.addEventListener('storage',e=>{if(e.key===key&&!locked){load();rows.forEach(r=>r.mode=null);refresh()}})
 return {get state(){return state},damage(player){
  state.damage=Math.max(state.damage,Math.min(100,Math.round(100*(1-player.hp/player.maxHp))))
  $('wear').value=state.damage;$('wear').dispatchEvent(new Event('input'));save()
 }}
}
