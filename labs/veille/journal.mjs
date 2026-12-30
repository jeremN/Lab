import {escort,chapters,entries,chapter,decision,canChoose,choose,routes,plan,launch,epilogue} from './chronicle.mjs'
import {night,nights} from './nights.mjs'
const $=id=>document.getElementById(id)
const cost=([,oil,wood,fear])=>[oil&&oil+(Math.abs(oil)>1?' huiles':' huile'),wood&&wood+' bois',fear&&fear+' peur'].filter(Boolean).map(t=>t.startsWith('-')?t:'+'+t).join(' · ')
function option(name,tip,action,enabled){
 const b=document.createElement('button'),small=document.createElement('small')
 b.textContent=name;small.textContent=tip;b.append(small);b.disabled=!enabled;b.onclick=action
 return b
}
export function journal(s,render){
 const dialog=$('book'),c=chapter(s),story=chapters[c]
 let end=epilogue(s)
 const show=(travel=false)=>{
  end=epilogue(s)
  $('journey').hidden=!!end
  const panel=$('pages')
  panel.replaceChildren()
  $('journey').setAttribute('aria-pressed',String(travel))
  $('story').setAttribute('aria-pressed',String(!travel))
  $('supplies').textContent=s.oil+' huile · '+s.wood+' bois · '+s.fear+' % peur'
  $('caption').textContent=travel?'Au-delà des murs':end?end[0]:story[0]
  $('logline').textContent=travel?(s.scouts?routes[s.route??0][0]+' · '+s.scouts+(s.scouts===1?' étape restante.':' étapes restantes.'):'Les éclaireurs se reposent pendant le Silence. Les dates de retour en tiennent compte.'):end?end[1]:entries[s.day-1]
  function note(text){
   const el=document.createElement('p');el.textContent=text;panel.append(el)
  }
  if(travel){
   if(s.scouts)panel.append(option(s.escort?'Automate en marche':'Envoyer un automate · 2 bois, 1 huile','Franchit la prochaine nuit de halte de cette expédition.',()=>{
    if(escort(s)){dialog.close();render()}
   },!s.escort&&s.wood>=2&&s.oil>=1&&!end))
   let remaining=s.scouts||3,guide=s.escort
   const steps=[]
   for(let day=s.day;remaining>0&&day<s.day+12&&(s.infinite||day<=30);day++){
    const kind=night({...s,day})
    steps.push('N'+day+' '+nights[kind][0]+(kind===3?(guide?' · escorte':' · halte'):''))
    if(kind!==3||guide)remaining--
    if(kind===3)guide=false
   }
   note((s.scouts?'Trajet prévu':'Trois prochaines étapes')+' · '+steps.join(' → '))
   routes.forEach(([name],i)=>{
    const p=plan(s,i)
    const tip=p.locked?(s.sky?'Carte du ciel retrouvée.':'Clé du col requise.'):p.late?'Retour après la fin de campagne.':p.desc+(s.scouts?'':' Retour après la nuit '+p.arrival+'.')
    const b=option((s.visits&(1<<i)?'✓ ':'')+name+' · '+p.cost+' huiles',tip,()=>{
     if(launch(s,i)){dialog.close();render()}
    },p.ok)
    if(s.scouts&&(s.route??0)===i)b.className='enroute'
    panel.append(b)
   })
  }else if(!end){
   const vote=decision(s,c)
   note(story[1])
   if(vote==null)note('Une décision facultative avant la fin de la nuit '+(c+1)*5+'.')
   for(const i of [0,1]){
    if(vote!=null&&vote!==i)continue
    const item=story[i+2]
    const b=option((vote===i?'✓ ':'')+item[0]+' · '+cost(item),item[4],()=>{
     if(choose(s,i)){render();show()}
    },canChoose(s,i))
    if(vote===i)b.className='enroute'
    panel.append(b)
   }
  }else note(s.wards.reduce((a,w)=>a+w.n,0)+' survivants · '+s.outposts+' colonies')
  if(!travel){
   const archive=document.createElement('details')
   const summary=document.createElement('summary');summary.textContent='Feuilleter le journal'
   archive.append(summary)
   for(let i=Math.min(30,s.day)-1;i>=0;i--){
    const line=document.createElement('p')
    const num=Math.floor(i/5),v=decision(s,num)
    line.textContent='Nuit '+(i+1)+' · '+entries[i]+(i%5===0&&v!=null?' — '+chapters[num][v+2][0]:'')
    archive.append(line)
   }
   panel.append(archive)
  }
  if(!dialog.open)dialog.showModal()
  dialog.scrollTop=0
 }
 $('story').hidden=s.infinite&&!end
 $('journey').hidden=!!end
 $('journal').textContent=end?'Épilogue':s.infinite?'Expéditions':decision(s,c)==null?'Journal ◆':'Journal'
 $('journal').onclick=()=>show(s.infinite&&!end)
 $('story').onclick=()=>show(false)
 $('journey').onclick=()=>show(true)
 $('scout').onclick=()=>{$('council').close();show(true)}
}
