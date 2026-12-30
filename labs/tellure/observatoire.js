import {irradiance} from './evolution.mjs'
export function observatory(T,camera){
 const markers=new Map(),point=new T.Vector3()
 const panel=document.createElement('div')
 panel.className='observatory';panel.hidden=true;document.body.prepend(panel)
 let selected=null
 function update(bodies,years,visible){
  panel.hidden=!visible
  if(!visible){selected=null;return ''}
  for(const [b,el] of markers)if(!bodies.includes(b)){
   el.remove();markers.delete(b)
  }
  if(!bodies.includes(selected))selected=null
  let index=0
  for(const p of bodies)if(p.kind==='world'||p.kind==='home'){
   index++
   const flux=irradiance(bodies,p,years)
   const climate=flux<.55?'Froid':flux>1.45?'Chaud':'Tempéré'
   const name=p.kind==='home'?'Tellure':'Monde '+index
   if(!markers.has(p)){
    const el=document.createElement('button')
    el.onclick=()=>selected=selected===p?null:p
    markers.set(p,el);panel.append(el)
   }
   const el=markers.get(p)
   point.copy(p).project(camera)
   el.hidden=Math.abs(point.z)>1||Math.abs(point.x)>.98||Math.abs(point.y)>.94
   if(el.hidden)continue
   el.textContent=String(index)
   el.style.left=(50+50*point.x)+'%';el.style.top=(50-50*point.y)+'%'
   el.style.color=flux<.55?'#9ddaff':flux>1.45?'#ff9b72':'#bcf596'
   el.setAttribute('aria-pressed',String(selected===p))
   el.setAttribute('aria-label',name+' · '+climate)
  }
  if(!selected)return ''
  const b=markers.get(selected)
  const stars=bodies.filter(s=>['sun','star'].includes(s.kind))
  const contributions=stars.map(s=>irradiance([s],selected,years).toLocaleString('fr-FR',{maximumSignificantDigits:3}))
  return b.getAttribute('aria-label')+' · Flux '+contributions.join(' + ')+' × Terre'
 }
 return {update}
}
