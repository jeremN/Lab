import {plan as layout} from './fabric.js'
import {branches,points,cost,learned,research,proposal,construct} from './charter.js'
const $=id=>document.getElementById(id)
export function planning(w,h,getTarget,save,update,focus,stop,page,details){
 const g=w.globe,tree=$('techTree'),choices=$('plotChoices')
 let site,siteCity,siteWork
 let tech=0,work=0,notification='',previous
 const active=()=>!$('inspector').hidden&&!$('buildTab').hidden
 function button(label,fn){
  const button=document.createElement('button')
  button.textContent=label;button.onclick=fn
  return button
 }
 tree.replaceChildren(...branches.map(([name],i)=>button(name,()=>{tech=i;draw()})))
 choices.replaceChildren(...branches.slice(0,3).map(([name],i)=>button(name,()=>{work=i;notification='';draw()})))
 $('fund').onclick=()=>{
  if(!research(g,tech))return
  save();draw()
 }
 $('buildNow').onclick=()=>{
  const k=getTarget(),established=g.cities.some(c=>c.k===k)
  stop()
  if(!construct(w,h,k,work))return draw()
  if(established&&site!=null&&siteCity===k&&siteWork===work){
   const city=g.cities.find(q=>q.k===k)
   ;(city.sites??={})[work]=site
   site=null
  }
  notification=established?branches[work][0]+' en service.':'Nouvelle cité fondée.'
  save();update();focus(k,32)
 }
 $('enterBuild').onclick=()=>{
  if(active()){page(0);return}
  stop();details(true);page(7)
 }
 $('findSite').onclick=()=>{
  const start=getTarget(),x=start%96,y=Math.floor(start/96)
  for(let n=1;n<48;n++)for(let j=-n;j<=n;j++)for(let i=-n;i<=n;i++){
   if(Math.max(Math.abs(j),Math.abs(i))!==n||y+j<0||y+j>=48)continue
   const k=(y+j)*96+(x+i+96)%96
   if(proposal(g,h,k).source)return focus(k,6)
  }
  $('plotReport').textContent='Aucun terrain disponible. Vérifie les réserves et la population.'
 }
 function draw(){
  const k=getTarget(),c=g.cities.find(q=>q.k===k)
  if(previous!==k){notification='';previous=k}
  $('researchPoints').textContent=points(g)+' crédits · +'+(1+g.cities.filter(c=>c.pop&&c.projects?.includes(2)).length)+' tous les 4 tours'
  for(const [i,b] of [...tree.children].entries()){
   const done=learned(g,i),locked=i>=3&&!learned(g,i-3)
   b.dataset.status=done?'done':locked?'locked':'ready'
   b.setAttribute('aria-pressed',tech===i)
   b.setAttribute('aria-label',branches[i][0]+(done?', acquis':locked?', prérequis manquant':', coût '+cost(i)))
  }
  $('techEffect').textContent=branches[tech][1]
  const blocked=tech>=3&&!learned(g,tech-3),done=learned(g,tech)
  $('fund').disabled=done||blocked||cost(tech)>points(g)
  $('fund').textContent=done?'Acquis':blocked?'Requiert '+branches[tech-3][0]:'Débloquer · '+cost(tech)+' crédit'+(cost(tech)>1?'s':'')
  $('enterBuild').setAttribute('aria-pressed',active())
  choices.hidden=!c?.pop
  for(const [i,b] of [...choices.children].entries()){
   b.setAttribute('aria-pressed',work===i)
   b.textContent=(c?.projects?.includes(i)?'✓ ':'')+branches[i][0]
  }
  if(siteCity!==k||siteWork!==work){site=null;siteCity=k;siteWork=work}
  $('parcels').hidden=!c?.pop||c.projects?.includes(work)
  $('climateReport').textContent=c?.shortage||''
  if(!$('parcels').hidden){
   const grid=$('parcelGrid'),lots=layout(c).blocks
   if(!lots.some(b=>b.key===site&&b.publicWork==null))site=null
   $('parcelTitle').textContent=site==null?'Parcelle · choix automatique':'Parcelle nº '+site
   const signature=[k,work,site,...lots.map(b=>b.key+'-'+b.publicWork+'-'+b.age)].join()
   if(grid.dataset.state!==signature){
    grid.dataset.state=signature;grid.replaceChildren()
    for(const b of lots){
     const el=button(b.publicWork!=null?'◆':b.age||'+',()=>{site=site===b.key?null:b.key;draw()})
     el.disabled=b.publicWork!=null
     el.style.cssText='grid-column:'+(b.i+6)+';grid-row:'+(b.j+6)+';padding:0;min-width:30px;height:32px;font-size:12px;'+(site===b.key?'background:#a9edd3;color:#123':'')
     el.setAttribute('aria-label','Parcelle '+b.key);grid.append(el)
    }
   }
  }
  const plan=proposal(g,h,k,work)
  const name=c?c.name:k===g.site?'Le Val':'Case '+(k%96+1)+' · '+(Math.floor(k/96)+1)
  $('plotName').textContent=name+' · '+Math.round(h[k]*3200)+' m'
  $('plotReport').textContent=notification||plan.error||(plan.source?
   'Depuis '+plan.source.name+' · '+plan.pop+' colons et '+plan.grain+' sacs':
   plan.grain+' sacs et '+plan.steel+' acier · Réserves '+c.grain+' / '+(c.depot?.steel??2))
  $('buildNow').disabled=!!plan.error
  $('buildNow').textContent=c?'Construire · '+branches[work][0]:'Fonder une cité'
 }
 return {draw,active}
}
