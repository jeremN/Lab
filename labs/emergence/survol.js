import {relayNetwork} from './relais.js?v=240'
// Même couverture longitudinale que la simulation, y compris au méridien 0.
export function coverage(site,orbit){
 const near=(phase,r)=>{
  const d=Math.abs(site%96-phase)
  return Math.min(d,96-d)<r
 }
 const list=near(orbit.phase,7)?['Aurore']:[]
 for(const craft of orbit.fleet||[]){
  if(near(craft.phase,craft.station?6:3))list.push((craft.station?'Station ':'Satellite ')+craft.id)
 }
 return list
}
export function measures(g,c,turn){
 const points=[]
 for(const record of (g.epoch?.history||[]).slice(-20)){
  const row=record.towns?.find(r=>r[0]===c.k)
  if(row&&record.turn<turn)points.push([record.turn,row[1]])
 }
 points.push([turn,c.pop])
 return points
}
export function telemetry(w,g,travel){
 const $=id=>document.getElementById(id)
 let city,local=false
 const samples=new Map()
 const panel=$('telemetry'),button=$('transfer')
 function label(){
  button.textContent=local?'↑ Orbite':'↓ Surface'
  button.setAttribute('aria-label',(local?'Survoler ':'Descendre vers ')+city.name)
 }
 button.onclick=()=>travel(city.k,local?1.04:57)
 return {
  view(zoom,hidden){
   panel.hidden=!!hidden||!city
   if(city&&local!==(zoom>5)){local=zoom>5;label()}
  },
  update(chosen){
   city=g.cities.find(c=>c.k===chosen)
   if(!city){
    if(chosen!==g.site){panel.hidden=true;return}
    city=g.cities.reduce((best,c)=>!best||c.pop>best.pop?c:best,null)
    if(!city)return
   }
   label()
   $('pinnedName').textContent=city.name
   $('pinnedName').classList.toggle('suggested',chosen!==city.k)
   $('pinnedStats').textContent=city.pop+' hab. · '+city.grain+' sacs'
   const hits=coverage(city.k,g.orbit)
   if(relayNetwork(g).get(city.k)?.scan)hits.unshift("Relais")
   $('pinnedScan').textContent=hits.length&&city.pop?hits[0]+(hits.length>1?' +'+(hits.length-1):'')+' · Eau +5':'Hors couverture'
   const records=new Map([...measures(g,city,w.turn),...(samples.get(city.k)||[])])
   records.set(w.turn,city.pop)
   const data=[...records].sort((a,b)=>a[0]-b[0]).slice(-20)
   samples.set(city.k,data)
   const max=Math.max(1,...data.map(a=>a[1]))
   const graph=$('pinnedGraph')
   graph.replaceChildren(...data.map(([turn,pop])=>{
    const bar=document.createElement('i')
    bar.style.height=Math.max(3,100*pop/max)+'%'
    bar.title='G'+turn+' · '+pop+' hab.'
    return bar
   }))
   graph.setAttribute('aria-label','Population de '+city.name+' de G'+data[0][0]+' à G'+w.turn+' · '+data.map(a=>a[1]).join(', '))
  }
 }
}
