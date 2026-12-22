// One permanent flag per award. Independent tabs can unlock different awards.
export const awards = {
 campaign:['Réussir une mission de campagne','Une réparation de plus par sortie en escadre'],
 scout:['Visiter trois secteurs en exploration continue','Un renfort de plus par sortie en escadre'],
 duel:['Gagner un duel orbital','Recharge de la poussée accélérée de 15 % en exploration'],
 fleet:['Sécuriser un secteur en escadre','Bouclier chargé au départ des missions de campagne']
}
// The salvage log is part of the expedition save. A wreck pays once per sector.
const debris={orbit:'duel',relay:'fleet',moon:'campaign'}
export function wreckSite(plan,earned){
 if(plan.salvage.includes(plan.sector))return null
 const award=debris[plan.sector]
 if(award&&earned.has(award))return {x:2,y:5,bounty:75}
 return ['belt','wreck','ice'].includes(plan.sector)?{x:2,y:5,bounty:0}:null
}
export function career(storage){
 const earned=new Set()
 const key=id=>'sillage-pilot-1:'+id
 function unlock(id){
   if(!Object.hasOwn(awards,id)||earned.has(id))return
   earned.add(id)
   try{storage.setItem(key(id),'1')}catch{temporary=true}
 }
 let temporary=false
 for(const id of Object.keys(awards)){
   try{if(storage.getItem(key(id))==='1')earned.add(id)}catch{temporary=true}
 }
 return {
   unlock,earned,get temporary(){return temporary},
   survey(visited){if(new Set(visited).size>=3)unlock('scout')},
   outfit(world,trip){
     if(world.front){
       if(earned.has('campaign'))world.front.kits++
       if(earned.has('scout'))world.front.reserve++
     }
     if(trip?.chapter&&earned.has('fleet'))world.player.shield=1
     if(trip?.space&&earned.has('duel'))world.player.fastCharge=true
   }
 }
}
