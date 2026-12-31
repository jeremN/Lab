export const names=['Courge','Fraise','Prune','Arc-en-ciel']
export const friends=['Potiron','Frimousse','Prunelle','Prisme']
export const wait=9000
export function garden(){
 const plots=[0,1,-1,2,0,-1,1,-1,2,-1,-1,0].map((crop,i)=>({crop,stage:[0,1,8].includes(i)?2:crop<0?0:i%2,until:0,fed:false}))
 return {plots,found:[],total:0,day:1}
}
export function recover(raw){
 const g=JSON.parse(raw)
 if(!g||g.plots?.length!==12||!g.plots.every(p=>[-1,0,1,2,3].includes(p.crop)&&[0,1,2].includes(p.stage)&&Number.isFinite(p.until))||
 !Array.isArray(g.found)||!g.found.every(i=>friends[i])||!Number.isInteger(g.day)||!Number.isInteger(g.total))throw Error('Jardin illisible')
 return g
}
export function grow(g,now){
 let change=false
 for(const p of g.plots)if(p.until&&now>=p.until){
   p.stage=Math.min(2,p.stage+(p.fed?2:1))
   p.until=0;change=true
 }
 return change
}
export function act(g,i,tool,now){
 const p=g.plots[i]
 if(p.crop<0){
   if(tool>2)return 'Choisis une graine à semer'
   Object.assign(p,{crop:tool,stage:0,until:0})
   return 'Semis de '+names[tool].toLowerCase()+' · À arroser'
 }
 if(p.stage===2){
   if(tool===3||tool===4)return 'Fruit mûr · Touche avec une graine pour cueillir'
   const same=[i-4,i+4,i-1,i+1].some(j=>g.plots[j]?.crop===p.crop&&(Math.abs(j-i)===4||Math.floor(j/4)===Math.floor(i/4)))
   const birth=p.fed||same
   if(birth&&!g.found.includes(p.crop))g.found.push(p.crop)
   g.total++
   const text=birth?friends[p.crop]+' rejoint le jardin !':names[p.crop]+' récoltée !'
   Object.assign(p,{crop:-1,stage:0,until:0,fed:false})
   return text
 }
 if(tool===4){
   if(p.fed)return 'Déjà enrichi'
   p.fed=true
   return 'Poudre magique · Un arrosage suffit'
 }
 if(tool!==3)return 'Utilise le nuage pour arroser'
 if(p.until)return 'Encore '+Math.ceil((p.until-now)/1000)+' s'
 const other=[-4,4,-1,1].some(d=>{
   const q=g.plots[i+d]
   return q&&(Math.abs(d)===4||Math.floor(i/4)===Math.floor((i+d)/4))&&q.crop>=0&&q.crop<3&&q.crop!==p.crop
 })
 if(other&&p.fed)p.crop=3
 p.until=now+wait
 return p.crop===3?'Croisement arc-en-ciel !':'Arrosé · Pousse dans 9 s'
}
