import {connected,repair,total} from './drift.js'
// Restore one stricken district per dispatch. Prioritise inhabited, disconnected docks.
export function dispatch(g,apply=false){
 const state=apply?g:structuredClone(g)

 let cost=0,sites=0
 const passes=state.jobs[1]+1
 for(let i=0;i<passes;i++){
  const net=new Set(connected(state))
  const candidates=state.docks.filter(p=>!p.away&&!p.flood&&(net.has(p)||state.links.some(e=>e.broken&&(e.a===p.id||e.b===p.id)&&state.docks.some(q=>net.has(q)&&(q.id===e.a||q.id===e.b)))))
  const rank=p=>(net.has(p)?0:100)+(['home','tower'].includes(p.type)?30:0)+p.damage
  const wood=total(state,0)
  const p=candidates.sort((a,b)=>rank(b)-rank(a)).find(p=>repair(state,p))
  if(!p)break
  sites++
  if(state.mode!=='sandbox'&&wood>0)cost++
 }
 return {sites,cost}
}
