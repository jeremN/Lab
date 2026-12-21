import {forecastStorm} from './tempests.js'
import {advance,course,weather,connected,total,sector,zones} from './drift.js'

// Receives a cloned state. Stop at decisions instead of silently choosing for the player.
export function forecast(g){
 const steps=[]
 for(let i=0;i<12&&!g.end&&g.event===null;i++){
  const w=weather(g),path=course(g),front=forecastStorm(g)
  const region=zones[sector(g).region][0]
  advance(g)
  steps.push({wave:front?.delay===0?front.height:0,turn:g.turn,region,collision:path.hit,hurricane:w.hurricane,
   isolated:g.docks.length-connected(g).length,food:total(g,2),water:g.sea.water,
   decision:g.event!==null,loss:!!g.end})
 }
 return steps
}
