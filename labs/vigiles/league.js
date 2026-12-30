import {clans} from './arena.mjs'
import {names,costs,build,sight} from './industry.mjs'
export function league($,get,selected,disconnect){
 let replay=null,frames=[],rounds=0,wins=[0,0,0,0],message='',until=0
 const menu=$('structure')
 for(const [id,label] of Object.entries(names))menu.add(new Option(label+' · '+costs[id],id))
 const reset=()=>{frames=[];replay=null;$('record').hidden=true;$('playback').disabled=true}
 $('playback').onclick=()=>{
  if(!frames.length)return
  disconnect();replay=frames.length-1
  $('record').hidden=false;$('cursor').max=replay;$('cursor').value=replay;$('panel').close()
 }
 $('cursor').oninput=e=>replay=+e.target.value
 $('live').onclick=()=>{replay=null;$('record').hidden=true}
 return {
  reset,get viewing(){return replay!=null},get message(){return performance.now()<until?message:''},
  begin(){wins.fill(0);rounds=+$('matches').value;reset();$('ranking').textContent=''},
  report(){
   const data=replay===null?frames:frames.slice(0,replay+1)
   const report=$('report')
   report.replaceChildren()
   const intro=document.createElement('p')
   intro.textContent=data.length?'Sur les '+data.length+' derniers relevés, à environ une seconde d’intervalle.':'Premier relevé après une seconde de jeu.'
   report.append(intro)
   if(!data.length)return
   clans.forEach((name,i)=>{
    let middle=0,supply=0,maxForce=0
    for(const f of data){
     if(f.nodes[4].owner===i)middle++
     supply+=f.nodes.filter(n=>n.owner===i&&n.supplied).length
     maxForce=Math.max(maxForce,f.units.filter(u=>u.team===i&&u.hp>0).length)
    }
    const p=document.createElement('p')
    p.textContent=name+' · centre '+Math.round(100*middle/data.length)+' % · '+(supply/data.length).toFixed(1)+' relais reliés en moyenne · pic de '+maxForce+' escadres'
    report.append(p)
   })
  },
  capture(g){
   if(g.tick%10===0||g.winner>=0){
    frames.push(structuredClone(g));if(frames.length>400)frames.shift()
    $('playback').disabled=false
   }
   if(g.winner<0)return false
   wins[g.winner]++
   $('ranking').textContent=clans.map((n,i)=>n+' '+wins[i]).join(' · ')+' — '+g.tick/10+' s · '+g.units.length+' escadres'
   return --rounds>0
  },
  display(){
   const g=replay==null?get():frames[replay],q=selected()
   $('mode').disabled=!q||replay!==null
   menu.hidden=!q||replay!==null
   return !q||replay!=null?g:sight(g,q.team)
  },
  place(id){
   if(replay!==null)return true
   if(!menu.value||!selected())return false
   message=build(get(),selected().team,id,menu.value)?names[menu.value]+' · commande acceptée':'Vérifie minerai, liaison, usine libre et limite de 10'
   until=performance.now()+2400;menu.value='';return true
  }
 }
}
