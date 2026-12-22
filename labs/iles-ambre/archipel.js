'use strict'
const Archipel=(()=>{
 const ports=[
  ['Port-Safran','Mina, gardienne du feu','des oyats','les sternes','Planter les dunes','un éclat de lentille'],
  ['Val-des-Pins','Éloi, meunier','des aulnes','les martins-pêcheurs','Reboiser les rives','une roue de cuivre'],
  ['Anse de Jade','Nèle, batelière','des roseaux','les aigrettes','Restaurer la roselière','une aiguille aimantée']
 ]
 const initial=()=>({port:0,turn:0,coast:[1,1,1],relics:0,mail:0,received:0})
 function valid(v){
  const int=(n,k)=>Number.isInteger(n)&&n>=0&&n<=k
  return !!v&&int(v.port,2)&&int(v.turn,1e7)&&int(v.relics,7)&&int(v.mail,7)&&int(v.received,7)&&
   !(v.mail&v.received)&&Array.isArray(v.coast)&&v.coast.length===3&&v.coast.every(n=>int(n,4))
 }
 const ebb=v=>v.turn%2===0
 function act(v,action){
  const p=v.port,bit=1<<p
  if(typeof action==='number'){
   if(!Number.isInteger(action)||!ports[action]||action===p)return
   v.port=action
   if(v.mail&(1<<action)){
    v.mail&=~(1<<action);v.received|=1<<action
    v.coast[action]=Math.min(4,v.coast[action]+1)
   }
  }else if(action==='plant'){
   if(!ebb(v)||v.coast[p]>=4)return
   v.coast[p]++
  }else if(action==='mail'){
   const next=1<<((p+1)%3)
   if(ebb(v)||(v.mail|v.received)&next)return
   v.mail|=next
  }else if(action==='search'){
   if(!ebb(v)||v.coast[p]<3||v.relics&bit)return
   v.relics|=bit
  }else if(action!=='wait')return
  v.turn++
  return true
 }
 return {ports,initial,valid,act,ebb}
})()
